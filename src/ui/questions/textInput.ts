import { isAccepted, isNearMiss } from '../../services/answerCheck';
import { el } from '../dom';

/**
 * Tekstisisestus koos "Kontrolli" nupuga.
 * Kui vastus on peaaegu õige (1–2 tähe viga), saab õppija ühe korra uuesti proovida.
 */
export const answerInput = (
  accepted: string[],
  onResult: (correct: boolean, value: string) => void,
  options: { placeholder?: string; inline?: boolean } = {},
): { input: HTMLInputElement; controls: HTMLElement } => {
  let nearMissShown = false;
  let done = false;

  const input = el('input', {
    class: options.inline ? 'gap-input' : 'text-input',
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    placeholder: options.placeholder ?? '',
    'aria-label': 'Sinu vastus',
  });
  const note = el('p', { class: 'near-miss', hidden: true }, '🤏 Peaaegu! Kontrolli kirjapilti ja proovi uuesti.');
  const check = el('button', { class: 'btn btn--primary', type: 'button', disabled: true }, 'Kontrolli');

  const resize = () => {
    if (options.inline) input.style.width = `${Math.max(4, input.value.length + 1)}ch`;
  };
  input.addEventListener('input', () => {
    check.disabled = input.value.trim() === '';
    resize();
  });

  const submit = () => {
    if (done || input.value.trim() === '') return;
    const value = input.value;
    if (isAccepted(value, accepted)) {
      done = true;
    } else if (!nearMissShown && isNearMiss(value, accepted)) {
      nearMissShown = true;
      note.hidden = false;
      input.focus();
      return;
    } else {
      done = true;
    }
    input.disabled = true;
    check.disabled = true;
    note.hidden = true;
    const correct = isAccepted(value, accepted);
    input.classList.add(correct ? 'is-correct' : 'is-wrong');
    onResult(correct, value);
  };

  check.addEventListener('click', submit);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      submit();
    }
  });
  resize();

  return { input, controls: el('div', {}, note, el('div', { class: 'actions' }, check)) };
};
