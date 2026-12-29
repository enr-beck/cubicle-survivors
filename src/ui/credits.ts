/* Closing credits after a win in the car park: the text scrolls over the drive home. */
import { $, max, min } from '../util.ts';
import { texts, formatNumber } from '../i18n.ts';
import { PLACES, BOSSES } from '../data/days.ts';
import { ACHIEVEMENTS, CHARACTERS } from '../data/career.ts';
import { OUTFITS } from '../graphics/outfits.ts';
import { bossPortrait, icon, portrait } from '../graphics/sprites.ts';
import { drawDrive } from '../graphics/drive.ts';
import { someEffects } from '../graphics/level.ts';
import { calm } from '../canvas.ts';
import { bossesIn } from '../game/schedule.ts';
import { S, highestStress } from '../save.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { show } from './screens.ts';
import type { CharacterId, LookId, MinMax } from '../types.ts';

/* Times in seconds. scroll: from the first line below the edge until the last one stands in the middle.
   lock: nobody should skip because a key was still held from the fight */
export const CREDITS = { lock: 0.5, scroll: [5, 45] as MinMax, end: 49 };
/* What can be heard, the phone gets quieter with the distance */
const SOUNDS: [number, string][] = [
  [1, 'ring'],
  [2.6, 'clunk'],
  [3.4, 'engine'],
  [3.4, 'ring'],
  [5.8, 'ringfar'],
];
/* Moment of the drive that is shown when nothing should move */
const STILL = 22;

type BossName = keyof typeof texts.bosses;

/* All bosses floor by floor, each only once */
export const CREDITED = Object.keys(PLACES).flatMap((place) =>
  Object.values(BOSSES).flatMap((role) => bossesIn(role!, place)),
);

/* Label and value */
export type Row = [string, string | number];
const table = (rows: Row[]) =>
  `<dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

/* Without a run, when watched again, the numbers of the whole career take its place */
const career = (): Row[] => [
  [
    texts.credits.defeated,
    formatNumber(
      Object.values(S.defeated)
        .flatMap(Object.values)
        .reduce((a, b) => a + b, 0),
    ),
  ],
  [texts.credits.achievements, S.achievements.length + '/' + Object.keys(ACHIEVEMENTS).length],
];

function content(star: CharacterId, rows?: Row[]) {
  const t = texts.credits;
  return `<h2>Feierabend:<br>Cubicle Survivors</h2>
<h3>${t.starring}</h3>
<img class="star" src="${portrait(star, S.looks.outfit, highestStress(star))}" alt=""><strong>${texts.characters[star].name}</strong>${S.looks.title ? `<em>${texts.looks.title[S.looks.title]}</em>` : ''}
<h3>${t.bosses}</h3>
<ul>${CREDITED.map((k) => `<li><img src="${bossPortrait(k)}" alt=""><div><strong>${texts.bosses[k as BossName]}</strong><span>${t.fates[k as keyof typeof t.fates]}</span></div></li>`).join('')}</ul>
<h3>${t.colleagues}</h3>
<div class="team">${Object.keys(CHARACTERS)
    .filter((k) => k !== star)
    .map((k) => `<span><img src="${icon(k)}" alt="">${texts.characters[k].name}</span>`)
    .join('')}</div>
<h3>${rows ? t.run : t.career}</h3>
${table(rows || career())}
<p>${t.phone}</p>
<p>${t.staplers}</p>
<strong class="last">${t.last}</strong>`;
}

/* then: called once, after the last line or when skipped. rows: numbers of the run */
export function startCredits(then: () => void, rows?: Row[]) {
  const star = rows ? game.p.k : S.character;
  game.credits = { t: 0, star, then };
  $('creditsRoll').innerHTML = content(star, rows);
  show('credits');
  scrollTo(0);
}

export function endCredits() {
  const { then } = game.credits!;
  game.credits = null;
  $('creditsRoll').innerHTML = '';
  then();
}

/* A key, a tap or a button on the controller */
export function skipCredits() {
  if (game.credits!.t >= CREDITS.lock) endCredits();
}
$('credits').onclick = skipCredits;

function scrollTo(t: number) {
  const box = $('creditsBox'),
    [from, to] = CREDITS.scroll,
    way = box.scrollHeight - box.clientHeight;
  box.style.opacity = String(min(1, max(0, t - from + 1)));
  box.scrollTop = way * min(1, max(0, (t - from) / (to - from)));
}

/* One frame of the credits */
export function runCredits(dt: number) {
  const { t, star } = game.credits!,
    now = (game.credits!.t = t + dt),
    still = calm || !someEffects();
  for (const [at, k] of SOUNDS) if (t < at && now >= at) sfx(k);
  drawDrive(still ? STILL : now, star, OUTFITS[S.looks.outfit as LookId<'outfit'>], still);
  scrollTo(now);
  if (now >= CREDITS.end) endCredits();
}
