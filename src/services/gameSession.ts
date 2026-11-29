import type { Question } from '../models/question';

export const XP_FIRST_TRY = 10;
/** Kui kasutati "?" selgitust või vastati alles teisel katsel. */
export const XP_REDUCED = 5;
export const XP_LEVEL_BONUS = 20;

export interface SessionSummary {
  total: number;
  /** Esimesel katsel ilma abita õigesti vastatud. */
  perfect: number;
  /** 0..1 – esimesel katsel õigesti (abiga või ilma). */
  accuracy: number;
  stars: number;
  xpEarned: number;
  /** Küsimused, millele vastati esimesel katsel valesti. */
  missedIds: string[];
  helpUsed: number;
}

/**
 * Üks mängusessioon (üks tase või kordamine).
 * Valesti vastatud küsimus läheb järjekorra lõppu, nii et tase saab läbi alles siis,
 * kui kõik on õigesti tehtud. Nii õpitakse vigadest kohe.
 */
export class GameSession {
  private queue: Question[];
  private attempted = new Set<string>();
  private firstTryCorrect = new Set<string>();
  private withHelp = new Set<string>();
  private xp = 0;
  private readonly total: number;

  constructor(questions: Question[]) {
    this.queue = [...questions];
    this.total = questions.length;
  }

  get current(): Question | undefined {
    return this.queue[0];
  }

  get isFinished(): boolean {
    return this.queue.length === 0;
  }

  get solvedCount(): number {
    return this.total - new Set(this.queue.map((q) => q.id)).size;
  }

  get totalCount(): number {
    return this.total;
  }

  get isRetry(): boolean {
    const q = this.current;
    return q !== undefined && this.attempted.has(q.id);
  }

  /** Registreerib vastuse. Tagastab teenitud XP. */
  answer(correct: boolean, usedHelp = false): number {
    const question = this.queue.shift();
    if (!question) return 0;

    const firstAttempt = !this.attempted.has(question.id);
    this.attempted.add(question.id);
    if (usedHelp) this.withHelp.add(question.id);

    if (!correct) {
      this.queue.push(question);
      return 0;
    }

    if (firstAttempt) this.firstTryCorrect.add(question.id);
    const gained = firstAttempt && !usedHelp ? XP_FIRST_TRY : XP_REDUCED;
    this.xp += gained;
    return gained;
  }

  summary(): SessionSummary {
    const firstTry = this.firstTryCorrect.size;
    const accuracy = this.total === 0 ? 1 : firstTry / this.total;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
    const perfect = [...this.firstTryCorrect].filter((id) => !this.withHelp.has(id)).length;
    return {
      total: this.total,
      perfect,
      accuracy,
      stars,
      xpEarned: this.xp,
      missedIds: [...this.attempted].filter((id) => !this.firstTryCorrect.has(id)),
      helpUsed: this.withHelp.size,
    };
  }
}
