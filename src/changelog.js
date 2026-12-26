/* Parses CHANGELOG.md and CHANGELOG.de.md for display in the game.
   Anything players don't notice is dropped, and so are the links to pull requests. */
const FOR_DEVELOPMENT = /\(for development\)\.?$/;
const PULL_REQUESTS = /\s*\(\[#\d+\]\([^)]*\)(?:, \[#\d+\]\([^)]*\))*\)$/;

export function parseChangelog(markdown) {
  const versions = [];
  for (const line of markdown.split(/\r?\n/)) {
    const [, version, date] = line.match(/^## \[(.+?)\] - (\d{4}-\d\d-\d\d)$/) || [];
    if (version) versions.push({ version, date, groups: [] });
    else if (line.startsWith('### '))
      versions.at(-1).groups.push({ title: line.slice(4).trim(), entries: [] });
    else if (line.startsWith('- ')) {
      const entry = line.slice(2).trim().replace(PULL_REQUESTS, '');
      if (!FOR_DEVELOPMENT.test(entry)) versions.at(-1).groups.at(-1).entries.push(entry);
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
