import { kindLabels } from '../../models/question';
import type { GameSession } from '../../services/gameSession';
import { el, rich } from '../dom';
import { renderQuestion } from '../questions';
import type { AnswerOutcome } from '../questions/types';

const PRAISE = ['Õige!', 'Väga hea!', 'Tubli!', 'Suurepärane!', 'Täpselt!', 'Well done!', 'Great job!'];

export interface PlayOptions {
  title: string;
  session: GameSession;
  onAnswered: (questionId: string, correct: boolean, firstTry: boolean, usedHelp: boolean, xp: number) => void;
  onFinish: () => void;
  onQuit: () => void;
}

/** Mänguekraan: üks ülesanne korraga, "?" selgitus ja tagasiside paneel. */
export const renderPlay = (options: PlayOptions): { element: HTMLElement; dispose: () => void } => {
  const { session } = options;
  let sessionXp = 0;
  let continueAction: (() => void) | null = null;

  const fill = el('div', { class: 'progress__fill' });
  const xpPill = el('span', { class: 'xp-pill' }, '⚡ 0');
  const quit = el('button', { class: 'icon-button', type: 'button', 'aria-label': 'Lõpeta' }, '✕');
  quit.addEventListener('click', () => {
    if (confirm('Kas katkestada? Selle taseme edenemine läheb kaduma (XP jääb alles).')) options.onQuit();
  });
  const stage = el('div', { class: 'stage' });
  const sheet = el('div', { class: 'sheet', 'aria-live': 'polite' });

  const updateProgress = () => {
    fill.style.width = `${Math.round((session.solvedCount / Math.max(1, session.totalCount)) * 100)}%`;
    xpPill.textContent = `⚡ ${sessionXp}`;
  };

  const showFeedback = (outcome: AnswerOutcome, help: string, gained: number, usedHelp: boolean) => {
    const next = el('button', { class: 'btn btn--large', type: 'button' }, 'Jätka');
    continueAction = () => {
      continueAction = null;
      sheet.classList.remove('sheet--open', 'sheet--ok', 'sheet--bad');
      showNext();
    };
    next.addEventListener('click', () => continueAction?.());

    const title = outcome.correct
      ? `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} +${gained} XP${usedHelp ? ' (abiga)' : ''}`
      : 'Mitte päris. See ülesanne tuleb hiljem uuesti.';

    sheet.replaceChildren(
      el(
        'div',
        { class: 'sheet__inner' },
        el('div', { class: 'sheet__head' }, el('span', { class: 'sheet__icon' }, outcome.correct ? '✓' : '✗'), el('strong', {}, title)),
        outcome.reveal ?? null,
        el('div', { class: 'sheet__help' }, el('span', { class: 'label' }, 'Selgitus'), rich(help, 'div')),
        el('div', { class: 'actions' }, next),
      ),
    );
    sheet.classList.add('sheet--open', outcome.correct ? 'sheet--ok' : 'sheet--bad');
    next.focus({ preventScroll: true });
  };

  const showNext = () => {
    updateProgress();
    const question = session.current;
    if (!question) {
      options.onFinish();
      return;
    }
    const retry = session.isRetry;
    let answered = false;
    let usedHelp = false;

    const helpPanel = el(
      'div',
      { class: 'help-panel', hidden: true, id: `help-${question.id}` },
      el('span', { class: 'label' }, '🇪🇪 Kuidas lahendada?'),
      rich(question.help, 'div'),
    );
    const helpButton = el(
      'button',
      { class: 'help-button', type: 'button', 'aria-expanded': 'false', 'aria-controls': helpPanel.id, title: 'Selgitus eesti keeles' },
      '?',
    );
    helpButton.addEventListener('click', () => {
      const open = helpPanel.hidden;
      helpPanel.hidden = !open;
      helpButton.setAttribute('aria-expanded', String(open));
      helpButton.classList.toggle('is-open', open);
      if (open && !answered) usedHelp = true;
    });

    const body = renderQuestion(question, {
      onAnswer: (outcome) => {
        if (answered) return;
        answered = true;
        helpPanel.hidden = true;
        const gained = session.answer(outcome.correct, usedHelp);
        sessionXp += gained;
        options.onAnswered(question.id, outcome.correct, !retry, usedHelp, gained);
        updateProgress();
        showFeedback(outcome, question.help, gained, usedHelp);
      },
    });

    stage.replaceChildren(
      el(
        'section',
        { class: 'card question', 'data-qid': question.id },
        el(
          'div',
          { class: 'question__meta' },
          el('span', { class: `kind kind--${question.kind}` }, kindLabels[question.kind]),
          retry ? el('span', { class: 'retry-tag' }, '↻ Kordus') : null,
          helpButton,
        ),
        rich(question.prompt, 'h2'),
        helpPanel,
        body,
      ),
    );
    window.scrollTo({ top: 0 });
  };

  const onKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'INPUT') return;
    if (event.key === 'Enter' && continueAction) {
      event.preventDefault();
      continueAction();
      return;
    }
    if (continueAction) return;
    if (/^[1-4]$/.test(event.key)) {
      stage.querySelector<HTMLButtonElement>(`button[data-key="${event.key}"]:not(:disabled)`)?.click();
    } else if (event.key === '?') {
      stage.querySelector<HTMLButtonElement>('.help-button')?.click();
    }
  };
  document.addEventListener('keydown', onKey);

  const element = el(
    'main',
    { class: 'screen play' },
    el('div', { class: 'topbar' }, quit, el('div', { class: 'progress', title: options.title }, fill), xpPill),
    stage,
    sheet,
  );
  showNext();
  return { element, dispose: () => document.removeEventListener('keydown', onKey) };
};
