import type { Question } from './question';

/** Ingliskeelne näide koos eestikeelse tõlkega. */
export interface Example {
  en: string;
  et: string;
}

/** Õppekaart, mida näidatakse enne osa algust. */
export interface Lesson {
  /** Grammatikareeglid eesti keeles. `tagurpidi jutumärkides` osad on inglise keeles. */
  rules: string[];
  /** Näited. Kasuta-osas on need tavaliselt lühike dialoog. */
  examples: Example[];
  /** Sõnavara (kohustuslik Tutvu-osas, teistes valikuline). */
  vocab?: Example[];
  /** Valikuline nõuanne, nt levinud viga eesti keele kõnelejatel. */
  tip?: string;
}

/**
 * Osa roll. Igal tasemel on samas järjekorras kolm osa ja raskus kasvab:
 * 1. `learn` (Tutvu) – äratundmine: vali õige, leia paarid, kuula ja vali.
 * 2. `practice` (Harjuta) – ise tegemine: täida lünk, pane lause kokku.
 * 3. `use` (Kasuta) – päris olukord: kuula ja kirjuta, leia viga, dialoog.
 */
export type PartRole = 'learn' | 'practice' | 'use';

export const partRoles: PartRole[] = ['learn', 'practice', 'use'];
export const PARTS_PER_LEVEL = 3;

export const partRoleInfo: Record<PartRole, { name: string; emoji: string; about: string }> = {
  learn: { name: 'Tutvu', emoji: '👀', about: 'Tunned uue asja ära: valid õige, ühendad paare ja kuulad.' },
  practice: { name: 'Harjuta', emoji: '✍️', about: 'Teed ise: kirjutad puuduva sõna ja paned lauseid kokku.' },
  use: { name: 'Kasuta', emoji: '💬', about: 'Päris olukord: kuulad ja kirjutad, leiad vigu ja vastad nagu päriselt.' },
};

export interface LevelPart {
  role: PartRole;
  /** Osa teema, nt „I am, you are“. */
  title: string;
  lesson: Lesson;
  questions: Question[];
}

export interface Level {
  id: number;
  emoji: string;
  title: string;
  /** Lühike kirjeldus: grammatika + teema. */
  subtitle: string;
  /** Alati kolm osa järjekorras Tutvu → Harjuta → Kasuta. */
  parts: [LevelPart, LevelPart, LevelPart];
}

/** Kõik taseme ülesanded osade järjekorras. */
export const levelQuestions = (level: Level): Question[] => level.parts.flatMap((part) => part.questions);
