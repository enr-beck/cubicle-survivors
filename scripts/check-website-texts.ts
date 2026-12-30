/* Reminds of the texts for softcapgames.com when a pull request adds something players notice. Whether the texts are
   right is up to a person, this only makes sure that someone has thought of it.
   Compares the merge commit of the pull request with the target branch, its description is in PR_DESCRIPTION. */
import { execFileSync } from 'node:child_process';
import { parseChangelog } from '../src/changelog.ts';

const CHANGELOG = 'CHANGELOG.md';
export const TEXTS = 'scripts/website-texts.ts';
const NOT_AFFECTED = 'Website texts: not affected, because';

/* What is listed under "Added" per version, without the entries for development */
const added = (changelog: string) =>
  new Map(
    parseChangelog(changelog).map(({ version, groups }) => [
      version,
      groups.filter(({ kind }) => kind === 'added').flatMap(({ entries }) => entries),
    ]),
  );

/* Only versions with more entries than before count, so that old ones can be reworded */
export function newEntries(before: string, after: string) {
  const old = added(before);
  return [...added(after)].flatMap(([version, entries]) => {
    const known = [...(old.get(version) ?? [])];
    if (entries.length <= known.length) return [];
    return entries
      .filter((entry) => {
        const i = known.indexOf(entry);
        if (i >= 0) known.splice(i, 1);
        return i < 0;
      })
      .map((entry) => `${version}: ${entry}`);
  });
}

/* The reason has to be at least two words. Comments and the placeholder in <> do not count. */
export const hasReason = (description: string) =>
  description
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .split(/\r?\n/)
    .filter((line) => line.startsWith(NOT_AFFECTED))
    .some((line) => {
      const reason = line.slice(NOT_AFFECTED.length).replace(/<[^>]*>/g, '');
      return (reason.match(/\p{L}{2,}/gu) ?? []).length >= 2;
    });

/* What is missing, or null if everything is fine */
export function reminder(
  before: string,
  after: string,
  changedFiles: string[],
  description: string,
) {
  const entries = newEntries(before, after);
  if (!entries.length || changedFiles.includes(TEXTS) || hasReason(description)) return null;
  return [
    `New under "Added" in ${CHANGELOG}:`,
    ...entries.map((entry) => `- ${entry}`),
    '',
    `Please read ${TEXTS}. If the texts are now wrong or lack something players should know`,
    'before they start, change them in this pull request. If they still fit, put this line into the',
    'description of the pull request, with a real reason:',
    '',
    `${NOT_AFFECTED} <reason>`,
  ].join('\n');
}

if (import.meta.main) {
  const git = (...args: string[]) =>
    execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const message = reminder(
    git('show', `HEAD^1:${CHANGELOG}`),
    git('show', `HEAD:${CHANGELOG}`),
    git('diff', '--name-only', '--no-renames', 'HEAD^1', 'HEAD').split('\n'),
    process.env.PR_DESCRIPTION ?? '',
  );
  if (message) {
    console.error(message);
    process.exitCode = 1;
  } else console.log('Nothing to do for the website texts');
}
