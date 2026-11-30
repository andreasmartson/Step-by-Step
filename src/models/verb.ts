/** Ebareeglipärane tegusõna kolme vormiga (Lisaõpe „Go · Went · Gone“). */
export interface IrregularVerb {
  /** I vorm (infinitiiv), nt `go`. */
  base: string;
  /** II vorm (past simple), nt `went`. Mitu varianti eralda kaldkriipsuga: `was/were`. */
  past: string;
  /** III vorm (past participle), nt `gone`. */
  participle: string;
  /** Tähendus eesti keeles. */
  et: string;
  /** Kas kuulub 30 põhilise verbi hulka. */
  core: boolean;
  /** Lühike märkus häälduse või kasutuse kohta. */
  note?: string;
}

/** Vormide muster: A-A-A (put put put), A-B-B (buy bought bought), A-B-A (come came come), A-B-C (go went gone). */
export type VerbPattern = 'AAA' | 'ABB' | 'ABA' | 'ABC';

/** Lisaõppe harjutusviisid. */
export type VerbDrillMode = 'cards' | 'choose' | 'write' | 'listen';

/** Kumba vormi küsitakse. */
export type VerbSlot = 'past' | 'participle';
