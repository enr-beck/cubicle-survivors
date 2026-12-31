/* Start screen: the four pictures on the desk that show what clocking in starts with, the shelf with mementos
   and the buttons around them. */
import { $, clamp } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { S } from '../save.ts';
import { icon, memento } from '../graphics/sprites.ts';
import { placeScene } from '../graphics/title.ts';
import { MEMENTOS } from '../data/looks.ts';
import { ownsMemento } from '../game/looks.ts';
import { agreement } from '../game/goals.ts';
import { currentStress } from '../game/stress.ts';
import { unread } from '../changelog.ts';
import { characterPicture } from './character-picture.ts';
import { showStress } from './stress.ts';
import type { GoalId, MementoId, PlaceId } from '../types.ts';

const INK = '#1f1a24';
/* Days that fit "normal day", "Monday" and "Casual Friday". The end of the quarter shows the date instead,
   the open day a door. */
const WEEKDAYS: Record<number, Date> = {
  0: new Date(2026, 0, 7),
  1: new Date(2026, 0, 5),
  3: new Date(2026, 0, 9),
};
const HEADERS = ['#3d8f86', '#d93833', '#4a3f63', '#3d6fd1', '#e08a2b'];

const weekday = (date: Date) =>
  date.toLocaleDateString(texts.locale, { weekday: 'short' }).replace('.', '').toUpperCase();

/* The tear-off calendar */
function calendar(day: number) {
  const quarter = day === 2,
    name = quarter ? '31' : day in WEEKDAYS ? weekday(WEEKDAYS[day]!) : '',
    size = quarter ? 24 : name.length > 2 ? 40 : 46,
    chart = `<path d="M66 84h48" stroke="${INK}" stroke-width="2.5"/><path d="M69 82v-8h8v8zM80 82V66h8v16zM91 82V70h8v12zM102 82V58h8v24z" fill="#d93833" stroke="${INK}" stroke-width="2"/>`,
    visitor = (x: number, c: string) =>
      `<g transform="translate(${x} 0)" fill="${c}" stroke="${INK}" stroke-width="2"><path d="M-6 88v-7a6 6 0 0 1 12 0v7z"/><circle cy="70" r="5"/></g>`,
    door = `<path d="M75 88V42h30v46z" fill="#ffd94a" stroke="${INK}" stroke-width="2.5"/><path d="M75 88V42l-14 5v46z" fill="#b5713c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="65" cy="69" r="1.8" fill="${INK}"/>${visitor(84, '#3d8f86')}${visitor(98, '#d93833')}${visitor(114, '#a9cdf0')}`;
  return `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M52 20l78-3 3 76-78 3z" fill="#e6dcc4"/><path d="M50 14h80v80H50z" fill="#fff"/><path d="M50 14h80v20H50z" fill="${HEADERS[day]}"/><path d="M68 7v13M112 7v13" stroke-width="7" stroke-linecap="round"/><path d="M68 7v13M112 7v13" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g><text x="90" y="${quarter ? 56 : 80}" font-size="${size}">${name}</text>${quarter ? chart : ''}${day === 4 ? door : ''}`;
}

export const GOAL_ICONS = {
  weapons: 'briefcase',
  gear: 'piggybank',
  health: 'fruit',
  early: 'timeclock',
  promotions: 'certificate',
};
/* The performance target as a contract: signed and with the stake as a stamp, or still blank.
   Without a stake it is an offer nobody has signed yet. */
function contract(goal: { k: GoalId; stake?: number } | null) {
  const lines = goal
      ? 'M52 32h32M52 41h30M52 50h32M52 59h26'
      : 'M52 32h74M52 41h66M52 50h74M52 59h50',
    signed = goal
      ? `${goal.stake ? '<path d="M55 83c6-14 9-12 8-3 5-12 8-10 8-2 4-8 7-7 8-1l12-4" fill="none" stroke="#3d6fd1" stroke-width="2.5" stroke-linecap="round"/>' : ''}<image href="${icon(GOAL_ICONS[goal.k])}" x="88" y="26" width="42" height="42"/>`
      : '<path d="M52 80l7 6M59 80l-7 6" stroke="#d93833" stroke-width="2.5"/>',
    stamp = goal?.stake
      ? `<g transform="translate(130 80) rotate(-10)"><rect x="-32" y="-14" width="64" height="27" rx="4" fill="#fbf6e9" stroke="#d93833" stroke-width="3.5"/><text y="7" font-size="21" fill="#d93833">${euro(goal.stake)}</text></g>`
      : '';
  return `<g transform="rotate(-3 90 52)"><path d="M42 8h82l14 14v76H42z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M124 8v14h14" fill="#e6dcc4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M52 20h40" stroke="${INK}" stroke-width="5"/><path d="${lines}" stroke="#cfc5ae" stroke-width="3.5"/><path d="M52 86h44" stroke="${INK}" stroke-width="2"/>${signed}</g>${stamp}`;
}
/* Stress belongs to the workday, it only shows when there is any */
export const dayChoice = () =>
  texts.days[S.day]!.name +
  (currentStress() ? ', ' + texts.stress.level(currentStress()).replace(' ', '\u00a0') : '');

