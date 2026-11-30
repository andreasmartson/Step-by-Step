import type { IrregularVerb, VerbDrillMode, VerbSlot } from '../../models/verb';
import { isSpeechSupported, speak } from '../../services/speech';
import {
  choiceOptions,
  formsSpoken,
  formsText,
  heardFormName,
  isFormCorrect,
  listenOptions,
  pickNext,
  primaryForm,
  slotInfo,
} from '../../services/verbPractice';
import { speakButton } from '../audio';
import { el } from '../dom';
import { modeTitle, verbTopbar } from './verbs';

export interface VerbDrillOptions {
  mode: VerbDrillMode;
  /** Verbid, mille seast küsitakse (valitud komplekt ja muster). */
  verbs: IrregularVerb[];
  /** Kõik verbid – neist võetakse valevariandid. */
  allVerbs: IrregularVerb[];
  onQuit: () => void;
}

const PRAISE = ['Õige!', 'Väga hea!', 'Tubli!', 'Täpselt!', 'Well done!'];

/**
 * Lisaõppe harjutus. Lõputu: verbid tulevad juhuslikus järjekorras, kuni õppija ise lõpetab.
 * Punkte ega edenemist ei salvestata.
 */
export const renderVerbDrill = (options: VerbDrillOptions): { element: HTMLElement; dispose: () => void } => {
  const { mode, verbs, allVerbs } = options;
  let last: IrregularVerb | undefined;
  let enterAction: (() => void) | null = null;
  let timer: number | undefined;

  const stage = el('div', { class: 'stage' });
  const sheet = el('div', { class: 'sheet', 'aria-live': 'polite' });

  const closeSheet = () => {
    enterAction = null;
    sheet.classList.remove('sheet--open', 'sheet--ok', 'sheet--bad');
  };

  const formsLine = (verb: IrregularVerb) =>
    el(
      'div',
      { class: 'spoken' },
      speakButton(formsSpoken(verb)),
      el(
        'div',
        { class: 'spoken__text' },
        el('span', { class: 'spoken__en' }, formsText(verb)),
        el('span', { class: 'spoken__et' }, verb.note ? `${verb.et} · ${verb.note}` : verb.et),
      ),
    );

  const nextButton = () => {
    const button = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, 'Järgmine →');
    button.addEventListener('click', () => next());
    return button;
  };

  const feedback = (verb: IrregularVerb, correct: boolean, message?: string) => {
    const button = nextButton();
    sheet.replaceChildren(
      el(
        'div',
        { class: 'sheet__inner' },
        el(
          'div',
          { class: 'sheet__head' },
          el('span', { class: 'sheet__icon' }, correct ? '✓' : '✗'),
          el(
            'div',
            {},
            el('strong', {}, correct ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'Mitte päris'),
            message ? el('p', { class: 'sheet__sub' }, message) : null,
          ),
        ),
        formsLine(verb),
        el('div', { class: 'actions' }, button),
      ),
    );
    sheet.classList.remove('sheet--ok', 'sheet--bad');
    sheet.classList.add('sheet--open', correct ? 'sheet--ok' : 'sheet--bad');
    enterAction = () => next();
    button.focus({ preventScroll: true });
  };

  const meta = (label: string, kind = 'choice') =>
    el('div', { class: 'question__meta' }, el('span', { class: `kind kind--${kind}` }, label));

  const promptLine = (verb: IrregularVerb) =>
    el('div', { class: 'prompt-text' }, el('span', {}, verb.base), speakButton(verb.base));

  const show = (...children: (HTMLElement | null)[]) => {
    stage.replaceChildren(el('section', { class: 'card question' }, children));
    window.scrollTo({ top: 0 });
  };

  // ---------- Kaardid ----------

  const cards = (verb: IrregularVerb) => {
    const card = el(
      'button',
      { class: 'flashcard', type: 'button', 'aria-label': 'Pööra kaart ümber' },
      el('span', { class: 'flashcard__et' }, verb.et),
      el('span', { class: 'flashcard__word' }, verb.base),
      el('span', { class: 'flashcard__hint' }, 'Ütle II ja III vorm, siis pööra kaart'),
    );
    const button = nextButton();
    const after = el('div', { class: 'actions', hidden: true }, button, speakButton(formsSpoken(verb), { big: true, label: '🔊 Kuula' }));
    const flip = () => {
      card.disabled = true;
      card.classList.add('is-open');
      card.replaceChildren(
        el('span', { class: 'flashcard__et' }, verb.et),
        el('span', { class: 'flashcard__forms' }, formsText(verb)),
        verb.note ? el('span', { class: 'flashcard__hint' }, verb.note) : '',
      );
      after.hidden = false;
      speak(formsSpoken(verb));
      enterAction = () => next();
      button.focus({ preventScroll: true });
    };
    card.addEventListener('click', flip);
    enterAction = flip;
    show(meta('Kaart', 'match'), card, after);
  };

  // ---------- Vali õige ----------

  const choose = (verb: IrregularVerb) => {
    const slot: VerbSlot = Math.random() < 0.5 ? 'past' : 'participle';
    const answers = choiceOptions(verb, slot, allVerbs);
    const buttons = answers.map((answer, i) =>
      el('button', { class: 'option', type: 'button', 'data-key': String(i + 1) }, el('kbd', {}, String(i + 1)), el('span', {}, answer)),
    );
    buttons.forEach((button, i) =>
      button.addEventListener('click', () => {
        if (buttons.some((b) => b.disabled)) return;
        const correct = answers[i] === verb[slot];
        buttons.forEach((b) => (b.disabled = true));
        buttons[answers.indexOf(verb[slot])].classList.add('is-correct');
        if (!correct) button.classList.add('is-wrong');
        feedback(verb, correct, correct ? undefined : `${slotInfo[slot].short} on ${verb[slot]}.`);
      }),
    );
    show(
      meta('Vali õige'),
      promptLine(verb),
      el('p', { class: 'translation' }, verb.et),
      el('h2', {}, slotInfo[slot].name),
      el('p', { class: 'muted' }, slotInfo[slot].hint),
      el('div', { class: 'options' }, buttons),
    );
  };

  // ---------- Kirjuta ise ----------

  const write = (verb: IrregularVerb) => {
    const input = (placeholder: string, label: string) =>
      el('input', {
        class: 'text-input',
        type: 'text',
        placeholder,
        'aria-label': label,
        autocomplete: 'off',
        autocapitalize: 'off',
        spellcheck: 'false',
      });
    const past = input('yesterday I …', slotInfo.past.name);
    const participle = input('I have …', slotInfo.participle.name);
    const check = el('button', { class: 'btn btn--primary btn--large', type: 'submit' }, 'Kontrolli');
    const giveUp = el('button', { class: 'btn btn--ghost', type: 'button' }, 'Ei tea');
    let answered = false;

    const form = el(
      'form',
      { class: 'verb-write', autocomplete: 'off' },
      el('label', { class: 'verb-write__field' }, el('span', { class: 'label' }, slotInfo.past.name), past),
      el('label', { class: 'verb-write__field' }, el('span', { class: 'label' }, slotInfo.participle.name), participle),
      el('div', { class: 'actions' }, check, giveUp),
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (answered) return;
      answered = true;
      const okPast = isFormCorrect(past.value, verb.past);
      const okParticiple = isFormCorrect(participle.value, verb.participle);
      past.classList.add(okPast ? 'is-correct' : 'is-wrong');
      participle.classList.add(okParticiple ? 'is-correct' : 'is-wrong');
      const fixes = [okPast ? '' : `II vorm on ${verb.past}.`, okParticiple ? '' : `III vorm on ${verb.participle}.`].filter(Boolean);
      feedback(verb, okPast && okParticiple, fixes.join(' ') || undefined);
    });
    giveUp.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      feedback(verb, false, `Vormid on ${verb.past} ja ${verb.participle}. Proovi järgmine kord ise!`);
    });

    show(meta('Kirjuta ise', 'gap'), promptLine(verb), el('p', { class: 'translation' }, verb.et), form);
    past.focus({ preventScroll: true });
  };

  // ---------- Kuula ----------

  const listen = (verb: IrregularVerb) => {
    const heard = primaryForm(Math.random() < 0.5 ? verb.past : verb.participle);
    const answers = listenOptions(verb, heard, allVerbs);
    const buttons = answers.map((v, i) =>
      el(
        'button',
        { class: 'option', type: 'button', 'data-key': String(i + 1) },
        el('kbd', {}, String(i + 1)),
        el('span', { class: 'verb-option' }, el('span', {}, formsText(v)), el('span', { class: 'verb-option__et' }, v.et)),
      ),
    );
    buttons.forEach((button, i) =>
      button.addEventListener('click', () => {
        if (buttons.some((b) => b.disabled)) return;
        const correct = answers[i] === verb;
        buttons.forEach((b) => (b.disabled = true));
        buttons[answers.indexOf(verb)].classList.add('is-correct');
        if (!correct) button.classList.add('is-wrong');
        feedback(verb, correct, `Kuulsid sõna „${heard}“ – see on verbi ${verb.base} ${heardFormName(verb, heard)}.`);
      }),
    );
    const player = isSpeechSupported()
      ? el(
          'div',
          { class: 'player' },
          speakButton(heard, { big: true, label: '🔊 Kuula' }),
          speakButton(heard, { big: true, slow: true, label: '🐢 Aeglaselt' }),
        )
      : el('p', { class: 'no-audio' }, 'See brauser ei oska kõnet esitada. Proovi mõnda teist harjutust või teist brauserit.');
    show(meta('Kuula', 'listen'), el('h2', {}, 'Mis verbi vormi kuulsid?'), player, el('div', { class: 'options' }, buttons));
    window.clearTimeout(timer);
    timer = window.setTimeout(() => speak(heard), 300);
  };

  // ---------- Järjekord ----------

  const renderers: Record<VerbDrillMode, (verb: IrregularVerb) => void> = { cards, choose, write, listen };

  const next = () => {
    closeSheet();
    const verb = pickNext(verbs, last);
    last = verb;
    renderers[mode](verb);
  };

  const onKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'INPUT') return;
    if (event.key === 'Enter' && enterAction) {
      event.preventDefault();
      enterAction();
      return;
    }
    if (/^[1-4]$/.test(event.key)) {
      stage.querySelector<HTMLButtonElement>(`button[data-key="${event.key}"]:not(:disabled)`)?.click();
    }
  };
  document.addEventListener('keydown', onKey);

  const element = el('main', { class: 'screen play verbs' }, verbTopbar(modeTitle(mode), options.onQuit), stage, sheet);
  next();
  return {
    element,
    dispose: () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
      if (isSpeechSupported()) window.speechSynthesis.cancel();
    },
  };
};
