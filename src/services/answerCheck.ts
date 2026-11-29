/**
 * Kirjutatud vastuste kontroll.
 *
 * Õppija ei tohiks kaotada punkte väikeste vormistusasjade pärast:
 * suured/väikesed tähed, lõpupunkt, topelttühikud, ’ vs ' ega "I'm" vs "I am".
 * Grammatika peab aga olema õige: "work" ja "works" on erinevad vastused.
 */

/** Lühivormid, mida loeme täisvormiga võrdseks. (Mitte omastav 's, nt "Mari's"!) */
const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "that's": 'that is',
  "what's": 'what is',
  "there's": 'there is',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "i'd": 'i would',
  "you'd": 'you would',
  "we'd": 'we would',
};

/** Viib vastuse võrreldavale kujule. */
export const normalize = (text: string): string => {
  const words = text
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[.,!?;:"“”()]/g, ' ')
    .replace(/\bcan not\b/g, 'cannot')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => CONTRACTIONS[word] ?? word);
  return words.join(' ').replace(/\bcan not\b/g, 'cannot');
};

/** Kas kasutaja vastus vastab mõnele õigele vastusele? */
export const isAccepted = (input: string, accepted: string[]): boolean => {
  const value = normalize(input);
  return value.length > 0 && accepted.some((answer) => normalize(answer) === value);
};

/** Levenshteini kaugus: mitu tähte tuleb muuta, lisada või kustutada. */
export const editDistance = (a: string, b: string): number => {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = temp;
    }
  }
  return prev[b.length];
};

/**
 * "Peaaegu õige": vastus erineb mõnest õigest vastusest ainult 1–2 tähe võrra.
 * Sellisel juhul anname õppijale võimaluse oma vastust kontrollida ja uuesti proovida.
 */
export const isNearMiss = (input: string, accepted: string[]): boolean => {
  const value = normalize(input);
  if (!value) return false;
  return accepted.some((answer) => {
    const target = normalize(answer);
    const distance = editDistance(value, target);
    return distance > 0 && distance <= (target.length >= 8 ? 2 : 1);
  });
};

/** Lause sõnad ilma kirjavahemärkideta (sõnaklotside jaoks). */
export const tokenize = (sentence: string): string[] =>
  sentence
    .split(/\s+/)
    .map((word) => word.replace(/[.,!?;:]+$/g, ''))
    .filter(Boolean);
