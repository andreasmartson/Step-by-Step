import type { Level } from '../../models/level';
import type { SessionSummary } from '../../services/gameSession';
import { el } from '../dom';
import type { Navigator } from '../navigator';

const messages: Record<number, string> = {
  3: 'Suurepärane! Sa oled selle teema selgeks saanud.',
  2: 'Väga hea! Mõnda asja tasub veel korrata.',
  1: 'Tase läbitud! Korda vigu ja proovi tähtede nimel uuesti.',
};

export const renderResult = (
  level: Level | null,
  summary: SessionSummary,
  nextLevel: Level | undefined,
  nav: Navigator,
): HTMLElement => {
  const home = el('button', { class: `btn btn--large${nextLevel ? ' btn--ghost' : ' btn--primary'}`, type: 'button' }, 'Tasemete kaart');
  home.addEventListener('click', () => nav.showHome());
  const next = nextLevel ? el('button', { class: 'btn btn--primary btn--large', type: 'button' }, `${nextLevel.emoji} Tase ${nextLevel.id}: ${nextLevel.title} →`) : null;
  next?.addEventListener('click', () => nextLevel && nav.showLesson(nextLevel));
  const isFinal = level?.id === 12;

  return el(
    'main',
    { class: 'screen result' },
    el(
      'section',
      { class: 'card result-card' },
      el('p', { class: 'eyebrow' }, level ? `Tase ${level.id} läbitud` : 'Kordamine tehtud'),
      el('h2', {}, isFinal ? '🎉 Kõik 12 taset läbitud!' : level ? `${level.emoji} ${level.title}` : '🔁 Hästi tehtud!'),
      level
        ? el('div', { class: 'big-stars' }, [1, 2, 3].map((n) => el('span', { class: n <= summary.stars ? 'star star--on' : 'star', style: `--d:${n}` }, '★')))
        : null,
      el('p', { class: 'muted' }, level ? messages[summary.stars] : 'Kordamine on parim viis sõnu ja reegleid meelde jätta.'),
      el(
        'div',
        { class: 'stats stats--3' },
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `${Math.round(summary.accuracy * 100)}%`), el('span', { class: 'stat__label' }, 'esimese katsega')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `+${summary.xpEarned}`), el('span', { class: 'stat__label' }, 'XP')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, String(summary.missedIds.length)), el('span', { class: 'stat__label' }, 'kordamisse')),
      ),
      isFinal ? el('p', {}, 'Sa oled läbinud kogu algtaseme kursuse. Korda vigu kordamisrežiimis ja hakka rääkima – julgelt! 🇬🇧') : null,
      el('div', { class: 'actions actions--center' }, next, home),
    ),
  );
};
