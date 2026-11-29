import type { Question } from './question';

/** Ingliskeelne näide koos eestikeelse tõlkega. */
export interface Example {
  en: string;
  et: string;
}

/** Õppekaart, mida näidatakse enne taseme algust. */
export interface Lesson {
  /** Grammatikareeglid eesti keeles. `tagurpidi jutumärkides` osad on inglise keeles. */
  rules: string[];
  examples: Example[];
  /** Taseme sõnavara. */
  vocab: Example[];
  /** Valikuline nõuanne, nt levinud viga eesti keele kõnelejatel. */
  tip?: string;
}

export interface Level {
  id: number;
  emoji: string;
  title: string;
  /** Lühike kirjeldus: grammatika + teema. */
  subtitle: string;
  lesson: Lesson;
  questions: Question[];
}
