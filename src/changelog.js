/* Parses CHANGELOG.md and CHANGELOG.de.md for "What's new?" in the game.
   Anything players don't notice is dropped, and so are the links to pull requests. */
import { language } from './i18n.js';
import { changeSetting, settings } from './settings.ts';

const HEADING = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC - (\S.*)$/;
/* Below a heading in CHANGELOG.md: what the pictures next to the title show, see PICTURES in src/ui/changelog.js */
const PICTURES = /^<!-- pictures: (.+) -->$/;
const FOR_DEVELOPMENT = /\(for development\)\.?$/;
const PULL_REQUESTS = /\s*\(\[#\d+\]\([^)]*\)(?:, \[#\d+\]\([^)]*\))*\)$/;
/* Groups in both languages. Their colour and icon depend on the kind. */
export const KINDS = {
  Added: 'added',
  Changed: 'changed',
  Fixed: 'fixed',
  Removed: 'removed',
  Neu: 'added',
  Geändert: 'changed',
  Behoben: 'fixed',
  Entfernt: 'removed',
};

export function parseChangelog(markdown) {
  const versions = [];
  for (const line of markdown.split(/\r?\n/)) {
    const [, version, date, time, title] = line.match(HEADING) || [],
      current = versions.at(-1);
    if (version)
      versions.push({ version, time: `${date}T${time}Z`, title, pictures: [], groups: [] });
    else if (!current) continue;
    else if (PICTURES.test(line))
      current.pictures = line
        .match(PICTURES)[1]
        .split(',')
        .map((q) => q.trim().split(' '));
    else if (line.startsWith('### ')) {
      const name = line.slice(4).trim();
      current.groups.push({ kind: KINDS[name], title: name, entries: [] });
    } else if (line.startsWith('- ')) {
      const entry = line.slice(2).trim().replace(PULL_REQUESTS, '');
      if (!FOR_DEVELOPMENT.test(entry)) current.groups.at(-1).entries.push(entry);
    }
  }
  for (const v of versions) v.groups = v.groups.filter((g) => g.entries.length);
  return versions.filter((v) => v.groups.length);
}

/* Bold, code and links from Markdown, everything else stays plain text */
export const entryHtml = (entry) =>
  entry
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`(.+?)`/g, '$1')
    .replace(/&lt;https:\/\/(.+?)\/?&gt;/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

/* Vite packs the text of both files into the build. Node cannot import Markdown,
   so there are no versions in the tests there. */
const FILES = import.meta.env
  ? import.meta.glob(['../CHANGELOG.md', '../CHANGELOG.de.md'], {
      query: '?raw',
      import: 'default',
      eager: true,
    })
  : {};
const ENGLISH = '../CHANGELOG.md',
  SOURCES = { de: '../CHANGELOG.de.md' };
const parsed = {};
const parse = (file) => (parsed[file] ??= parseChangelog(FILES[file] || ''));

/* In German from CHANGELOG.de.md, all other languages show the English ones. Newest first. */
export const versions = () => parse(SOURCES[language] || ENGLISH);
/* The pictures are only in the English file */
export const picturesOf = (version) =>
  parse(ENGLISH).find((v) => v.version === version)?.pictures || [];

/* Is version a newer than version b? */
export function newer(a, b) {
  const x = a.split('.'),
    y = b.split('.'),
    i = x.findIndex((n, j) => n !== y[j]);
  return i >= 0 && +x[i] > +y[i];
}
/* Versions since the last look at "What's new?" */
export const unread = () => versions().filter((v) => newer(v.version, settings.seenVersion));
export function markRead() {
  const [latest] = versions();
  if (latest && latest.version !== settings.seenVersion)
    changeSetting('seenVersion', latest.version);
}
/* On the first visit everything is new, so nothing is worth pointing out */
if (!settings.seenVersion) markRead();
