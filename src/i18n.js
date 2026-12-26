/* Language: selected game texts and formatting of numbers, money and dates. */
import de from './lang/de.js';
import en from './lang/en.js';

export const LANGUAGES = { de, en };
const KEY = 'cubicle-survivors-language';

function storedLanguage() {
  try {
    const k = localStorage.getItem(KEY);
    if (Object.hasOwn(LANGUAGES, k)) return k;
  } catch (e) {}
  return 'de';
}
export let language = storedLanguage();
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
