import { isSpeechSupported, speak } from '../services/speech';
import { el } from './dom';

/** 🔊 nupp, mis loeb teksti ette. */
export const speakButton = (text: string, options: { slow?: boolean; label?: string; big?: boolean } = {}): HTMLElement => {
  const button = el(
    'button',
    {
      class: `speak${options.big ? ' speak--big' : ''}${options.slow ? ' speak--slow' : ''}`,
      type: 'button',
      title: options.slow ? 'Kuula aeglaselt' : 'Kuula',
      'aria-label': `${options.slow ? 'Kuula aeglaselt' : 'Kuula'}: ${text}`,
      disabled: !isSpeechSupported(),
    },
    options.label ?? (options.slow ? '🐢' : '🔊'),
  );
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    speak(text, options.slow);
  });
  return button;
};

/** Ingliskeelne tekst koos 🔊 nupuga (ja soovi korral tõlkega). */
export const spokenLine = (en: string, et?: string): HTMLElement =>
  el(
    'div',
    { class: 'spoken' },
    speakButton(en),
    el('div', { class: 'spoken__text' }, el('span', { class: 'spoken__en' }, en), et ? el('span', { class: 'spoken__et' }, et) : null),
  );
