import { irregularVerbs } from '../data/irregularVerbs';
import { findQuestionById, levels } from '../data/levels';
import type { Level } from '../models/level';
import type { Question } from '../models/question';
import type { VerbDrillMode } from '../models/verb';
import { GameSession, XP_LEVEL_BONUS, type SessionSummary } from '../services/gameSession';
import type { ProgressService } from '../services/progressService';
import { filterVerbs, type VerbFilter } from '../services/verbPractice';
import { shuffle } from './dom';
import type { Navigator } from './navigator';
import { renderHome } from './screens/home';
import { renderLesson } from './screens/lesson';
import { renderPlay } from './screens/play';
import { renderResult } from './screens/result';
import { renderVerbDrill } from './screens/verbDrill';
import { renderVerbHub, renderVerbTable } from './screens/verbs';

const REVIEW_SIZE = 10;

/** Rakenduse juhtklass: hoiab olekut ja vahetab ekraane. */
export class App implements Navigator {
  private dispose: (() => void) | null = null;
  /** Lisaõppe verbide valik. Hoitakse ainult mälus, sest Lisaõpe ei salvesta midagi. */
  private verbFilter: VerbFilter = { set: 'core', pattern: 'all' };

  constructor(
    private root: HTMLElement,
    private progress: ProgressService,
  ) {}

  private mount(element: HTMLElement): void {
    this.dispose?.();
    this.dispose = null;
    this.root.replaceChildren(element);
    window.scrollTo({ top: 0 });
  }

  showHome(): void {
    this.mount(renderHome(levels, this.progress, this));
  }

  showLesson(level: Level): void {
    this.mount(renderLesson(level, this));
  }

  startLevel(level: Level): void {
    this.play(`Tase ${level.id}`, level.questions, (summary) => {
      this.progress.completeLevel(level.id, summary.stars, summary.accuracy);
      this.progress.addXp(XP_LEVEL_BONUS);
      this.showResult(level, { ...summary, xpEarned: summary.xpEarned + XP_LEVEL_BONUS });
    });
  }

  startReview(): void {
    const questions = shuffle(
      this.progress
        .getReviewIds()
        .map((id) => findQuestionById(id))
        .filter((q): q is Question => q !== undefined),
    ).slice(0, REVIEW_SIZE);
    if (questions.length === 0) return this.showHome();
    this.play('Kordamine', questions, (summary) => this.showResult(null, summary));
  }

  showResult(level: Level | null, summary: SessionSummary): void {
    const nextLevel = level ? levels.find((l) => l.id === level.id + 1) : undefined;
    this.mount(renderResult(level, summary, nextLevel, this));
  }

  showVerbs(): void {
    this.mount(renderVerbHub(this.verbFilter, this));
  }

  showVerbTable(): void {
    this.mount(renderVerbTable(this.verbFilter, this));
  }

  startVerbDrill(mode: VerbDrillMode): void {
    const verbs = filterVerbs(irregularVerbs, this.verbFilter);
    if (verbs.length === 0) return this.showVerbs();
    const { element, dispose } = renderVerbDrill({ mode, verbs, allVerbs: irregularVerbs, onQuit: () => this.showVerbs() });
    this.mount(element);
    this.dispose = dispose;
  }

  private play(title: string, questions: Question[], onFinish: (summary: SessionSummary) => void): void {
    const session = new GameSession(questions);
    const { element, dispose } = renderPlay({
      title,
      session,
      onAnswered: (questionId, correct, firstTry, usedHelp, xp) => {
        this.progress.markPlayedToday();
        if (xp > 0) this.progress.addXp(xp);
        if (!correct) this.progress.addToReview(questionId);
        else if (firstTry && !usedHelp) this.progress.removeFromReview(questionId);
      },
      onFinish: () => onFinish(session.summary()),
      onQuit: () => this.showHome(),
    });
    this.mount(element);
    this.dispose = dispose;
  }
}
