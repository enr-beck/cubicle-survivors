/* Language switch and fixed labels from index.html. */
import { $ } from '../util.js';
import { LANGUAGES, language, setLanguage, texts } from '../i18n.js';
import { game } from '../state.js';
import { slots } from './equipment.js';
import { labels } from './screens.js';
import { showBest } from './result.js';

/* A list with full names on the title, short buttons side by side in the settings */
const buttons = (label) =>
  Object.entries(LANGUAGES)
    .map(
      ([k, { name }]) =>
        `<button data-language="${k}" lang="${k}" aria-label="${name}">${label(k, name)}</button>`,
    )
    .join('');
const list = $('language'),
  current = list.querySelector('summary'),
  segments = $('settingsLanguage').querySelector('.segments');
list.querySelector('div').innerHTML = buttons((k, name) => name);
segments.innerHTML = buttons((k) => k.toUpperCase());

export function applyLanguage() {
  document.documentElement.lang = language;
  for (const b of document.querySelectorAll('[data-text]'))
    b.textContent = texts.ui[b.dataset.text];
  for (const b of document.querySelectorAll('[data-label]'))
    b.setAttribute('aria-label', texts.ui[b.dataset.label]);
  for (const b of document.querySelectorAll('[data-language]'))
    b.setAttribute('aria-pressed', b.dataset.language === language);
  current.textContent = language.toUpperCase();
  current.setAttribute('aria-label', texts.ui.languageLabel + ': ' + texts.name);
  labels();
  /* current run, when switching in the pause menu */
  if (game.p) slots();
  showBest();
}
list.onclick = segments.onclick = (e) => {
  const b = e.target.closest('[data-language]');
  if (!b) return;
  setLanguage(b.dataset.language);
  applyLanguage();
  if (list.open) {
    list.open = false;
    current.focus({ preventScroll: true });
  }
};
/* The list closes like a menu */
addEventListener('pointerdown', (e) => {
  if (!list.contains(e.target)) list.open = false;
});
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') list.open = false;
});
