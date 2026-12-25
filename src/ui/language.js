/* Sprachschalter und feste Beschriftungen aus index.html. */
import { $ } from '../util.js';
import { language, setLanguage, texts } from '../i18n.js';
import { labels } from './screens.js';
import { showBest } from './result.js';

export function applyLanguage() {
  document.documentElement.lang = language;
  for (const b of document.querySelectorAll('[data-text]'))
    b.textContent = texts.ui[b.dataset.text];
  for (const b of document.querySelectorAll('[data-label]'))
    b.setAttribute('aria-label', texts.ui[b.dataset.label]);
  for (const b of $('language').children)
    b.setAttribute('aria-pressed', b.dataset.language === language);
  labels();
  showBest();
}
$('language').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  setLanguage(b.dataset.language);
  applyLanguage();
};
