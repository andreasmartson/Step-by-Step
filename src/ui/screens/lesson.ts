import type { Level } from '../../models/level';
import { speakButton, spokenLine } from '../audio';
import { el, rich } from '../dom';
import type { Navigator } from '../navigator';

/** Õppekaart: reeglid, näited ja sõnavara enne harjutamist. */
export const renderLesson = (level: Level, nav: Navigator): HTMLElement => {
  const back = el('button', { class: 'icon-button', type: 'button', 'aria-label': 'Tagasi' }, '←');
  back.addEventListener('click', () => nav.showHome());
  const start = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, 'Harjutama →');
  start.addEventListener('click', () => nav.startLevel(level));

  return el(
    'main',
    { class: 'screen lesson' },
    el('div', { class: 'topbar' }, back, el('span', { class: 'topbar__title' }, `Tase ${level.id}`)),
    el(
      'article',
      { class: 'card' },
      el('p', { class: 'eyebrow' }, `${level.emoji} Õppekaart`),
      el('h2', {}, level.title),
      el('p', { class: 'muted' }, level.subtitle),

      el('h3', {}, '📘 Reeglid'),
      el('ul', { class: 'rules' }, level.lesson.rules.map((r) => rich(r, 'li'))),

      el('h3', {}, '💬 Näited'),
      el('div', { class: 'examples' }, level.lesson.examples.map((ex) => spokenLine(ex.en, ex.et))),

      el('h3', {}, '🗂️ Sõnavara'),
      el(
        'div',
        { class: 'vocab' },
        level.lesson.vocab.map((v) =>
          el('div', { class: 'vocab__item' }, speakButton(v.en), el('span', { class: 'vocab__en' }, v.en), el('span', { class: 'vocab__et' }, v.et)),
        ),
      ),

      level.lesson.tip ? el('div', { class: 'tip' }, el('strong', {}, '💡 Nõuanne: '), rich(level.lesson.tip, 'span')) : null,

      el(
        'p',
        { class: 'muted small' },
        `Ees ootab ${level.questions.length} ülesannet. Kui jääd hätta, vajuta ülesande juures nuppu „?“. Vale vastuse korral tuleb ülesanne hiljem uuesti.`,
      ),
      el('div', { class: 'actions actions--center' }, start),
    ),
  );
};
