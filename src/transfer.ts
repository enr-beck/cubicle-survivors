/* The save in the browser storage as one text, to take it to another place: in the link from the old address
   (src/address.ts) and as a code for another device (src/ui/transfer.ts). There is no server in between. */
import { LANGUAGES, setLanguage } from './i18n.ts';
import type { Language } from './i18n.ts';

const PREFIX = 'cubicle-survivors-';
/* The career and what belongs to it */
const PROGRESS = ['career', 'best', 'leaderboard'];
/* Only taken over where nothing has been chosen yet */
const DEVICE = ['settings', 'sound', 'language'];
/* Names the format. A code that this version could not read needs another number */
const FORMAT = 'CUBICLE1-';

const here = (k: string) => localStorage.getItem(PREFIX + k);
const put = (k: string, value: string) => localStorage.setItem(PREFIX + k, value);

export const toText = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
export const fromText = (text: string) =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

/* Everything that is stored here */
export function packSave() {
  const all: Record<string, string> = {};
  for (const k of [...PROGRESS, ...DEVICE]) {
    const value = here(k);
    if (value !== null) all[k] = value;
  }
  return JSON.stringify(all);
}

/* Whether a stored text is an object, and one without markup, because the save can come from anyone.
   What the values mean is checked when the game loads them. */
const isObject = (text: string) => {
  try {
    const o: unknown = JSON.parse(text);
    return !!o && typeof o === 'object' && !/[<>]/.test(JSON.stringify(o));
  } catch (e) {
    return false;
  }
};

/* Puts a packed save into the storage. The game only knows it once it loads again. If there already is another
   career, replace decides. Returns whether there was something to take and it was taken. */
export function takeSave(packed: string, replace: () => boolean) {
  const all = (JSON.parse(packed) || {}) as Record<string, unknown>;
  const brought = (k: string) => {
    const value = Object.hasOwn(all, k) ? all[k] : null;
    return typeof value === 'string' ? value : null;
  };

  const language = brought('language');
  if (here('language') === null && language && Object.hasOwn(LANGUAGES, language))
    setLanguage(language as Language);
  const sound = brought('sound');
  if (here('sound') === null && /^[01]$/.test(sound ?? '')) put('sound', sound!);
  const settings = brought('settings');
  if (here('settings') === null && settings && isObject(settings)) put('settings', settings);

  const career = brought('career');
  const other = here('career');
  if (other !== null && career !== null && career !== other && isObject(career)) {
    if (!replace()) return false;
    for (const k of PROGRESS) localStorage.removeItem(PREFIX + k);
  }
  let taken = false;
  for (const k of PROGRESS) {
    const value = brought(k);
    if (!value || !isObject(value)) continue;
    if (here(k) === null) put(k, value);
    taken = true;
  }
  return taken;
}

/* The same as a code for other devices, short enough to send it */
const through = async (bytes: BlobPart, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export const writeCode = async () =>
  FORMAT + toText(await through(packSave(), new CompressionStream('deflate')));

/* The packed save, or null if it is no code or not all of it. The compressed data ends with a checksum. */
export async function readCode(text: string) {
  /* Mail and messengers may break the line */
  const code = text.replace(/[\s\u200b\ufeff]/g, '');
  if (!code.startsWith(FORMAT)) return null;
  try {
    const bytes = await through(
      fromText(code.slice(FORMAT.length)),
      new DecompressionStream('deflate'),
    );
    return new TextDecoder().decode(bytes);
  } catch (e) {
    return null;
  }
}
