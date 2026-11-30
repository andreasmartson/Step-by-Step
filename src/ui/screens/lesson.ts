import { partRoleInfo, type Level } from '../../models/level';
import { speakButton, spokenLine } from '../audio';
import { el, rich } from '../dom';
import type { Navigator } from '../navigator';

/** Osa õppekaart: reeglid, näited (Kasuta-osas dialoog) ja sõnavara enne harjutamist. */
export const renderLesson = (level: Level, partIndex: number, nav: Navigator): HTMLElement => {
  const part = level.parts[partIndex];
  const info = partRoleInfo[part.role];
  const { lesson } = part;

  const back = el('button', { class: 'icon-button', type: 'button', 'aria-label': 'Tagasi' }, '←');
  back.addEventListener('click', () => nav.showLevel(level));
  const start = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, 'Harjutama →');
  start.addEventListener('click', () => nav.startPart(level, partIndex));

  return el(
    'main',
    { class: 'screen lesson' },
    el('div', { class: 'topbar' }, back, el('span', { class: 'topbar__title' }, `Tase ${level.id} · osa ${partIndex + 1}/3`)),
    el(
      'article',
      { class: 'card' },
      el('p', { class: 'eyebrow' }, `${info.emoji} ${info.name}`),
      el('h2', {}, part.title),
      el('p', { class: 'muted' }, `${level.emoji} ${level.title}`),

      el('h3', {}, '📘 Reeglid'),
      el('ul', { class: 'rules' }, lesson.rules.map((r) => rich(r, 'li'))),

      el('h3', {}, part.role === 'use' ? '💬 Olukord' : '💬 Näited'),
      el('div', { class: 'examples' }, lesson.examples.map((ex) => spokenLine(ex.en, ex.et))),

      lesson.vocab?.length
        ? el(
            'div',
            {},
            el('h3', {}, part.role === 'learn' ? '🗂️ Sõnavara' : '🗂️ Kasulikud väljendid'),
            el(
              'div',
              { class: 'vocab' },
              lesson.vocab.map((v) =>
                el('div', { class: 'vocab__item' }, speakButton(v.en), el('span', { class: 'vocab__en' }, v.en), el('span', { class: 'vocab__et' }, v.et)),
              ),
            ),
          )
        : null,

      lesson.tip ? el('div', { class: 'tip' }, el('strong', {}, '💡 Nõuanne: '), rich(lesson.tip, 'span')) : null,

      el(
        'p',
        { class: 'muted small' },
        `Ees ootab ${part.questions.length} ülesannet. ${info.about} Kui jääd hätta, vajuta ülesande juures nuppu „?“.`,
      ),
      el('div', { class: 'actions actions--center' }, start),
    ),
  );
};
