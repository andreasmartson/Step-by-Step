import { partRoleInfo, type Level } from '../../models/level';
import type { SessionSummary } from '../../services/gameSession';
import { el } from '../dom';
import type { Navigator } from '../navigator';

/** Mida tulemuse ekraan vajab. Kordamise puhul on `level` ja `partIndex` null. */
export interface ResultInfo {
  level: Level | null;
  partIndex: number | null;
  summary: SessionSummary;
  /** Taseme tähed (kui kõik osad on tehtud). */
  levelStars: number;
  /** Kas kõik kolm osa on nüüd tehtud. */
  levelDone: boolean;
  nextLevel?: Level;
}

const partMessages: Record<number, string> = {
  3: 'Suurepärane! See osa on selge.',
  2: 'Väga hea! Mõnda asja tasub veel korrata.',
  1: 'Osa läbitud! Vead jõuavad kordamisse.',
};

const levelMessages: Record<number, string> = {
  3: 'Suurepärane! Sa oled selle teema selgeks saanud.',
  2: 'Väga hea! Mõnda asja tasub veel korrata.',
  1: 'Tase läbitud! Korda vigu ja proovi tähtede nimel uuesti.',
};

const starRow = (count: number) =>
  el('div', { class: 'big-stars' }, [1, 2, 3].map((n) => el('span', { class: n <= count ? 'star star--on' : 'star', style: `--d:${n}` }, '★')));

export const renderResult = (result: ResultInfo, nav: Navigator): HTMLElement => {
  const { level, partIndex, summary, levelStars, levelDone, nextLevel } = result;
  const isPart = level !== null && partIndex !== null;
  const nextPart = isPart && partIndex < level.parts.length - 1 ? partIndex + 1 : null;
  const finishedLevel = isPart && nextPart === null && levelDone;
  const isFinal = finishedLevel && !nextLevel;

  const buttons: HTMLElement[] = [];
  if (isPart && nextPart !== null) {
    const info = partRoleInfo[level.parts[nextPart].role];
    const go = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, `${info.emoji} Osa ${nextPart + 1}: ${info.name} →`);
    go.addEventListener('click', () => nav.showLesson(level, nextPart));
    buttons.push(go);
  } else if (finishedLevel && nextLevel) {
    const go = el('button', { class: 'btn btn--primary btn--large', type: 'button' }, `${nextLevel.emoji} Tase ${nextLevel.id}: ${nextLevel.title} →`);
    go.addEventListener('click', () => nav.showLevel(nextLevel));
    buttons.push(go);
  }
  if (isPart) {
    const overview = el('button', { class: 'btn btn--ghost btn--large', type: 'button' }, `Tase ${level.id}`);
    overview.addEventListener('click', () => nav.showLevel(level));
    buttons.push(overview);
  }
  const home = el('button', { class: `btn btn--large${buttons.length ? ' btn--ghost' : ' btn--primary'}`, type: 'button' }, 'Tasemete kaart');
  home.addEventListener('click', () => nav.showHome());
  buttons.push(home);

  const eyebrow = !isPart
    ? 'Kordamine tehtud'
    : finishedLevel
      ? `Tase ${level.id} läbitud`
      : `Tase ${level.id} · osa ${partIndex + 1}/3 läbitud`;
  const title = !isPart
    ? '🔁 Hästi tehtud!'
    : isFinal
      ? `🎉 Kõik tasemed läbitud!`
      : finishedLevel
        ? `${level.emoji} ${level.title}`
        : `${partRoleInfo[level.parts[partIndex].role].emoji} ${level.parts[partIndex].title}`;
  const message = !isPart
    ? 'Kordamine on parim viis sõnu ja reegleid meelde jätta.'
    : finishedLevel
      ? levelMessages[levelStars]
      : partMessages[summary.stars];

  return el(
    'main',
    { class: 'screen result' },
    el(
      'section',
      { class: 'card result-card' },
      el('p', { class: 'eyebrow' }, eyebrow),
      el('h2', {}, title),
      isPart ? starRow(finishedLevel ? levelStars : summary.stars) : null,
      el('p', { class: 'muted' }, message),
      el(
        'div',
        { class: 'stats stats--3' },
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `${Math.round(summary.accuracy * 100)}%`), el('span', { class: 'stat__label' }, 'esimese katsega')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `+${summary.xpEarned}`), el('span', { class: 'stat__label' }, 'XP')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, String(summary.missedIds.length)), el('span', { class: 'stat__label' }, 'kordamisse')),
      ),
      isFinal ? el('p', {}, 'Sa oled läbinud kogu kursuse. Korda vigu kordamisrežiimis ja hakka rääkima – julgelt! 🇬🇧') : null,
      el('div', { class: 'actions actions--center' }, buttons),
    ),
  );
};
