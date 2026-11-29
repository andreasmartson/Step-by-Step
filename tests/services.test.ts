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
  test('vale vastus läheb järjekorra lõppu', () => {
    const session = new GameSession([q('a'), q('b')]);
    session.answer(false); // a → lõppu
    expect(session.current?.id).toBe('b');
    session.answer(true);
    expect(session.current?.id).toBe('a');
    expect(session.isRetry).toBe(true);
    session.answer(true);
    expect(session.isFinished).toBe(true);

    const summary = session.summary();
    expect(summary.perfect).toBe(1);
    expect(summary.missedIds).toEqual(['a']);
    expect(summary.xpEarned).toBe(XP_FIRST_TRY + XP_REDUCED);
  });

  test('tähed sõltuvad esimese katse täpsusest', () => {
    const all = new GameSession(Array.from({ length: 10 }, (_, i) => q(`q${i}`)));
    while (!all.isFinished) all.answer(true);
    expect(all.summary().stars).toBe(3);

    const half = new GameSession(Array.from({ length: 4 }, (_, i) => q(`q${i}`)));
    half.answer(false);
    half.answer(false);
    while (!half.isFinished) half.answer(true);
    expect(half.summary().stars).toBe(1);
  });

  test('selgituse kasutamine annab vähem XP-d, aga loeb õigeks', () => {
    const session = new GameSession([q('a'), q('b')]);
    expect(session.answer(true, true)).toBe(XP_REDUCED);
    expect(session.answer(true)).toBe(XP_FIRST_TRY);
    const summary = session.summary();
    expect(summary.accuracy).toBe(1);
    expect(summary.perfect).toBe(1);
    expect(summary.helpUsed).toBe(1);
    expect(summary.missedIds).toEqual([]);
  });

  test('solvedCount loeb unikaalseid lahendatud küsimusi', () => {
    const session = new GameSession([q('a'), q('b'), q('c')]);
    session.answer(false);
    expect(session.solvedCount).toBe(0);
    session.answer(true);
    expect(session.solvedCount).toBe(1);
  });
});

describe('ProgressService', () => {
  test('tasemed avanevad järjest', () => {
    const progress = new ProgressService(new MemoryStorage());
    expect(progress.isUnlocked(1)).toBe(true);
    expect(progress.isUnlocked(2)).toBe(false);
    progress.completeLevel(1, 2, 0.8);
    expect(progress.isUnlocked(2)).toBe(true);
  });

  test('parim tulemus jääb alles ja andmed püsivad', () => {
    const storage = new MemoryStorage();
    const progress = new ProgressService(storage);
    progress.completeLevel(1, 3, 1);
    progress.completeLevel(1, 1, 0.5);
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
