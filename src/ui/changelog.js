/* "What's new?": the versions from CHANGELOG.md, in German from CHANGELOG.de.md. Other languages show the English ones. */
import { $ } from '../util.js';
import { language, formatDate } from '../i18n.js';
import { parseChangelog, entryHtml } from '../changelog.js';
import { show } from './screens.js';

/* Vite packs the text of both files into the build. Node cannot import Markdown,
   so the tests there leave this screen out. */
const FILES = import.meta.env
  ? import.meta.glob(['../../CHANGELOG.md', '../../CHANGELOG.de.md'], {
      query: '?raw',
      import: 'default',
      eager: true,
    })
  : {};
const SOURCES = { de: '../../CHANGELOG.de.md' },
  ENGLISH = '../../CHANGELOG.md';

function changelog() {
  $('versions').innerHTML = parseChangelog(FILES[SOURCES[language] || ENGLISH])
    .map(({ version, date, groups }) => {
      const list = groups
        .map(
          ({ title, entries }) =>
            `<h4>${title}</h4><ul>${entries.map((q) => `<li>${entryHtml(q)}</li>`).join('')}</ul>`,
        )
        .join('');
      /* without a time the browser would read the date as UTC, west of that it would be the day before */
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