const drawing = (content: string) =>
  `<svg viewBox="0 0 180 104" aria-hidden="true">${content}</svg>`;

const framed = (picture: string) => `<div class="picture">${picture}</div>`;

/* The same pictures on the cards in the HR office */
export const placePicture = (k: PlaceId) => framed(`<img src="${placeScene(k)}" alt="">`);
export const dayPicture = (day: number) => framed(drawing(calendar(day)));
export const goalPicture = (goal: Parameters<typeof contract>[0]) =>
  framed(drawing(contract(goal)));

/* Every memento has its own place on the shelf, which is only there once the first one is */
function showMementos() {
  const t = texts.looks,
    all = Object.keys(MEMENTOS),
    owned = all.filter(ownsMemento);
  $('mementos').hidden = !owned.length;
  $('mementos').setAttribute(
    'aria-label',
    [t.mementos(owned.length, all.length), ...owned.map((id) => t.memento[id])].join(', '),
  );
  $('mementos').innerHTML = all
    .map((id) =>
      owned.includes(id)
        ? `<span data-id="${id}"><img src="${memento(id)}" alt=""></span>`
        : '<span></span>',
    )
    .join('');
}

/* Name of the memento under the pointer and the achievement it comes with, centred above it. Not on tap,
   that leads to the achievements. */
const mementoAt = (e: PointerEvent) =>
    e.pointerType === 'mouse' && (e.target as Element).closest<HTMLElement>('[data-id]'),
  hideMemento = () => {
    $('tip').hidden = true;
    explained = null;
  };
/* the memento whose name is showing */
let explained: HTMLElement | null = null;

function placeMementoTip() {
  if (!explained) return;
  const tip = $('tip'),
    gap = 10;
  /* measured at the edge, otherwise the last position limits the width */
  tip.style.left = tip.style.top = '0px';
  const at = explained.getBoundingClientRect(),
    { width, height } = tip.getBoundingClientRect(),
    above = at.top - gap - height;
  tip.style.left = clamp(at.left + (at.width - width) / 2, gap, innerWidth - width - gap) + 'px';
  tip.style.top = (above < gap ? at.bottom + gap : above) + 'px';
}
$('mementos').addEventListener('pointerover', (e) => {
  const place = mementoAt(e);
  if (!place) return;
  const id = place.dataset.id as MementoId,
    tip = $('tip');
  tip.innerHTML = `<strong>${texts.looks.memento[id]}</strong><p>${texts.looks.earn(texts.achievements[MEMENTOS[id]].name)}</p>`;
  tip.hidden = false;
  explained = place;
  placeMementoTip();
});
$('mementos').addEventListener('pointerout', (e) => {
  if (mementoAt(e)) hideMemento();
});
/* It stays with its memento. The event of a scroll may come only after the pointer has reached the memento,
   and once the memento scrolls away from the pointer, pointerout hides the name. */
$('title').addEventListener('scroll', placeMementoTip);

export function showTiles() {
  const goal = agreement(),
    tiles: Record<string, string[]> = {
      people: [
        texts.daily.character,
        texts.characters[S.character].name,
        characterPicture(S.character),
        S.looks.title && texts.looks.title[S.looks.title],
      ],
      places: [texts.daily.place, texts.places[S.place].name, placePicture(S.place)],
      days: [texts.daily.day, texts.days[S.day]!.name, dayPicture(S.day)],
      goals: [
        texts.ui.goalTitle,
        goal ? texts.goals[goal.k].name + ', ' + euro(goal.stake) : texts.goal.none,
        goalPicture(goal),
      ],
    };
  for (const [list, [label, value, picture, title]] of Object.entries(tiles)) {
    const b = $('today').querySelector(`[data-list=${list}]`)!;
    b.innerHTML = `${picture}<div><span>${label}</span> <strong>${value}</strong>${title ? `<em>${title}</em>` : ''}</div>`;
  }
  showStress();
  showMementos();
  for (const img of $('title').querySelectorAll<HTMLImageElement>('[data-icon]'))
    img.src = icon(img.dataset.icon!);
  $('titleMoney').textContent = euro(S.money);
  const news = unread().length;
  $('unread').hidden = !news;
  $('unread').textContent = String(news);
  $('news').setAttribute(
    'aria-label',
    texts.ui.changelog + (news ? ' ' + texts.changelog.count(news) : ''),
  );
  /* Before the first run nobody knows the controls yet */
  $('toControls').classList.toggle('fresh', !S.rounds.length);
}
