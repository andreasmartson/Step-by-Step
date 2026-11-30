import type { IrregularVerb, VerbPattern, VerbSlot } from '../models/verb';

/**
 * Lisaõppe („Go · Went · Gone“) loogika.
 * Siin ei salvestata midagi: Lisaõpe on vaba harjutamine ilma punktide ja edenemiseta.
 */

export type VerbSet = 'core' | 'all';

export interface VerbFilter {
  set: VerbSet;
  pattern: VerbPattern | 'all';
}

export const patternOrder: VerbPattern[] = ['AAA', 'ABB', 'ABA', 'ABC'];

export const patternInfo: Record<VerbPattern, { label: string; title: string; example: string }> = {
  AAA: { label: 'A-A-A', title: 'Kõik kolm on samad', example: 'put – put – put' },
  ABB: { label: 'A-B-B', title: 'II ja III on samad', example: 'buy – bought – bought' },
  ABA: { label: 'A-B-A', title: 'I ja III on samad', example: 'come – came – come' },
  ABC: { label: 'A-B-C', title: 'Kõik on erinevad', example: 'go – went – gone' },
};

export const slotInfo: Record<VerbSlot, { name: string; short: string; hint: string }> = {
  past: { name: 'II vorm · past simple', short: 'II vorm', hint: 'Minevik: yesterday I …, last week she …' },
  participle: { name: 'III vorm · past participle', short: 'III vorm', hint: 'Täisminevik: I have …, she has …' },
};

/** Esimene variant, kui vorme on mitu (`was/were` → `was`). */
export const primaryForm = (form: string): string => form.split('/')[0];

/** Kolm vormi loetava tekstina: `go – went – gone`. */
export const formsText = (verb: IrregularVerb): string => `${verb.base} – ${verb.past} – ${verb.participle}`;

/** Kolm vormi ettelugemiseks: `go, went, gone`. */
export const formsSpoken = (verb: IrregularVerb): string =>
  `${verb.base}, ${primaryForm(verb.past)}, ${primaryForm(verb.participle)}`;

export const verbPattern = (verb: IrregularVerb): VerbPattern => {
  const past = primaryForm(verb.past);
  const participle = primaryForm(verb.participle);
  if (verb.base === past && past === participle) return 'AAA';
  if (past === participle) return 'ABB';
  if (verb.base === participle) return 'ABA';
  return 'ABC';
};

export const filterVerbs = (verbs: IrregularVerb[], filter: VerbFilter): IrregularVerb[] =>
  verbs.filter((v) => (filter.set === 'all' || v.core) && (filter.pattern === 'all' || verbPattern(v) === filter.pattern));

const clean = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[.!?"“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Kas kirjutatud vorm on õige? Suured tähed, tühikud ja lõpupunkt ei loe.
 * Kui vorme on mitu (`was/were`), sobib ükskõik milline neist või mõlemad koos.
 */
export const isFormCorrect = (input: string, form: string): boolean => {
  const answer = clean(input);
  if (!answer) return false;
  const accepted = form.split('/').map(clean);
  const parts = answer.split(/[\s/,]+/).filter(Boolean);
  return parts.length > 0 && parts.every((p) => accepted.includes(p));
};

/** Tüüpiline algaja viga: verb tehakse reeglipäraseks (`go` → `goed`). */
export const regularGuess = (base: string): string => {
  if (base.endsWith('e')) return `${base}d`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ied`;
  return `${base}ed`;
};

const shuffled = <T>(items: T[], random: () => number): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Neli vastusevarianti: õige vorm ja tüüpilised eksitused
 * (teine vorm, -ed lõpuga vorm, algvorm, sama vorm mõnelt teiselt verbilt).
 */
export const choiceOptions = (
  verb: IrregularVerb,
  slot: VerbSlot,
  allVerbs: IrregularVerb[],
  random: () => number = Math.random,
): string[] => {
  const correct = verb[slot];
  const other = slot === 'past' ? verb.participle : verb.past;
  const options = new Set<string>([correct]);
  for (const candidate of [other, regularGuess(verb.base), verb.base]) {
    if (options.size < 4) options.add(candidate);
  }
  for (const v of shuffled(allVerbs, random)) {
    if (options.size >= 4) break;
    if (v !== verb) options.add(v[slot]);
  }
  return shuffled([...options], random);
};

/** Kuulamisharjutus: õige verb ja kolm teist, millel kuuldud vormi pole. */
export const listenOptions = (
  verb: IrregularVerb,
  heard: string,
  allVerbs: IrregularVerb[],
  random: () => number = Math.random,
): IrregularVerb[] => {
  const hasForm = (v: IrregularVerb) => [v.base, ...v.past.split('/'), ...v.participle.split('/')].includes(heard);
  const others = shuffled(
    allVerbs.filter((v) => v !== verb && !hasForm(v)),
    random,
  ).slice(0, 3);
  return shuffled([verb, ...others], random);
};

/** Mis vorm kuuldud sõna on. */
export const heardFormName = (verb: IrregularVerb, heard: string): string => {
  const isPast = verb.past.split('/').includes(heard);
  const isParticiple = verb.participle.split('/').includes(heard);
  if (isPast && isParticiple) return 'II ja III vorm';
  return isPast ? 'II vorm' : 'III vorm';
};

/** Järgmine juhuslik verb. Sama verbi kaks korda järjest ei tule (kui valikus on rohkem kui üks). */
export const pickNext = (
  verbs: IrregularVerb[],
  last: IrregularVerb | undefined,
  random: () => number = Math.random,
): IrregularVerb => {
  const pool = verbs.length > 1 ? verbs.filter((v) => v !== last) : verbs;
  return pool[Math.floor(random() * pool.length)];
};
