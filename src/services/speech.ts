/**
 * Ingliskeelne kõne brauseri sisseehitatud kõnesünteesiga (Web Speech API).
 * Väliseid teenuseid ega internetti pole vaja: hääl tuleb operatsioonisüsteemist.
 */

let cachedVoice: SpeechSynthesisVoice | null | undefined;

export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** Valib parima ingliskeelse hääle: eelistab Briti või USA "loomulikke" hääli. */
const pickVoice = (): SpeechSynthesisVoice | null => {
  if (cachedVoice !== undefined) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null; // hääled pole veel laaditud – proovime järgmine kord uuesti
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|premium|enhanced/i.test(v.name) ? 4 : 0) +
    (/google|microsoft|samantha|daniel|serena/i.test(v.name) ? 2 : 0) +
    (v.lang === 'en-GB' || v.lang === 'en-US' ? 1 : 0) +
    (v.localService ? 0.5 : 0);
  cachedVoice = english.sort((a, b) => score(b) - score(a))[0] ?? null;
  return cachedVoice;
};

if (isSpeechSupported()) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = undefined;
  });
}

/** Loeb teksti ette. `slow` = aeglasem tempo õppimiseks. */
export const speak = (text: string, slow = false): void => {
  if (!isSpeechSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? 'en-GB';
  utterance.rate = slow ? 0.6 : 0.92;
  synth.speak(utterance);
};
