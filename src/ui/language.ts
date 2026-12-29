/* Language switch and fixed labels from index.html. */
import { $ } from '../util.ts';
import type { Language } from '../i18n.ts';
import type { Texts } from '../lang/de.ts';
import { LANGUAGES, language, setLanguage, texts } from '../i18n.ts';
import { game } from '../state.ts';
import { slots } from './equipment.ts';
import { labels } from './screens.ts';
import { showBest } from './result.ts';

/* A list with full names on the title, short buttons side by side in the settings */
const buttons = (label: (k: Language, name: string) => string) =>
  (Object.entries(LANGUAGES) as [Language, Texts][])
    .map(
      ([k, { name }]) =>
        `<button data-language="${k}" lang="${k}" aria-label="${name}">${label(k, name)}</button>`,
    )
    .join('');
const list = $<HTMLDetailsElement>('language'),
  current = list.querySelector('summary')!,
  segments = $('settingsLanguage').querySelector<HTMLElement>('.segments')!;
list.querySelector('div')!.innerHTML = buttons((k, name) => name);
segments.innerHTML = buttons((k) => k.toUpperCase());

type Label = keyof typeof texts.ui;

export function applyLanguage() {
  document.documentElement.lang = language;
  for (const b of document.querySelectorAll<HTMLElement>('[data-text]'))
    b.textContent = texts.ui[b.dataset.text as Label] as string;
  for (const b of document.querySelectorAll<HTMLElement>('[data-label]'))
    b.setAttribute('aria-label', texts.ui[b.dataset.label as Label] as string);
  for (const b of document.querySelectorAll<HTMLElement>('[data-language]'))
    b.setAttribute('aria-pressed', String(b.dataset.language === language));
  current.textContent = language.toUpperCase();
  current.setAttribute('aria-label', texts.ui.languageLabel + ': ' + texts.name);
  labels();
  /* current run, when switching in the pause menu */
  if (game.p) slots();
  showBest();
}
list.onclick = segments.onclick = (e: MouseEvent) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-language]');
  if (!b) return;
  setLanguage(b.dataset.language as Language);
  applyLanguage();
  if (list.open) {
    list.open = false;
    current.focus({ preventScroll: true });
  }
};
/* The list closes like a menu */
addEventListener('pointerdown', (e) => {
  if (!list.contains(e.target as Node)) list.open = false;
});
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') list.open = false;
});
