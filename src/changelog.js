/* Zerlegt CHANGELOG.md und CHANGELOG.de.md für die Anzeige im Spiel.
   Was Spieler nicht bemerken, fällt weg, ebenso die Verweise auf Pull Requests. */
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

/* Fett, Code und Links aus Markdown, alles andere bleibt reiner Text */
export const entryHtml = (entry) =>
  entry
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`(.+?)`/g, '$1')
    .replace(/&lt;https:\/\/(.+?)\/?&gt;/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
