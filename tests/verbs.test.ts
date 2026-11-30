import { describe, expect, test } from 'vitest';
import { irregularVerbs } from '../src/data/irregularVerbs';
import type { IrregularVerb, VerbSlot } from '../src/models/verb';
import {
  choiceOptions,
  filterVerbs,
  heardFormName,
  isFormCorrect,
  listenOptions,
  patternOrder,
  pickNext,
  primaryForm,
  regularGuess,
  verbPattern,
} from '../src/services/verbPractice';

const find = (base: string): IrregularVerb => {
  const verb = irregularVerbs.find((v) => v.base === base);
  if (!verb) throw new Error(`verbi ${base} pole`);
  return verb;
};

describe('Lisaõppe verbide andmed', () => {
  test('igal verbil on kõik väljad ja algvormid ei kordu', () => {
    const bases = new Set<string>();
    for (const v of irregularVerbs) {
      expect(v.base, JSON.stringify(v)).toMatch(/^[a-z]+$/);
      expect(v.past, v.base).toMatch(/^[a-z]+(\/[a-z]+)*$/);
      expect(v.participle, v.base).toMatch(/^[a-z]+(\/[a-z]+)*$/);
      expect(v.et.trim(), v.base).not.toBe('');
      expect(bases.has(v.base), `${v.base} on topelt`).toBe(false);
      bases.add(v.base);
    }
  });

  test('põhilisi verbe on täpselt 30', () => {
    expect(irregularVerbs.filter((v) => v.core)).toHaveLength(30);
  });

  test('igas mustris on vähemalt kaks verbi ka põhiliste hulgas', () => {
    for (const pattern of patternOrder) {
      expect(filterVerbs(irregularVerbs, { set: 'core', pattern }).length, pattern).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('verbPattern', () => {
  test.each([
    ['go', 'ABC'],
    ['be', 'ABC'],
    ['buy', 'ABB'],
    ['come', 'ABA'],
    ['run', 'ABA'],
    ['put', 'AAA'],
    ['read', 'AAA'],
  ])('%s → %s', (base, pattern) => {
    expect(verbPattern(find(base))).toBe(pattern);
  });
});

describe('isFormCorrect', () => {
  test('suured tähed, tühikud ja punkt ei loe', () => {
    expect(isFormCorrect('went', 'went')).toBe(true);
    expect(isFormCorrect('  Went. ', 'went')).toBe(true);
  });

  test('vale vorm või tühi vastus ei sobi', () => {
    expect(isFormCorrect('goed', 'went')).toBe(false);
    expect(isFormCorrect('gone', 'went')).toBe(false);
    expect(isFormCorrect('', 'went')).toBe(false);
    expect(isFormCorrect('went gone', 'went')).toBe(false);
  });

  test('mitme variandi korral sobib kumbki või mõlemad', () => {
    for (const answer of ['was', 'were', 'was/were', 'were, was', 'Was were']) {
      expect(isFormCorrect(answer, 'was/were'), answer).toBe(true);
    }
    expect(isFormCorrect('is', 'was/were')).toBe(false);
  });
});

describe('vastusevariandid', () => {
  test('regularGuess teeb tüüpilise -ed vea', () => {
    expect(regularGuess('go')).toBe('goed');
    expect(regularGuess('make')).toBe('maked');
    expect(regularGuess('fly')).toBe('flied');
    expect(regularGuess('buy')).toBe('buyed');
  });

  test('igal verbil on neli erinevat varianti ja õige on nende seas', () => {
    for (const verb of irregularVerbs) {
      for (const slot of ['past', 'participle'] as VerbSlot[]) {
        const options = choiceOptions(verb, slot, irregularVerbs);
        expect(options, `${verb.base} ${slot}`).toHaveLength(4);
        expect(new Set(options).size).toBe(4);
        expect(options).toContain(verb[slot]);
      }
    }
  });

  test('kuulamises on õige verb ja kolm teist, millel kuuldud vormi pole', () => {
    for (const verb of irregularVerbs) {
      const heard = primaryForm(verb.participle);
      const options = listenOptions(verb, heard, irregularVerbs);
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(verb);
      for (const other of options.filter((v) => v !== verb)) {
        expect([other.base, ...other.past.split('/'), ...other.participle.split('/')], `${verb.base}: ${other.base}`).not.toContain(heard);
      }
    }
  });

  test('heardFormName ütleb, mis vorm kuuldi', () => {
    expect(heardFormName(find('go'), 'went')).toBe('II vorm');
    expect(heardFormName(find('go'), 'gone')).toBe('III vorm');
    expect(heardFormName(find('buy'), 'bought')).toBe('II ja III vorm');
  });
});

describe('pickNext', () => {
  test('sama verb ei tule kaks korda järjest', () => {
    let last: IrregularVerb | undefined;
    for (let i = 0; i < 500; i++) {
      const verb = pickNext(irregularVerbs, last);
      expect(verb).not.toBe(last);
      last = verb;
    }
  });

  test('ühe verbiga valikus tuleb see sama verb', () => {
    const only = [find('go')];
    expect(pickNext(only, only[0])).toBe(only[0]);
  });
});
