/* Language: selected game texts and formatting of numbers, money and dates. */
import de from './lang/de.ts';
import en from './lang/en.ts';
import es from './lang/es.ts';
import fr from './lang/fr.ts';
import type { Texts } from './lang/de.ts';

export type Language = 'de' | 'en' | 'es' | 'fr';

/* A new language only needs its file and its place here. The switches show them in this order */
export const LANGUAGES: Record<Language, Texts> = { de, en, es, fr };
const KEY = 'cubicle-survivors-language';

/* First of the preferred languages with a translation. Regions such as de-AT don't matter */
export function preferredLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const k = tag.toLowerCase().split('-')[0];
    if (Object.hasOwn(LANGUAGES, k)) return k;
  }
  return 'en';
}
/* Until a language is chosen in the game, the browser decides */
function initialLanguage(): Language {
  try {
    const k = localStorage.getItem(KEY);
    if (Object.hasOwn(LANGUAGES, k)) return k;
  } catch (e) {}
  return preferredLanguage(navigator.languages);
}
export let language = initialLanguage();
/* Always read texts from here only when displaying them, never store them in data or saves */
export let texts = LANGUAGES[language];

export function setLanguage(k: Language) {
  language = k;
  texts = LANGUAGES[k];
  try {
    localStorage.setItem(KEY, k);
  } catch (e) {}
}

export const formatNumber = (n: number) => n.toLocaleString(texts.locale);
/* Short form for large damage: thousands from 10,000 on, millions with one decimal place from 1,000,000 on */
export function shortNumber(n: number) {
  if (n <= 9999) return String(Math.round(n));
  const thousands = Math.round(n / 1000);
  if (thousands < 1000) return texts.thousands(thousands);
  return texts.millions(
    (n / 1e6).toLocaleString(texts.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  );
}
export const euro = (n: number) => texts.money(formatNumber(n));
export const formatDate = (t: Date) => t.toLocaleDateString(texts.locale, texts.date);
