import type {
  BuildQuestion,
  ChoiceQuestion,
  ListenQuestion,
  MatchQuestion,
  SpotQuestion,
  TypeQuestion,
} from '../../models/question';
import { tokenize } from '../../services/answerCheck';
import { isSpeechSupported, speak } from '../../services/speech';
import { speakButton, spokenLine } from '../audio';
import { el, shuffle } from '../dom';
import { answerInput } from './textInput';
import type { QuestionContext } from './types';

/** Valikunupud, mis pärast valikut lukustuvad ja näitavad õiget vastust. */
const optionButtons = (options: string[], answer: string, onPick: (correct: boolean) => void): HTMLElement => {
  const buttons = options.map((option, i) =>
    el('button', { class: 'option', type: 'button', 'data-key': String(i + 1) }, el('kbd', {}, String(i + 1)), el('span', {}, option)),
  );
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      for (const b of buttons) b.disabled = true;
      const correct = options[i] === answer;
      // Vale valiku korral ei näita me õiget varianti – õppija proovib uuesti ise.
      button.classList.add(correct ? 'is-correct' : 'is-wrong');
      onPick(correct);
    }),
  );
  return el('div', { class: 'options' }, buttons);
};

const fillGap = (text: string, answer: string) => text.replace('___', answer);

// ---------- Vali õige ----------

export const renderChoice = (q: ChoiceQuestion, ctx: QuestionContext): HTMLElement => {
  const hasGap = q.text.includes('___');
  const showSpeaker = !q.textEt && !hasGap;
  const solution = () =>
    hasGap ? spokenLine(fillGap(q.text, q.answer)) : q.speakOptions ? spokenLine(q.answer) : el('p', { class: 'solution-text' }, q.answer);

  return el(
    'div',
    {},
    el(
      'div',
      { class: `prompt-text${q.textEt ? ' prompt-text--et' : ''}` },
      showSpeaker ? speakButton(q.text) : null,
      el('span', {}, hasGap ? gapText(q.text) : q.text),
    ),
    optionButtons(shuffle(q.options), q.answer, (correct) => ctx.onAnswer({ correct, solution: solution() })),
  );
};

/** Näitab lünka visuaalselt kastina. */
const gapText = (text: string): HTMLElement => {
  const [before, after] = text.split('___');
  return el('span', {}, before, el('span', { class: 'gap' }, ' '), after);
};

// ---------- Täida lünk ----------

export const renderType = (q: TypeQuestion, ctx: QuestionContext): HTMLElement => {
  const [before, after] = q.text.split('___');
  const { input, controls } = answerInput(
    q.answers,
    (correct) => {
      const full = fillGap(q.text, q.answers[0]);
      if (correct) speak(full);
      ctx.onAnswer({ correct, solution: spokenLine(full, q.translation) });
    },
    { inline: true },
  );
  window.setTimeout(() => input.focus(), 50);

  return el(
    'div',
    {},
    el('div', { class: 'prompt-text' }, el('span', {}, before, input, after)),
    el('p', { class: 'translation' }, `🇪🇪 ${q.translation}`),
    controls,
  );
};

// ---------- Pane lause kokku ----------

interface Tile {
  id: number;
  text: string;
}

export const renderBuild = (q: BuildQuestion, ctx: QuestionContext): HTMLElement => {
  const answerWords = tokenize(q.answer);
  // Esimene sõna väikese tähega, et sõnajärg ei oleks ära arvatav (v.a "I").
  if (answerWords[0] && answerWords[0] !== 'I') answerWords[0] = answerWords[0].toLowerCase();
  const all: Tile[] = [...answerWords, ...(q.extra ?? [])].map((text, id) => ({ id, text }));
  let pool = shuffle(all);
  const chosen: Tile[] = [];
  let locked = false;

  const answerArea = el('div', { class: 'build-answer' });
  const poolArea = el('div', { class: 'build-pool' });
  const check = el('button', { class: 'btn btn--primary', type: 'button' }, 'Kontrolli');

  const tile = (t: Tile, placed: boolean) => {
    const b = el('button', { class: `tile${placed ? ' tile--placed' : ''}`, type: 'button' }, t.text);
    b.addEventListener('click', () => {
      if (locked) return;
      if (placed) {
        chosen.splice(chosen.indexOf(t), 1);
        pool.push(t);
      } else {
        pool.splice(pool.indexOf(t), 1);
        chosen.push(t);
      }
      draw();
    });
    return b;
  };

  const draw = () => {
    answerArea.replaceChildren(
      ...(chosen.length ? chosen.map((t) => tile(t, true)) : [el('span', { class: 'build-empty' }, 'Puuduta sõnu õiges järjekorras…')]),
    );
    poolArea.replaceChildren(...pool.map((t) => tile(t, false)));
    check.disabled = chosen.length === 0;
  };

  check.addEventListener('click', () => {
    if (locked) return;
    locked = true;
    check.disabled = true;
    const built = chosen.map((t) => t.text.toLowerCase()).join(' ');
    const correct = [q.answer, ...(q.alternatives ?? [])].some(
      (s) => tokenize(s).map((w) => w.toLowerCase()).join(' ') === built,
    );
    answerArea.classList.add(correct ? 'is-correct' : 'is-wrong');
    if (correct) speak(q.answer);
    ctx.onAnswer({ correct, solution: spokenLine(q.answer, q.translation) });
  });

  draw();
  return el(
    'div',
    {},
    el('div', { class: 'prompt-text prompt-text--et' }, el('span', {}, `🇪🇪 ${q.translation}`)),
    answerArea,
    poolArea,
    el('div', { class: 'actions' }, check),
  );
};

