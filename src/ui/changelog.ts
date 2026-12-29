/* "What's new?": the versions from the changelog, page by page and grouped by day. */
import { $, ceil, clamp } from '../util.ts';
import { language, formatDate, texts } from '../i18n.ts';
import type { CharacterId, FoeId, PlaceId } from '../types.ts';
import type { Kind, Version } from '../changelog.ts';
import { entryHtml, markRead, picturesOf, unread, versions } from '../changelog.ts';
import { bossPortrait, icon, portrait } from '../graphics/sprites.ts';
import { placeScene } from '../graphics/title.ts';
import { show } from './screens.ts';

const PER_PAGE = 10;
/* What a picture next to a title can show, by the first word in CHANGELOG.md. tests/check.ts makes sure that the names
   after it exist. */
const PICTURES: Record<string, (k: string) => string> = {
  character: (k) => portrait(k as CharacterId),
  boss: (k) => bossPortrait(k as FoeId),
  place: (k) => placeScene(k as PlaceId),
  icon: (k) => icon(k),
};
const ICONS: Record<Kind, string> = {
  added: '<path d="M8 2v12M2 8h12"/>',
  changed: '<path d="M2 6h11M9.5 2.5 13 6M14 10H3M6.5 13.5 3 10"/>',
  fixed: '<path d="M2 8.5l4 4L14 3.5"/>',
  removed: '<path d="M2 8h12"/>',
};
const kindIcon = (kind: Kind) =>
  `<i class="${kind}"><svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[kind]}</svg></i>`;

let page = 0,
  /* Versions that were unread when the screen opened. They stay highlighted until it closes. */
  fresh = new Set<string>();

function dayName(date: Date) {
  const day = new Date();
  if (date.toDateString() === day.toDateString()) return texts.changelog.today;
  day.setDate(day.getDate() - 1);
  return date.toDateString() === day.toDateString() ? texts.changelog.yesterday : formatDate(date);
}
const timeOf = (date: Date) =>
  date.toLocaleTimeString(texts.locale, { hour: '2-digit', minute: '2-digit' });

function versionHtml({ version, time, title, groups }: Version, open: boolean) {
  const list = groups
      .map(
        ({ kind, title: name, entries }) =>
          `<h4 class="${kind}">${kindIcon(kind)}${name}</h4><ul>${entries.map((q) => `<li>${entryHtml(q)}</li>`).join('')}</ul>`,
      )
      .join(''),
    pictures = picturesOf(version)
      .map(([kind, k]) => `<img src="${PICTURES[kind!]!(k!)}" alt="">`)
      .join(''),
    isNew = fresh.has(version);
  return `<details class="${isNew ? 'unread' : ''}" ${open ? 'open' : ''}><summary><div><h3 lang="${language === 'de' ? 'de' : 'en'}">${entryHtml(title)}</h3><p>${isNew ? `<b>${texts.changelog.unread}</b>` : ''}<time datetime="${time}">${timeOf(new Date(time))}</time><span>${version}</span>${groups.map((g) => kindIcon(g.kind)).join('')}</p></div>${pictures}</summary><div lang="${language === 'de' ? 'de' : 'en'}">${list}</div></details>`;
}

function changelog() {
  const all = versions(),
    pages = ceil(all.length / PER_PAGE);
  page = clamp(page, 0, pages - 1);
  const start = page * PER_PAGE,
    days: { name: string; list: string }[] = [];
  all.slice(start, start + PER_PAGE).forEach((v, i) => {
    /* the day where the player is, not the one in UTC */
    const name = dayName(new Date(v.time));
    if (days.at(-1)?.name !== name) days.push({ name, list: '' });
    days.at(-1)!.list += versionHtml(v, start + i === 0);
  });
  $('versions').innerHTML = days
    .map(({ name, list }) => `<section><h2>${name}</h2>${list}</section>`)
    .join('');
  $('newsPage').textContent = texts.changelog.page(page + 1, pages);
  $<HTMLButtonElement>('newsNewer').disabled = page === 0;
  $<HTMLButtonElement>('newsOlder').disabled = page === pages - 1;
  $('changelog').scrollTop = 0;
}

$('news').onclick = () => {
  fresh = new Set(unread().map((v) => v.version));
  page = 0;
  markRead();
  changelog();
  show('changelog');
  $('changelog').scrollTop = 0;
};
function turn(by: number) {
  page += by;
  changelog();
  /* A disabled button would lose the focus */
  if ($<HTMLButtonElement>('newsNewer').disabled) $('newsOlder').focus({ preventScroll: true });
  else if ($<HTMLButtonElement>('newsOlder').disabled)
    $('newsNewer').focus({ preventScroll: true });
}
$('newsNewer').onclick = () => turn(-1);
$('newsOlder').onclick = () => turn(1);
$('newsBack').onclick = () => {
  show('title');
  $('news').focus({ preventScroll: true });
};
