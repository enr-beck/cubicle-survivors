/* Language: selected game texts and formatting of numbers, money and dates. */
import de from './lang/de.js';
import en from './lang/en.js';
import es from './lang/es.js';
import fr from './lang/fr.js';

/* A new language only needs its file and its place here. The switches show them in this order */
export const LANGUAGES = { de, en, es, fr };
const KEY = 'cubicle-survivors-language';

/* First of the preferred languages with a translation. Regions such as de-AT don't matter */
export function preferredLanguage(preferred) {
  for (const tag of preferred) {
    const k = tag.toLowerCase().split('-')[0];
    if (Object.hasOwn(LANGUAGES, k)) return k;
  }
  return 'en';
}
/* Until a language is chosen in the game, the browser decides */
function initialLanguage() {
  try {
    const k = localStorage.getItem(KEY);
    if (Object.hasOwn(LANGUAGES, k)) return k;
  } catch (e) {}
  return preferredLanguage(navigator.languages);
}
export let language = initialLanguage();
/* Always read texts from here only when displaying them, never store them in data or saves */
export let texts = LANGUAGES[language];

export function setLanguage(k) {
  language = k;
  texts = LANGUAGES[k];
  try {
    localStorage.setItem(KEY, k);
  } catch (e) {}
}

export const formatNumber = (n) => n.toLocaleString(texts.locale);
export const euro = (n) => texts.money(formatNumber(n));
export const formatDate = (t) => t.toLocaleDateString(texts.locale, texts.date);
