import { partRoleInfo, type Level } from '../../models/level';
import type { ProgressService } from '../../services/progressService';
import { el } from '../dom';
import type { Navigator } from '../navigator';
import { stars } from './home';

/** Taseme ülevaade: kolm osa, raskus kasvab Tutvu → Harjuta → Kasuta. */
export const renderLevel = (level: Level, progress: ProgressService, nav: Navigator): HTMLElement => {
  const back = el('button', { class: 'icon-button', type: 'button', 'aria-label': 'Tasemete kaart' }, '←');
  back.addEventListener('click', () => nav.showHome());

  const next = level.parts.findIndex((_, i) => !progress.isPartCompleted(level.id, i));

  const cards = level.parts.map((part, i) => {
    const info = partRoleInfo[part.role];
    const done = progress.isPartCompleted(level.id, i);
    const unlocked = progress.isPartUnlocked(level.id, i);
    const isNext = i === next;
    const card = el(
      'button',
      {
        class: `level part${done ? ' level--done' : ''}${isNext ? ' level--next' : ''}${unlocked ? '' : ' level--locked'}`,
        type: 'button',
        style: `--i:${i}`,
      },
      el('span', { class: 'level__emoji', 'aria-hidden': 'true' }, unlocked ? info.emoji : '🔒'),
      el('span', { class: 'level__num' }, `Osa ${i + 1} · ${info.name}`),
      el('span', { class: 'level__title' }, part.title),
      el('span', { class: 'level__sub' }, info.about),
      el(
        'span',
        { class: 'level__foot' },
        done
          ? stars(progress.getPartStars(level.id, i))
          : isNext
            ? el('span', { class: 'go' }, 'Alusta →')
            : el('span', {}, `${part.questions.length} ülesannet`),
      ),
    );
    card.addEventListener('click', () => {
      if (!unlocked && !confirm('Soovitame osad teha järjest, sest raskus kasvab. Kas avada see osa siiski?')) return;
      nav.showLesson(level, i);
    });
    return card;
  });

  return el(
    'main',
    { class: 'screen level-screen' },
    el('div', { class: 'topbar' }, back, el('span', { class: 'topbar__title' }, `Tase ${level.id}`)),
    el(
      'header',
      { class: 'level-head' },
      el('div', { class: 'level-head__emoji', 'aria-hidden': 'true' }, level.emoji),
      el('h2', {}, level.title),
      el('p', { class: 'muted' }, level.subtitle),
      el('div', { class: 'part-steps', 'aria-label': `${progress.completedParts(level.id)} osa 3-st tehtud` },
        level.parts.map((_, i) => el('span', { class: `part-steps__dot${progress.isPartCompleted(level.id, i) ? ' is-done' : ''}` }))),
    ),
    el('section', { class: 'levels levels--parts', 'aria-label': 'Osad' }, cards),
    el('p', { class: 'footer' }, 'Igal tasemel on samad kolm osa ja raskus kasvab: kõigepealt tunned ära, siis teed ise ja lõpuks kasutad päris olukorras.'),
  );
};
