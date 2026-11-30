import { irregularVerbs } from '../../data/irregularVerbs';
import type { IrregularVerb, VerbDrillMode, VerbPattern } from '../../models/verb';
import { speak } from '../../services/speech';
import {
  filterVerbs,
  formsSpoken,
  formsText,
  patternInfo,
  patternOrder,
  primaryForm,
  verbPattern,
  type VerbFilter,
  type VerbSet,
} from '../../services/verbPractice';
import { speakButton } from '../audio';
import { el } from '../dom';
import type { Navigator } from '../navigator';

/** Lisaõppe harjutusviisid avalehel. */
const modes: { id: VerbDrillMode | 'table'; emoji: string; title: string; sub: string }[] = [
  { id: 'table', emoji: '📋', title: 'Tabel ja mustrid', sub: 'Kõik verbid koos häälduse ja tähendusega, rühmitatud nelja mustri järgi.' },
  { id: 'cards', emoji: '🃏', title: 'Kaardid', sub: 'Näed verbi, meenutad vormid ja pöörad kaardi ümber.' },
  { id: 'choose', emoji: '✅', title: 'Vali õige vorm', sub: 'Neli varianti, õige on üks. Hea algus, kui vormid on veel võõrad.' },
  { id: 'write', emoji: '✍️', title: 'Kirjuta ise', sub: 'Kirjutad II ja III vormi ise. Kõige parem kinnistamiseks.' },
  { id: 'listen', emoji: '🎧', title: 'Kuula ja tunne ära', sub: 'Kuuled üht vormi ja leiad, mis verbiga on tegu.' },
];

export const modeTitle = (mode: VerbDrillMode): string => modes.find((m) => m.id === mode)?.title ?? '';

/** Ülariba tagasinupu ja pealkirjaga. */
export const verbTopbar = (title: string, onBack: () => void): HTMLElement => {
  const back = el('button', { class: 'icon-button', type: 'button', 'aria-label': 'Tagasi' }, '←');
  back.addEventListener('click', onBack);
  return el('div', { class: 'topbar' }, back, el('span', { class: 'topbar__title' }, title));
};

const segmented = <T extends string>(label: string, options: [T, string][], current: T, onPick: (value: T) => void): HTMLElement =>
  el(
    'div',
    { class: 'verb-filter' },
    el('span', { class: 'label' }, label),
    el(
      'div',
      { class: 'segmented', role: 'group', 'aria-label': label },
      options.map(([value, text]) => {
        const button = el('button', { class: 'segmented__btn', type: 'button', 'aria-pressed': String(value === current) }, text);
        button.addEventListener('click', () => onPick(value));
        return button;
      }),
    ),
  );

