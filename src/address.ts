/* The address of the game, and the way there from the old one (src/move), on which the save comes along.
   It is behind the #, which browsers do not send to any server. */
import { LANGUAGES, language, setLanguage } from './i18n.ts';
import type { Language } from './i18n.ts';

export const ADDRESS = 'https://cubicle-survivors.softcapgames.com/';
const WEBSITE = 'https://www.softcapgames.com/';
const PREFIX = 'cubicle-survivors-';
/* The career and what belongs to it */
const PROGRESS = ['career', 'best', 'leaderboard'];
/* Only taken over where nothing has been chosen yet */
const DEVICE = ['settings', 'sound', 'language'];

const toCode = (text: string) =>
  btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
const fromCode = (code: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)),
  );

/* The address with everything that is stored here */
export function addressWithSave() {
  const all: Record<string, string> = {};
  for (const k of [...PROGRESS, ...DEVICE]) {
    const value = localStorage.getItem(PREFIX + k);
    if (value !== null) all[k] = value;
  }
  return `${ADDRESS}#save=${toCode(JSON.stringify(all))}`;
}

/* Whether a stored text is an object, and one without markup, because the link can come from anyone.
   What the values mean is checked when the game loads them. */
const isObject = (text: string) => {
  try {
    const o: unknown = JSON.parse(text);
    return !!o && typeof o === 'object' && !/[<>]/.test(JSON.stringify(o));
  } catch (e) {
    return false;
  }
};

/* Puts what the address brings into the storage and cleans the address. Has to run before anything loads a save,
   see src/arrival.ts. If there already is another career, replace decides. */
export function takeFromAddress(replace: (question: string) => boolean) {
  const { hash, pathname, search } = location;
  if (!hash.startsWith('#save=')) return;
  history.replaceState(null, '', pathname + search);
  try {
    const all = (JSON.parse(fromCode(hash.slice('#save='.length))) || {}) as Record<
      string,
      unknown
    >;
    const brought = (k: string) => {
      const value = Object.hasOwn(all, k) ? all[k] : null;
      return typeof value === 'string' ? value : null;
    };
    const here = (k: string) => localStorage.getItem(PREFIX + k);

    const k = brought('language');
    if (here('language') === null && k && Object.hasOwn(LANGUAGES, k)) setLanguage(k as Language);
    const sound = brought('sound');
    if (here('sound') === null && /^[01]$/.test(sound ?? ''))
      localStorage.setItem(PREFIX + 'sound', sound!);
    const settings = brought('settings');
    if (here('settings') === null && settings && isObject(settings))
      localStorage.setItem(PREFIX + 'settings', settings);

    const career = brought('career');
    const other = here('career');
    if (other !== null && career !== null && career !== other && isObject(career)) {
      if (!replace(LANGUAGES[language].move.replace)) return;
      for (const k of PROGRESS) localStorage.removeItem(PREFIX + k);
    }
    for (const k of PROGRESS) {
      const value = brought(k);
      if (value && here(k) === null && isObject(value)) localStorage.setItem(PREFIX + k, value);
    }
  } catch (e) {
    /* Damaged link, or no storage: the game starts with what is here */
  }
}

/* Pages of the website. They exist in German and English and open in a tab of their own */
export const legalPage = (page: 'imprint' | 'privacy') =>
  `${WEBSITE}${language === 'de' ? 'de' : 'en'}/${page}/`;
