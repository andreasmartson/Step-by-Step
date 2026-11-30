/**
 * Kontrollib, et iga ülesanne on lahendatav ja andmed on terved.
 */
import { describe, expect, test } from 'vitest';
import { allQuestions, levels } from '../src/data/levels';
import { levelQuestions, partRoles, type LevelPart } from '../src/models/level';
import { isAccepted, normalize, tokenize } from '../src/services/answerCheck';

const sortedTokens = (sentence: string) => tokenize(sentence).map((t) => t.toLowerCase()).sort().join(' ');

test('tasemed on järjest ja igas vähemalt 15 ülesannet', () => {
  expect(levels.length).toBeGreaterThanOrEqual(12);
  levels.forEach((level, i) => {
    expect(level.id).toBe(i + 1);
    expect(levelQuestions(level).length).toBeGreaterThanOrEqual(15);
  });
});

test('ülesannete ID-d on unikaalsed', () => {
  const ids = allQuestions.map((q) => q.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('igal tasemel on vähemalt 4 erinevat ülesandetüüpi', () => {
  for (const level of levels) {
    expect(new Set(levelQuestions(level).map((q) => q.kind)).size, `tase ${level.id}`).toBeGreaterThanOrEqual(4);
  }
});

/**
 * Ühtne ülesehitus: igal tasemel samad kolm osa ja raskus kasvab.
 * 1. Tutvu – ainult äratundmine (vali, paarid, kuula ja vali).
 * 2. Harjuta – ise tegemine (vähemalt 3 lünka või lauset), kuulamist ega vigade otsimist veel pole.
 * 3. Kasuta – päris olukord: vähemalt üks „kuula ja kirjuta“ ja üks „leia viga“.
 */
const isRecognition = (q: LevelPart['questions'][number]) =>
  q.kind === 'choice' || q.kind === 'match' || (q.kind === 'listen' && q.mode === 'choice');
const isProduction = (q: LevelPart['questions'][number]) => q.kind === 'type' || q.kind === 'build';

for (const level of levels) {
  describe(`Tase ${level.id}: osad`, () => {
    test('kolm osa järjekorras Tutvu → Harjuta → Kasuta, igas 5–8 ülesannet', () => {
      expect(level.parts.map((p) => p.role)).toEqual(partRoles);
      for (const part of level.parts) {
        expect(part.title.trim(), 'osa pealkiri').not.toBe('');
        expect(part.questions.length, part.title).toBeGreaterThanOrEqual(5);
        expect(part.questions.length, part.title).toBeLessThanOrEqual(8);
        expect(part.lesson.rules.length, `${part.title}: reeglid`).toBeGreaterThan(0);
        expect(part.lesson.examples.length, `${part.title}: näited`).toBeGreaterThan(0);
      }
    });

    test('Tutvu: ainult äratundmine ja sõnavara', () => {
      const [learn] = level.parts;
      expect(learn.lesson.vocab?.length ?? 0).toBeGreaterThanOrEqual(6);
      for (const q of learn.questions) expect(isRecognition(q), `${q.id} (${q.kind})`).toBe(true);
    });

    test('Harjuta: vähemalt 3 ise kirjutatud vastust, kuulamist ja vigade otsimist pole', () => {
      const practice = level.parts[1];
      expect(practice.questions.filter(isProduction).length).toBeGreaterThanOrEqual(3);
      for (const q of practice.questions) expect(['listen', 'spot'], q.id).not.toContain(q.kind);
    });

    test('Kasuta: vähemalt üks „kuula ja kirjuta“ ja üks „leia viga“', () => {
      const use = level.parts[2];
      expect(use.questions.some((q) => q.kind === 'listen' && q.mode === 'type')).toBe(true);
      expect(use.questions.some((q) => q.kind === 'spot')).toBe(true);
    });
  });
}

for (const level of levels) {
  describe(`Tase ${level.id}: ${level.title}`, () => {
    for (const q of levelQuestions(level)) {
      test(`${q.id} (${q.kind})`, () => {
        expect(q.help.trim().length, 'eestikeelne selgitus puudub').toBeGreaterThan(20);
        expect(q.prompt.trim()).not.toBe('');

        switch (q.kind) {
          case 'choice':
            expect(q.options).toContain(q.answer);
            expect(new Set(q.options).size).toBe(q.options.length);
            break;
          case 'type':
            expect(q.text.split('___').length, 'lünk ___ peab olema täpselt üks').toBe(2);
            expect(q.answers.length).toBeGreaterThan(0);
            for (const a of q.answers) expect(isAccepted(a, q.answers)).toBe(true);
            break;
          case 'build': {
            const tiles = tokenize(q.answer).map((t) => t.toLowerCase());
            for (const alt of q.alternatives ?? []) {
              expect(sortedTokens(alt), `alternatiiv "${alt}" vajab teisi klotse`).toBe(sortedTokens(q.answer));
            }
            for (const extra of q.extra ?? []) {
              expect(tiles, `üleliigne klots "${extra}" on ka õiges vastuses`).not.toContain(extra.toLowerCase());
            }
            break;
          }
          case 'listen':
            expect(q.audio.trim()).not.toBe('');
            if (q.mode === 'choice') {
              expect(q.options).toBeDefined();
              expect(q.options).toContain(q.answer);
              expect(new Set(q.options).size).toBe(q.options!.length);
            } else {
              expect(normalize(q.audio).length).toBeGreaterThan(0);
            }
            break;
          case 'match': {
            expect(q.pairs.length).toBeGreaterThanOrEqual(3);
            expect(q.pairs.length).toBeLessThanOrEqual(6);
            expect(new Set(q.pairs.map((p) => p[0])).size).toBe(q.pairs.length);
            expect(new Set(q.pairs.map((p) => p[1])).size).toBe(q.pairs.length);
            break;
          }
          case 'spot': {
            const words = q.sentence.split(' ');
            expect(q.wrongIndex).toBeGreaterThanOrEqual(0);
            expect(q.wrongIndex).toBeLessThan(words.length);
            expect(q.corrected).not.toBe(q.sentence);
            break;
          }
        }
      });
    }
  });
}
