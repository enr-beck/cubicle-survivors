/* The address of the game, and the way there from the old one (src/move), on which the save comes along.
   It is behind the #, which browsers do not send to any server. */
import { LANGUAGES, language } from './i18n.ts';
import { fromText, packSave, takeSave, toText } from './transfer.ts';

export const ADDRESS = 'https://cubicle-survivors.softcapgames.com/';
const WEBSITE = 'https://www.softcapgames.com/';
const SAVE = '#save=';

/* The address with everything that is stored here */
export const addressWithSave = () => ADDRESS + SAVE + toText(new TextEncoder().encode(packSave()));

/* Takes over what the address brings and cleans the address. Has to run before anything loads a save,
   see src/arrival.ts. If there already is another career, replace decides. */
export function takeFromAddress(replace: (question: string) => boolean) {
  const { hash, pathname, search } = location;
  if (!hash.startsWith(SAVE)) return;
  history.replaceState(null, '', pathname + search);
  try {
    takeSave(new TextDecoder().decode(fromText(hash.slice(SAVE.length))), () =>
      replace(LANGUAGES[language].move.replace),
    );
  } catch (e) {
    /* Damaged link, or no storage: the game starts with what is here */
  }
}

/* Pages of the website. They exist in German and English and open in a tab of their own */
export const legalPage = (page: 'imprint' | 'privacy') =>
  `${WEBSITE}${language === 'de' ? 'de' : 'en'}/${page}/`;
