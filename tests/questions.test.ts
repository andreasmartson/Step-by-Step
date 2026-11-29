/**
 * Kontrollib, et iga ülesanne on lahendatav ja andmed on terved.
 */
import { describe, expect, test } from 'vitest';
import { allQuestions, levels } from '../src/data/levels';
import { isAccepted, normalize, tokenize } from '../src/services/answerCheck';

const sortedTokens = (sentence: string) => tokenize(sentence).map((t) => t.toLowerCase()).sort().join(' ');

test('12 taset, igas vähemalt 10 ülesannet', () => {
  expect(levels).toHaveLength(12);
  levels.forEach((level, i) => {
    expect(level.id).toBe(i + 1);
    expect(level.questions.length).toBeGreaterThanOrEqual(10);
  });
});

test('ülesannete ID-d on unikaalsed', () => {
  const ids = allQuestions.map((q) => q.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('igal tasemel on vähemalt 4 erinevat ülesandetüüpi', () => {
  for (const level of levels) {
    expect(new Set(level.questions.map((q) => q.kind)).size, `tase ${level.id}`).toBeGreaterThanOrEqual(4);
  }
});

for (const level of levels) {
  describe(`Tase ${level.id}: ${level.title}`, () => {
    test('õppekaart on täidetud', () => {
      expect(level.lesson.rules.length).toBeGreaterThan(0);
      expect(level.lesson.examples.length).toBeGreaterThan(0);
      expect(level.lesson.vocab.length).toBeGreaterThanOrEqual(6);
    });

    for (const q of level.questions) {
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
