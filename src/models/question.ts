/**
 * Ülesannete andmemudel.
 * Iga ülesanne on objekt, mille väli `kind` määrab, mis tüüpi ülesandega on tegu
 * (discriminated union).
 */

interface BaseQuestion {
  /** Unikaalne ID, nt "l03-q4". */
  id: string;
  /** Juhend eesti keeles, nt "Vali õige sõna". */
  prompt: string;
  /**
   * Selgitus eesti keeles: kuidas ülesannet lahendada ja miks vastus on selline.
   * Näidatakse "?" nupu all ja pärast vastamist.
   */
  help: string;
}

/** Valikvastustega küsimus. */
export interface ChoiceQuestion extends BaseQuestion {
  kind: 'choice';
  /** Suurelt näidatav tekst (nt ingliskeelne lause lünkaga või eestikeelne sõna). */
  text: string;
  /** true, kui `text` on eesti keeles (siis seda ette ei loeta). */
  textEt?: boolean;
  options: string[];
  answer: string;
  /** Kui true, on vastusevariandid inglise keeles ja neid saab kuulata. */
  speakOptions?: boolean;
}

/** Lünga täitmine: kasutaja kirjutab puuduva sõna. */
export interface TypeQuestion extends BaseQuestion {
  kind: 'type';
  /** Lause, kus lünk on märgitud ___ (kolm alakriipsu). */
  text: string;
  /** Lause tõlge eesti keelde. */
  translation: string;
  /** Kõik õigeks loetavad vastused. */
  answers: string[];
}

/** Lause kokkupanek sõnaklotsidest. */
export interface BuildQuestion extends BaseQuestion {
  kind: 'build';
  /** Eestikeelne lause, mis tuleb tõlkida. */
  translation: string;
  /** Õige ingliskeelne lause. Klotsid tehakse selle sõnadest. */
  answer: string;
  /** Teised õiged sõnajärjed, mis on samadest klotsidest kokku pandavad. */
  alternatives?: string[];
  /** Üleliigsed (valed) klotsid. */
  extra?: string[];
}

/** Kuulamisülesanne: brauser loeb lause ette. */
export interface ListenQuestion extends BaseQuestion {
  kind: 'listen';
  /** Ingliskeelne tekst, mida ette loetakse. */
  audio: string;
  /** Eestikeelne tõlge (näidatakse pärast vastamist). */
  translation: string;
  /** 'type' = kirjuta kuuldu, 'choice' = vali tähendus. */
  mode: 'type' | 'choice';
  options?: string[];
  answer?: string;
}

/** Paaride ühendamine (nt inglise sõna ↔ eesti sõna). */
export interface MatchQuestion extends BaseQuestion {
  kind: 'match';
  /** [vasak, parem] paarid. Vasak pool on inglise keeles ja seda saab kuulata. */
  pairs: [string, string][];
}

/** Leia lausest vale sõna. */
export interface SpotQuestion extends BaseQuestion {
  kind: 'spot';
  /** Lause, milles on üks viga. Sõnad eraldatakse tühikutega. */
  sentence: string;
  /** Vigase sõna järjekorranumber (algab 0-st). */
  wrongIndex: number;
  /** Õige lause tervikuna. */
  corrected: string;
}

export type Question =
  | ChoiceQuestion
  | TypeQuestion
  | BuildQuestion
  | ListenQuestion
  | MatchQuestion
  | SpotQuestion;

export type QuestionKind = Question['kind'];

export const kindLabels: Record<QuestionKind, string> = {
  choice: 'Vali õige',
  type: 'Täida lünk',
  build: 'Pane lause kokku',
  listen: 'Kuula',
  match: 'Leia paarid',
  spot: 'Leia viga',
};