// ---------- Kuula ----------

export const renderListen = (q: ListenQuestion, ctx: QuestionContext): HTMLElement => {
  const solution = () =>
    q.mode === 'choice' ? el('div', {}, spokenLine(q.audio), el('p', { class: 'solution-text' }, `→ ${q.answer}`)) : spokenLine(q.audio, q.translation);

  const player = el(
    'div',
    { class: 'player' },
    speakButton(q.audio, { big: true, label: '🔊 Kuula' }),
    speakButton(q.audio, { slow: true, big: true, label: '🐢 Aeglaselt' }),
  );

  const fallback = isSpeechSupported()
    ? null
    : el(
        'div',
        { class: 'no-audio' },
        el('p', {}, 'Sinu brauser ei toeta kõnesünteesi. Proovi Chrome’i, Edge’i või Safarit.'),
        (() => {
          const show = el('button', { class: 'btn', type: 'button' }, 'Näita teksti');
          show.addEventListener('click', () => show.replaceWith(el('p', { class: 'spoken__en' }, q.audio)));
          return show;
        })(),
      );

  // Loeme lause kohe ette (kasutaja on juba lehega suhelnud, seega brauser lubab heli).
  window.setTimeout(() => speak(q.audio), 350);

  if (q.mode === 'choice') {
    return el(
      'div',
      {},
      player,
      fallback,
      optionButtons(shuffle(q.options ?? []), q.answer ?? '', (correct) => ctx.onAnswer({ correct, solution: solution() })),
    );
  }

  const { input, controls } = answerInput([q.audio], (correct) => ctx.onAnswer({ correct, solution: solution() }), {
    placeholder: 'Kirjuta inglise keeles, mida kuulsid…',
  });
  window.setTimeout(() => input.focus(), 50);
  return el('div', {}, player, fallback, input, controls);
};

// ---------- Leia paarid ----------

export const renderMatch = (q: MatchQuestion, ctx: QuestionContext): HTMLElement => {
  let mistakes = 0;
  let matched = 0;
  let selected: { side: 'left' | 'right'; index: number; button: HTMLButtonElement } | null = null;

  const makeColumn = (side: 'left' | 'right') =>
    shuffle(q.pairs.map((pair, index) => ({ index, text: pair[side === 'left' ? 0 : 1] }))).map(({ index, text }) => {
      const button = el('button', { class: `match-item match-item--${side}`, type: 'button' }, text);
      button.addEventListener('click', () => choose(side, index, button));
      return button;
    });

  const choose = (side: 'left' | 'right', index: number, button: HTMLButtonElement) => {
    if (side === 'left') speak(q.pairs[index][0]);
    if (!selected || selected.side === side) {
      selected?.button.classList.remove('is-selected');
      selected = { side, index, button };
      button.classList.add('is-selected');
      return;
    }
    const other = selected;
    selected = null;
    other.button.classList.remove('is-selected');
    if (other.index === index) {
      for (const b of [button, other.button]) {
        b.classList.add('is-correct');
        b.disabled = true;
      }
      matched++;
      if (matched === q.pairs.length) {
        const list = el(
          'div',
          { class: 'pair-list' },
          q.pairs.map(([en, et]) => spokenLine(en, et)),
        );
        ctx.onAnswer({ correct: true, imperfect: mistakes > 0, solution: list });
      }
    } else {
      mistakes++;
      for (const b of [button, other.button]) {
        b.classList.add('is-wrong');
        window.setTimeout(() => b.classList.remove('is-wrong'), 450);
      }
    }
  };

  return el(
    'div',
    {},
    el('div', { class: 'match-grid' }, el('div', { class: 'match-col' }, makeColumn('left')), el('div', { class: 'match-col' }, makeColumn('right'))),
    el('p', { class: 'hint-line' }, 'Vigadeta lahendus = täispunktid. Vale paari korral proovi lihtsalt uuesti.'),
  );
};

// ---------- Leia viga ----------

export const renderSpot = (q: SpotQuestion, ctx: QuestionContext): HTMLElement => {
  const words = q.sentence.split(' ');
  const buttons = words.map((word) => el('button', { class: 'word', type: 'button' }, word));
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      for (const b of buttons) b.disabled = true;
      const correct = i === q.wrongIndex;
      button.classList.add(correct ? 'is-wrong-word' : 'is-wrong');
      ctx.onAnswer({
        correct,
        solution: el('div', {}, el('p', { class: 'label' }, `Vale sõna: „${words[q.wrongIndex]}“. Õige lause:`), spokenLine(q.corrected)),
      });
    }),
  );
  return el('div', {}, el('div', { class: 'sentence' }, buttons), el('p', { class: 'hint-line' }, '👆 Puuduta sõna, mis on vale.'));
};
