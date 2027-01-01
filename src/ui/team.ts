/* Choosing the character in the HR office: small tiles with everyone, next to them everything about one character.
   On phones in portrait format, the details are a sheet that slides in from below. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { WEAP } from '../data/weapons.ts';
import { DAY_TYPES, STRESS } from '../data/days.ts';
import { CHARACTERS, TEAM } from '../data/career.ts';
import { SEMINARS } from '../data/seminars.ts';
import { TIERS } from '../data/materials.ts';
import { S, highestStress, isUnlocked } from '../save.ts';
import { boughtSeminars } from '../game/seminars.ts';
import { boughtTier } from '../game/tiers.ts';
import { characterPicture } from './character-picture.ts';
import { traits, traitList } from './traits.ts';
import type { CharacterId } from '../types.ts';

/* The same condition as in style.css, there it says how the sheet looks */
const narrow = matchMedia('(max-width: 700px) and (orientation: portrait)');

/* Whose details are shown if it is not the selected character. Locked ones can be looked at too. */
let other: CharacterId | null = null,
  open = false;
export const shownCharacter = () => other || S.character;

/* The sheet with the details while it covers the tiles, otherwise null */
export const openSheet = () => (open && narrow.matches ? $('person') : null);

function setOpen(on: boolean) {
  open = on;
  $('team').classList.toggle('open', on);
}

/* Progress of a character or floor: name, value reached and the highest one */
export const progressList = (list: [name: string, n: number, most: number][]) =>
  `<dl>${list
    .map(
      ([name, n, most]) =>
        `<div class="${n === most ? 'full' : ''}"><dt>${name}</dt><dd>${n}/${most}</dd></div>`,
    )
    .join('')}</dl>`;

/* What the player has achieved with a character */
function characterProgress(k: CharacterId) {
  const t = texts.office.progress,
    days = S.wins[k]?.days || [];
  return progressList([
    [t.stress, highestStress(k), STRESS.length],
    [t.days, days.length, DAY_TYPES.length],
    [t.tier, boughtTier(CHARACTERS[k].w), TIERS.length],
    [t.seminars, boughtSeminars(k), SEMINARS.p.length],
  ]);
}

/* What is still missing to unlock a character */
function task(k: CharacterId) {
  const t = texts.office,
    { w, unlock } = CHARACTERS[k];
  return isUnlocked(WEAP[w])
    ? t.tasks[unlock!]?.(texts.weapons[w].name)
    : t.needsAchievement(texts.achievements[WEAP[w].requires!].name);
}

const lock = () =>
  `<svg class="lock" viewBox="0 0 24 24" role="img" aria-label="${texts.office.locked}"><path fill-rule="evenodd" d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/></svg>`;

/* Name for the small tiles. Browsers hyphenate differently and some not at all, so the texts say where long words
   may break. The soft hyphen only shows where a line ends. */
const tileName = (k: CharacterId) =>
  texts.office.breaks
    .split(' ')
    .reduce(
      (name, word) => name.replace(word.replace('|', ''), word.replace('|', '\u00ad')),
      texts.characters[k].name,
    );

export function showTeam() {
  const t = texts.office,
    k = shownCharacter(),
    owned = S.owned.includes(k),
    list = traits(k);
  $('people').innerHTML = TEAM.map((id) => {
    const locked = !S.owned.includes(id);
    return `<button id="character-${id}" data-k="${id}" class="${locked ? 'locked' : ''}" aria-pressed="${S.character === id}" ${id === k ? 'aria-current="true"' : ''}>${characterPicture(id)}${locked ? lock() : ''}<strong>${tileName(id)}</strong></button>`;
  }).join('');
  $('profile').className = owned ? '' : 'locked';
  $('profile').innerHTML =
    `${characterPicture(k)}<strong id="personName">${texts.characters[k].name}</strong><div class="status">${
      !owned
        ? `<em>${lock()}<span>${task(k)}</span></em>`
        : S.character === k
          ? `<em class="duty">${t.onDuty}</em>`
          : `<button id="choose">${t.choose}</button>`
    }</div><div class="about"><p>${texts.characters[k].text}</p>${list.length ? traitList(list) : ''}</div>${
      owned ? `<div class="progress">${characterProgress(k)}<p>${t.progressHint}</p></div>` : ''
    }`;
  /* Weapon and seminars of someone who is not there yet cannot be improved */
  $('training').hidden = !owned;
}

/* Back to the selected character */
export function closePerson() {
  const changed = !!other;
  other = null;
  setOpen(false);
  if (changed) redraw();
}

/* Closes the sheet and returns to the tile it came from. Returns whether it was open. */
export function closeSheet() {
  if (!openSheet()) return false;
  const k = shownCharacter();
  closePerson();
  $('character-' + k).focus({ preventScroll: true });
  return true;
}

let redraw = () => {};
/* redo saves and redraws the HR office */
export function connectTeam(redo: (id: string) => void, draw: () => void) {
  redraw = draw;
  $('people').onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    const k = b.dataset.k as CharacterId;
    /* Next to the tiles there is room for the details, so one click is enough. The sheet has a button for it. */
    if (!narrow.matches && S.owned.includes(k)) S.character = k;
    other = k === S.character ? null : k;
    setOpen(true);
    redo(b.id);
    const sheet = openSheet();
    $('person').scrollTop = 0;
    if (!sheet) return;
    /* The tile stays in view above the sheet, so that the next one is close */
    $(b.id).scrollIntoView({ block: 'nearest' });
    ($('choose') || $('personClose')).focus({ preventScroll: true });
  };
  $('profile').onclick = (e) => {
    if (!(e.target as Element).closest('#choose')) return;
    const k = shownCharacter();
    S.character = k;
    other = null;
    setOpen(false);
    redo('character-' + k);
  };
  $('personClose').onclick = closeSheet;
}
