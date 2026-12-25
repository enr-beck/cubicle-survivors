/* „Was ist neu?“: die Versionen aus CHANGELOG.md, auf Deutsch aus CHANGELOG.de.md. */
import { $ } from '../util.js';
import { language, formatDate } from '../i18n.js';
import { parseChangelog, entryHtml } from '../changelog.js';
import { show } from './screens.js';

/* Vite packt den Text beider Dateien in den Build. Node kann kein Markdown importieren,
   die Tests dort lassen den Bildschirm deshalb aus. */
const FILES = import.meta.env
  ? import.meta.glob(['../../CHANGELOG.md', '../../CHANGELOG.de.md'], {
      query: '?raw',
      import: 'default',
      eager: true,
    })
  : {};
const SOURCES = { de: '../../CHANGELOG.de.md', en: '../../CHANGELOG.md' };

function changelog() {
  $('versions').innerHTML = parseChangelog(FILES[SOURCES[language]])
    .map(({ version, date, groups }) => {
      const list = groups
        .map(
          ({ title, entries }) =>
            `<h4>${title}</h4><ul>${entries.map((q) => `<li>${entryHtml(q)}</li>`).join('')}</ul>`,
        )
        .join('');
      /* ohne Uhrzeit läse der Browser das Datum als UTC, westlich davon wäre es der Vortag */
      const day = formatDate(new Date(date + 'T00:00'));
      return `<section><h3>${version} <time datetime="${date}">${day}</time></h3>${list}</section>`;
    })
    .join('');
}

$('news').onclick = () => {
  changelog();
  show('changelog');
  $('changelog').scrollTop = 0;
};
$('newsBack').onclick = () => {
  show('title');
  $('news').focus({ preventScroll: true });
};
