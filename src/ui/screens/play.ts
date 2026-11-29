import { kindLabels, type Question } from '../../models/question';
import type { GameSession } from '../../services/gameSession';
import { el, rich } from '../dom';
import { renderQuestion } from '../questions';
import type { AnswerOutcome } from '../questions/types';

const PRAISE = ['Õige!', 'Väga hea!', 'Tubli!', 'Suurepärane!', 'Täpselt!', 'Well done!', 'Great job!'];

/** Mitme vale vastuse järel pakume vihjet ja mitme järel õiget vastust. */
export const HINT_AFTER = 2;
export const SOLUTION_AFTER = 3;

export interface PlayOptions {
  title: string;
  session: GameSession;
  onAnswered: (questionId: string, correct: boolean, firstTry: boolean, usedHelp: boolean, xp: number) => void;
  onFinish: () => void;
  onQuit: () => void;
}

/**
 * Mänguekraan.
 * Vale vastuse korral jääb sama ülesanne ette: 1. kord „proovi uuesti“,
 * 2. kord lisandub vihje, 3. kord võimalus näha vastust. Edasi saab alles õige vastusega.
 */
export const renderPlay = (options: PlayOptions): { element: HTMLElement; dispose: () => void } => {
  const { session } = options;
  let sessionXp = 0;
  let enterAction: (() => void) | null = null;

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

  const closeSheet = () => {
    enterAction = null;
    sheet.classList.remove('sheet--open', 'sheet--ok', 'sheet--bad');
  };

  const openSheet = (tone: 'ok' | 'bad', content: HTMLElement[], focus: HTMLElement) => {
    sheet.replaceChildren(el('div', { class: 'sheet__inner' }, content));
    sheet.classList.remove('sheet--ok', 'sheet--bad');
    sheet.classList.add('sheet--open', `sheet--${tone}`);
    focus.focus({ preventScroll: true });
  };

  const head = (icon: string, title: string, subtitle?: string) =>
    el(
      'div',
      { class: 'sheet__head' },
      el('span', { class: 'sheet__icon' }, icon),
      el('div', {}, el('strong', {}, title), subtitle ? el('p', { class: 'sheet__sub' }, subtitle) : null),
    );

  const helpBlock = (question: Question, label = 'Selgitus') =>
    el('div', { class: 'sheet__help' }, el('span', { class: 'label' }, label), rich(question.help, 'div'));

  // ---------- Üks ülesanne ----------

  const showQuestion = () => {
    updateProgress();
    const question = session.current;
    if (!question) {
      options.onFinish();
      return;
    }
    const state = { usedHelp: false, helpOpen: false };

    const renderAttempt = () => {
      let answered = false;

      const helpPanel = el(
        'div',
        { class: 'help-panel', hidden: !state.helpOpen, id: `help-${question.id}` },
        el('span', { class: 'label' }, '💡 Kuidas lahendada?'),
        rich(question.help, 'div'),
      );
      const helpButton = el(
        'button',
        {
          class: `help-button${state.helpOpen ? ' is-open' : ''}`,
          type: 'button',
          'aria-expanded': String(state.helpOpen),
          'aria-controls': helpPanel.id,
          title: 'Selgitus eesti keeles',
        },
        '?',
      );
      helpButton.addEventListener('click', () => {
        state.helpOpen = helpPanel.hidden;
        helpPanel.hidden = !state.helpOpen;
        helpButton.setAttribute('aria-expanded', String(state.helpOpen));
        helpButton.classList.toggle('is-open', state.helpOpen);
        if (state.helpOpen && !answered) state.usedHelp = true;
      });

      const body = renderQuestion(question, {
        onAnswer: (outcome) => {
          if (answered) return;
          answered = true;
          const firstTry = session.wrongAttempts === 0;
          const gained = session.answer(outcome.correct, state.usedHelp, outcome.imperfect);
          sessionXp += gained;
          options.onAnswered(question.id, outcome.correct && !outcome.imperfect, firstTry, state.usedHelp, gained);
          updateProgress();
          if (outcome.correct) showCorrect(question, outcome, gained, firstTry && !outcome.imperfect);
          else showWrong(question, outcome, state, renderAttempt);
        },
      });

      const attempts = session.wrongAttempts;
      stage.replaceChildren(
        el(
          'section',
          { class: 'card question', 'data-qid': question.id, 'data-attempt': String(attempts + 1) },
          el(
            'div',
            { class: 'question__meta' },
            el('span', { class: `kind kind--${question.kind}` }, kindLabels[question.kind]),
            attempts > 0 ? el('span', { class: 'retry-tag' }, `↻ ${attempts + 1}. katse`) : null,
            helpButton,
          ),
          rich(question.prompt, 'h2'),
          helpPanel,
          body,
        ),
      );
      window.scrollTo({ top: 0 });
    };

    renderAttempt();
  };

  // ---------- Tagasiside ----------

  const showCorrect = (question: Question, outcome: AnswerOutcome, gained: number, firstTry: boolean) => {
    const next = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, 'Jätka');
    const go = () => {
      closeSheet();
      showQuestion();
    };
    next.addEventListener('click', go);
    enterAction = go;

    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    const subtitle = outcome.imperfect
      ? 'Lahendatud! Vahepeal oli mõni vale paar, seega läheb see kordamisse.'
      : firstTry
        ? undefined
        : 'Said hakkama! See ülesanne tuleb hiljem kordamisse.';

    openSheet(
      'ok',
      [
        head('✓', `${praise} +${gained} XP`, subtitle),
        outcome.solution ?? null,
        helpBlock(question),
        el('div', { class: 'actions' }, next),
      ].filter((x): x is HTMLElement => x !== null),
      next,
    );
  };

  const showWrong = (
    question: Question,
    outcome: AnswerOutcome,
    state: { usedHelp: boolean; helpOpen: boolean },
    retryAttempt: () => void,
  ) => {
    const wrong = session.wrongAttempts;
    const extra = el('div', { class: 'sheet__extra' });

    const retry = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, 'Proovi uuesti');
    const doRetry = () => {
      closeSheet();
      retryAttempt();
    };
    retry.addEventListener('click', doRetry);
    enterAction = doRetry;

    const buttons: HTMLElement[] = [retry];

    if (wrong >= HINT_AFTER) {
      const hint = el('button', { class: 'btn btn--ghost', type: 'button' }, '💡 Näita vihjet');
      const showHint = () => {
        state.usedHelp = true;
        state.helpOpen = true; // vihje jääb ka ülesande juurde lahti
        hint.remove();
        extra.append(helpBlock(question, '💡 Vihje'));
      };
      hint.addEventListener('click', showHint);
      if (state.helpOpen) showHint();
      else buttons.push(hint);
    }

    if (wrong >= SOLUTION_AFTER && outcome.solution) {
      const solution = outcome.solution;
      const show = el('button', { class: 'btn btn--ghost', type: 'button' }, '👀 Näita vastust');
      show.addEventListener('click', () => {
        state.usedHelp = true;
        show.remove();
        extra.append(el('div', { class: 'sheet__solution' }, el('span', { class: 'label' }, 'Õige vastus'), solution));
        extra.append(el('p', { class: 'sheet__sub' }, 'Nüüd proovi ise – nii jääb see paremini meelde.'));
      });
      buttons.push(show);
    }

    const title =
      wrong === 1 ? 'Mitte päris. Proovi uuesti!' : wrong === 2 ? 'Ikka mitte – vihje aitab!' : 'Ära anna alla!';
    const subtitle =
      wrong === 1
        ? 'Kontrolli oma vastust üle – vahel on see lihtsalt trükiviga.'
        : wrong === 2
          ? 'Vaata vihjet ja proovi siis uuesti.'
          : 'Vaata vajadusel õiget vastust ja proovi siis ise.';

    openSheet('bad', [head('✗', title, subtitle), extra, el('div', { class: 'actions' }, buttons)], retry);
  };

  // ---------- Klaviatuur ----------

  const onKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'INPUT') return;
    if (event.key === 'Enter' && enterAction) {
      event.preventDefault();
      enterAction();
      return;
    }
    if (enterAction) return;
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
  showQuestion();
  return { element, dispose: () => document.removeEventListener('keydown', onKey) };
};
