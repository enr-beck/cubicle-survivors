/* Sprachschalter und feste Beschriftungen aus index.html. */
import { $ } from '../util.js';
import { language, setLanguage, texts } from '../i18n.js';
import { game } from '../state.js';
import { slots } from './equipment.js';
import { labels } from './screens.js';
import { showBest } from './result.js';

export function applyLanguage() {
  document.documentElement.lang = language;
  for (const b of document.querySelectorAll('[data-text]'))
    b.textContent = texts.ui[b.dataset.text];
  for (const b of document.querySelectorAll('[data-label]'))
    b.setAttribute('aria-label', texts.ui[b.dataset.label]);
  for (const b of document.querySelectorAll('[data-language]'))
    b.setAttribute('aria-pressed', b.dataset.language === language);
  labels();
  /* laufende Runde, wenn in der Pause umgeschaltet wird */
  if (game.p) slots();
  showBest();
}
$('language').onclick = $('settingsLanguage').onclick = (e) => {
  const b = e.target.closest('[data-language]');
  if (!b) return;
  setLanguage(b.dataset.language);
  applyLanguage();
};
