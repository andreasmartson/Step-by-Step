import { describe, expect, test } from 'vitest';
import { GameSession, XP_FIRST_TRY, XP_REDUCED } from '../src/services/gameSession';
import { ProgressService, type StorageLike } from '../src/services/progressService';
import type { Question } from '../src/models/question';

const q = (id: string): Question => ({
  id,
  kind: 'choice',
  prompt: '',
  help: '',
  text: '',
  options: ['a', 'b'],
  answer: 'a',
});

class MemoryStorage implements StorageLike {
  private items = new Map<string, string>();
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
}

describe('GameSession', () => {
  test('vale vastuse korral jääb sama ülesanne ette, edasi saab alles õigega', () => {
    const session = new GameSession([q('a'), q('b')]);
    expect(session.answer(false)).toBe(0);
    expect(session.current?.id).toBe('a');
    expect(session.wrongAttempts).toBe(1);
    expect(session.answer(false)).toBe(0);
    expect(session.wrongAttempts).toBe(2);
    expect(session.answer(true)).toBe(XP_REDUCED);
    expect(session.current?.id).toBe('b');
    expect(session.wrongAttempts).toBe(0);
    expect(session.answer(true)).toBe(XP_FIRST_TRY);
    expect(session.isFinished).toBe(true);

    const summary = session.summary();
    expect(summary.perfect).toBe(1);
    expect(summary.missedIds).toEqual(['a']);
    expect(summary.accuracy).toBe(0.5);
    expect(summary.xpEarned).toBe(XP_FIRST_TRY + XP_REDUCED);
  });

  test('selgituse kasutamine annab vähem XP-d, aga loeb esimese katse õigeks', () => {
    const session = new GameSession([q('a'), q('b')]);
    expect(session.answer(true, true)).toBe(XP_REDUCED);
    expect(session.answer(true)).toBe(XP_FIRST_TRY);
    const summary = session.summary();
    expect(summary.accuracy).toBe(1);
    expect(summary.perfect).toBe(1);
    expect(summary.helpUsed).toBe(1);
    expect(summary.missedIds).toEqual([]);
  });

  test('vigadega lahendus (imperfect) liigub edasi, aga läheb kordamisse', () => {
    const session = new GameSession([q('a')]);
    expect(session.answer(true, false, true)).toBe(XP_REDUCED);
    expect(session.isFinished).toBe(true);
    expect(session.summary().missedIds).toEqual(['a']);
  });

  test('tähed sõltuvad esimese katse täpsusest', () => {
    const all = new GameSession(Array.from({ length: 10 }, (_, i) => q(`q${i}`)));
    while (!all.isFinished) all.answer(true);
    expect(all.summary().stars).toBe(3);

    const half = new GameSession(Array.from({ length: 4 }, (_, i) => q(`q${i}`)));
    half.answer(false);
    half.answer(true);
    half.answer(false);
    half.answer(true);
    while (!half.isFinished) half.answer(true);
    expect(half.summary().stars).toBe(1);
  });

  test('solvedCount kasvab ainult õige vastusega', () => {
    const session = new GameSession([q('a'), q('b'), q('c')]);
    session.answer(false);
    expect(session.solvedCount).toBe(0);
    session.answer(true);
    expect(session.solvedCount).toBe(1);
  });
});

describe('ProgressService', () => {
  test('osad avanevad järjest ja tase on läbitud alles kolme osaga', () => {
    const progress = new ProgressService(new MemoryStorage());
    expect(progress.isUnlocked(1)).toBe(true);
    expect(progress.isPartUnlocked(1, 0)).toBe(true);
    expect(progress.isPartUnlocked(1, 1)).toBe(false);
    expect(progress.isUnlocked(2)).toBe(false);

    expect(progress.completePart(1, 0, 3, 1)).toBe(false);
    expect(progress.isPartUnlocked(1, 1)).toBe(true);
    expect(progress.completePart(1, 1, 2, 0.8)).toBe(false);
    expect(progress.completedParts(1)).toBe(2);
    expect(progress.isCompleted(1)).toBe(false);
    expect(progress.getStars(1)).toBe(0);

    expect(progress.completePart(1, 2, 2, 0.8)).toBe(true);
    expect(progress.isCompleted(1)).toBe(true);
    expect(progress.getStars(1)).toBe(2); // (3 + 2 + 2) / 3 ≈ 2
    expect(progress.isUnlocked(2)).toBe(true);
    expect(progress.completePart(1, 2, 3, 1)).toBe(false); // juba läbitud
  });

  test('vanas vormingus läbitud tase jääb läbituks (kõik osad tehtud)', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      'sonasild/progress/v1',
      JSON.stringify({ xp: 120, levels: { 1: { stars: 3, bestAccuracy: 1 }, 2: { stars: 1, bestAccuracy: 0.5 } }, review: [], streak: { count: 0, lastDay: null } }),
    );
    const progress = new ProgressService(storage);
    expect(progress.isCompleted(1)).toBe(true);
    expect(progress.getStars(1)).toBe(3);
    expect(progress.completedParts(2)).toBe(3);
    expect(progress.isUnlocked(3)).toBe(true);
    expect(progress.isPartUnlocked(3, 0)).toBe(true);
    expect(progress.isCompleted(3)).toBe(false);

    // Kordamine halvema tulemusega ei vähenda vanu tähti.
    progress.completePart(1, 0, 1, 0.3);
    expect(progress.getPartStars(1, 0)).toBe(3);
  });

  test('parim tulemus jääb alles ja andmed püsivad', () => {
    const storage = new MemoryStorage();
    const progress = new ProgressService(storage);
    for (const part of [0, 1, 2]) progress.completePart(1, part, 3, 1);
    progress.completePart(1, 0, 1, 0.5);
    progress.addXp(50);
    progress.addToReview('l1-q2');
    progress.addToReview('l1-q2');

    const reloaded = new ProgressService(storage);
    expect(reloaded.getStars(1)).toBe(3);
    expect(reloaded.getXp()).toBe(50);
    expect(reloaded.getReviewIds()).toEqual(['l1-q2']);
  });

  test('seeria kasvab järjestikustel päevadel ja katkeb vahele jäänud päeval', () => {
    let now = new Date(2026, 10, 20, 12);
    const progress = new ProgressService(new MemoryStorage(), () => now);
    progress.markPlayedToday();
    progress.markPlayedToday();
    expect(progress.getStreak()).toBe(1);

    now = new Date(2026, 10, 21, 9);
    progress.markPlayedToday();
    expect(progress.getStreak()).toBe(2);

    now = new Date(2026, 10, 23, 9);
    expect(progress.getStreak()).toBe(0);
    progress.markPlayedToday();
    expect(progress.getStreak()).toBe(1);
  });

  test('katkised andmed ei murra mängu', () => {
    const storage = new MemoryStorage();
    storage.setItem('sonasild/progress/v1', '{katki');
    expect(new ProgressService(storage).getXp()).toBe(0);
  });
});