/** Lisaõppe avaleht: trepp, verbide valik ja harjutusviisid. */
export const renderVerbHub = (filter: VerbFilter, nav: Navigator): HTMLElement => {
  const pool = filterVerbs(irregularVerbs, filter);
  let demo: IrregularVerb = irregularVerbs.find((v) => v.base === 'go') ?? irregularVerbs[0];

  const stairs = el('div', { class: 'stairs', role: 'group', 'aria-label': 'Verbi kolm vormi' });
  const meaning = el('span', { class: 'stairs__meaning' });
  const drawStairs = () => {
    const steps: [string, string, string][] = [
      ['I vorm', demo.base, `praegu · to ${demo.base}`],
      ['II vorm', demo.past, 'minevik · yesterday I …'],
      ['III vorm', demo.participle, 'have / has + …'],
    ];
    stairs.replaceChildren(
      ...steps.map(([label, word, sub]) => {
        const step = el(
          'button',
          { class: 'stairs__step', type: 'button', 'aria-label': `${label}: ${word}. Kuula` },
          el('span', { class: 'stairs__label' }, label),
          el('span', { class: 'stairs__word' }, word),
          el('span', { class: 'stairs__sub' }, sub),
        );
        step.addEventListener('click', () => speak(primaryForm(word)));
        return step;
      }),
    );
    meaning.textContent = `${demo.et} · vajuta astmele, et kuulata`;
  };
  drawStairs();

  const another = el('button', { class: 'link-button stairs__next', type: 'button' }, 'Teine verb →');
  another.addEventListener('click', () => {
    const choices = (pool.length > 1 ? pool : irregularVerbs).filter((v) => v !== demo);
    demo = choices[Math.floor(Math.random() * choices.length)];
    drawStairs();
  });

  const setFilter = segmented<VerbSet>(
    'Verbid',
    [
      ['core', 'Põhilised 30'],
      ['all', `Kõik ${irregularVerbs.length}`],
    ],
    filter.set,
    (value) => {
      filter.set = value;
      nav.showVerbs();
    },
  );
  const patternFilter = segmented<VerbPattern | 'all'>(
    'Muster',
    [['all', 'Kõik'], ...patternOrder.map((p): [VerbPattern, string] => [p, patternInfo[p].label])],
    filter.pattern,
    (value) => {
      filter.pattern = value;
      nav.showVerbs();
    },
  );

  const cards = modes.map((mode, i) => {
    const card = el(
      'button',
      { class: 'level', type: 'button', style: `--i:${i}` },
      el('span', { class: 'level__emoji', 'aria-hidden': 'true' }, mode.emoji),
      el('span', { class: 'level__num' }, mode.id === 'table' ? 'Õpi' : 'Harjuta'),
      el('span', { class: 'level__title' }, mode.title),
      el('span', { class: 'level__sub' }, mode.sub),
    );
    card.addEventListener('click', () => (mode.id === 'table' ? nav.showVerbTable() : nav.startVerbDrill(mode.id)));
    return card;
  });

  return el(
    'main',
    { class: 'screen verbs' },
    verbTopbar('Lisaõpe', () => nav.showHome()),
    el(
      'header',
      { class: 'hero verbs__hero' },
      el('h1', {}, 'Go · Went · Gone'),
      el('p', { class: 'hero__tagline' }, 'Ebareeglipärased tegusõnad'),
      el('p', { class: 'hero__lead' }, 'Igal verbil on kolm vormi. Harjuta neid nii, nagu just praegu meeldib, ja nii kaua, kui tahad.'),
    ),
    stairs,
    el('div', { class: 'stairs__bar' }, meaning, another),
    el('div', { class: 'verb-filters' }, setFilter, patternFilter),
    el('section', { class: 'levels', 'aria-label': 'Harjutusviisid' }, cards),
    el(
      'footer',
      { class: 'footer' },
      el('p', {}, `Valikus ${pool.length} verbi. Vaba harjutamine: punkte ega edenemist siin ei loeta.`),
    ),
  );
};

/** Kõigi verbide tabel koos mustrite selgitusega ja otsinguga. */
export const renderVerbTable = (filter: VerbFilter, nav: Navigator): HTMLElement => {
  const pool = filterVerbs(irregularVerbs, filter);
  const list = el('div', { class: 'verb-list' });
  const search = el('input', {
    class: 'text-input verb-search',
    type: 'search',
    placeholder: 'Otsi verbi (inglise või eesti keeles)',
    'aria-label': 'Otsi verbi',
    autocomplete: 'off',
    spellcheck: 'false',
  });

  const draw = () => {
    const query = search.value.trim().toLowerCase();
    const found = pool.filter((v) => !query || `${formsText(v)} ${v.et}`.toLowerCase().includes(query));
    list.replaceChildren(
      ...(found.length === 0
        ? [el('p', { class: 'muted verb-list__empty' }, 'Ühtegi verbi ei leitud.')]
        : found.map((v) =>
            el(
              'div',
              { class: 'verb-row' },
              speakButton(formsSpoken(v)),
              el(
                'div',
                { class: 'verb-row__text' },
                el('span', { class: 'verb-row__forms' }, formsText(v)),
                el('span', { class: 'verb-row__et' }, v.note ? `${v.et} · ${v.note}` : v.et),
              ),
              el('span', { class: 'verb-row__tag' }, patternInfo[verbPattern(v)].label),
            ),
          )),
    );
  };
  search.addEventListener('input', draw);
  draw();

  return el(
    'main',
    { class: 'screen verbs lesson' },
    verbTopbar('Tabel ja mustrid', () => nav.showVerbs()),
    el(
      'section',
      { class: 'card' },
      el('p', { class: 'eyebrow' }, 'Lisaõpe'),
      el('h2', {}, 'Neli mustrit'),
      el('p', { class: 'muted' }, 'Ebareeglipärastel verbidel pole -ed lõppu, aga paljud käituvad sarnaselt. Õpi neid rühmade kaupa.'),
      el(
        'div',
        { class: 'verb-patterns' },
        patternOrder.map((p) =>
          el(
            'div',
            { class: 'verb-pattern' },
            el('strong', {}, patternInfo[p].label),
            el('span', {}, patternInfo[p].title),
            el('span', { class: 'en' }, patternInfo[p].example),
          ),
        ),
      ),
      search,
      list,
    ),
  );
};
