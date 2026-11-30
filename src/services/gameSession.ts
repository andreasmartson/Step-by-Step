import type { Question } from '../models/question';

export const XP_FIRST_TRY = 10;
/** Kui kasutati selgitust või õige vastus tuli alles korduskatsel. */
export const XP_REDUCED = 5;
/** Boonus iga läbitud osa eest. */
export const XP_PART_BONUS = 5;
/** Lisaboonus, kui taseme kõik kolm osa on esimest korda läbitud. */
export const XP_LEVEL_BONUS = 20;

export interface SessionSummary {
  total: number;
  /** Esimesel katsel ilma abita õigesti vastatud. */
  perfect: number;
  /** 0..1 – esimesel katsel õigesti (abiga või ilma). */
  accuracy: number;
  stars: number;
  xpEarned: number;
  /** Küsimused, millele vastati vähemalt korra valesti (lähevad kordamisse). */
  missedIds: string[];
  helpUsed: number;
}

/**
 * Üks mängusessioon (üks tase või kordamine).
 *
 * Järgmise ülesande juurde saab alles siis, kui praegune on õigesti lahendatud:
 * vale vastuse korral jääb sama ülesanne ette ja õppija proovib uuesti.
 */
export class GameSession {
  private queue: Question[];
  private failed = new Set<string>();
  private withHelp = new Set<string>();
  private solved = new Set<string>();
  private wrongOnCurrent = 0;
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
    return this.total - this.queue.length;
  }

  get totalCount(): number {
    return this.total;
  }

  /** Mitu korda on praegusele ülesandele valesti vastatud. */
  get wrongAttempts(): number {
    return this.wrongOnCurrent;
  }

  /**
   * Registreerib vastuse praegusele ülesandele.
   * Vale vastus: jääme sama ülesande juurde. Õige vastus: liigume edasi.
   * `imperfect` = lahendati, aga mitte vigadeta (nt paaride leidmisel oli vale paar).
   * Tagastab teenitud XP.
   */
  answer(correct: boolean, usedHelp = false, imperfect = false): number {
    const question = this.queue[0];
    if (!question) return 0;
    if (usedHelp) this.withHelp.add(question.id);

    if (!correct) {
      this.failed.add(question.id);
      this.wrongOnCurrent++;
      return 0;
    }

    if (imperfect) this.failed.add(question.id);
    this.queue.shift();
    this.solved.add(question.id);
    this.wrongOnCurrent = 0;
    const gained = !this.failed.has(question.id) && !usedHelp ? XP_FIRST_TRY : XP_REDUCED;
    this.xp += gained;
    return gained;
  }

  summary(): SessionSummary {
    const accuracy = this.total === 0 ? 1 : (this.total - this.failed.size) / this.total;
    const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
    const perfect = [...this.solved].filter((id) => !this.failed.has(id) && !this.withHelp.has(id)).length;
    return {
      total: this.total,
      perfect,
      accuracy,
      stars,
      xpEarned: this.xp,
      missedIds: [...this.failed],
      helpUsed: this.withHelp.size,
    };
  }
}
