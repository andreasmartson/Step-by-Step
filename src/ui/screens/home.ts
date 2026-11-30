import { levelQuestions, type Level } from '../../models/level';
import type { ProgressService } from '../../services/progressService';
import { el } from '../dom';
import type { Navigator } from '../navigator';

export const stars = (count: number): HTMLElement =>
  el(
    'span',
    { class: 'stars', 'aria-label': `${count} tähte 3-st` },
    [1, 2, 3].map((n) => el('span', { class: n <= count ? 'star star--on' : 'star' }, '★')),
  );

export const renderHome = (levels: Level[], progress: ProgressService, nav: Navigator): HTMLElement => {
  const reviewCount = progress.getReviewIds().length;
  const completed = levels.filter((l) => progress.isCompleted(l.id)).length;
  const next = levels.find((l) => !progress.isCompleted(l.id));

  const cards = levels.map((level, i) => {
    const done = progress.isCompleted(level.id);
    const unlocked = progress.isUnlocked(level.id);
    const isNext = level === next;
    const partsDone = progress.completedParts(level.id);
    const card = el(
      'button',
      {
        class: `level${done ? ' level--done' : ''}${isNext ? ' level--next' : ''}${unlocked ? '' : ' level--locked'}`,
        type: 'button',
        style: `--i:${i}`,
      },
      el('span', { class: 'level__emoji', 'aria-hidden': 'true' }, unlocked ? level.emoji : '🔒'),
      el('span', { class: 'level__num' }, `Tase ${level.id}`),
      el('span', { class: 'level__title' }, level.title),
      el('span', { class: 'level__sub' }, level.subtitle),
      el(
        'span',
        { class: 'level__foot' },
        done
          ? stars(progress.getStars(level.id))
          : isNext
            ? el('span', { class: 'go' }, partsDone > 0 ? `Jätka · ${partsDone}/3 osa →` : 'Alusta →')
            : el('span', {}, `3 osa · ${levelQuestions(level).length} ülesannet`),
      ),
    );
    card.addEventListener('click', () => {
      if (!unlocked && !confirm('Soovitame tasemed läbida järjest, sest iga tase kasutab eelmiste teadmisi. Kas avada see tase siiski?')) return;
      nav.showLevel(level);
    });
    return card;
  });

  const review = el(
    'button',
    { class: 'stat stat--button', type: 'button', disabled: reviewCount === 0, title: 'Korda ülesandeid, mis läksid valesti' },
    el('span', { class: 'stat__value' }, `🔁 ${reviewCount}`),
    el('span', { class: 'stat__label' }, 'kordamiseks'),
  );
  review.addEventListener('click', () => nav.startReview());

  const verbs = el(
    'button',
    { class: 'level level--extra', type: 'button', style: `--i:${levels.length}` },
    el('span', { class: 'level__emoji', 'aria-hidden': 'true' }, '🪜'),
    el('span', { class: 'level__num' }, 'Õppekeskkond'),
    el('span', { class: 'level__title' }, 'Go · Went · Gone'),
    el('span', { class: 'level__sub' }, 'Ebareeglipärased verbid: tabel, kaardid, valikud, kirjutamine ja kuulamine. Harjuta vabalt, ilma punktideta.'),
    el('span', { class: 'level__foot' }, el('span', { class: 'go' }, 'Harjuta →')),
  );
  verbs.addEventListener('click', () => nav.showVerbs());

  const reset = el('button', { class: 'link-button', type: 'button' }, 'Alusta algusest');
  reset.addEventListener('click', () => {
    if (confirm('Kas kustutada kogu edenemine (XP, tähed, kordamisnimekiri)?')) {
      progress.reset();
      nav.showHome();
    }
  });

  return el(
    'main',
    { class: 'screen home' },
    el(
      'header',
      { class: 'hero' },
      el('div', { class: 'hero__logo', 'aria-hidden': 'true' }, '👣'),
      el('h1', {}, 'Step by Step'),
      el('p', { class: 'hero__tagline' }, 'Inglise keel algajale – samm-sammult'),
      el('p', { class: 'hero__lead' }, `${levels.length} taset igapäevaelu inglise keelt, igaühes kolm osa: tutvu, harjuta, kasuta. Iga ülesande juures on `, el('span', { class: 'help-chip' }, '?'), ' nupp, mis selgitab lahendust eesti keeles. Kõiki ingliskeelseid sõnu ja lauseid saad kuulata 🔊.'),
      el(
        'div',
        { class: 'stats' },
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `⚡ ${progress.getXp()}`), el('span', { class: 'stat__label' }, 'XP')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `🔥 ${progress.getStreak()}`), el('span', { class: 'stat__label' }, 'päeva järjest')),
        el('div', { class: 'stat' }, el('span', { class: 'stat__value' }, `🏁 ${completed}/${levels.length}`), el('span', { class: 'stat__label' }, 'taset')),
        review,
      ),
    ),
    el('section', { class: 'levels', 'aria-label': 'Tasemed' }, cards),
    el(
      'section',
      { class: 'extra', 'aria-labelledby': 'extra-title' },
      el('h2', { class: 'extra__title', id: 'extra-title' }, 'Lisaõpe'),
      el('p', { class: 'extra__lead muted' }, 'Lisaharjutused, mida saab teha igal ajal ja mis edenemist ei mõjuta.'),
      el('div', { class: 'levels' }, verbs),
    ),
    el(
      'footer',
      { class: 'footer' },
      el('p', {}, 'Tasemed vastavad Euroopa keeleoskustasemetele A1–A2. Heli tuleb sinu brauseri kõnesünteesist.'),
      reset,
    ),
  );
};
