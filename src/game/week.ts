/* Work week: five short days in a row. Weapons, level and health stay, and after every day the player chooses the floor
   for the next one. Values are in WEEK in src/data/days.ts, the screens are src/ui/week.ts and src/ui/evening.ts. */
import { max, random } from '../util.ts';
import { PLACES, WEEK } from '../data/days.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { S, isUnlocked } from '../save.ts';
import { game, changeFloor, dayTime } from '../state.ts';
import { enterBoss } from './combat.ts';
import { shatter } from './debris.ts';
import { say } from './messages.ts';
import { wage, work } from './pay.ts';
import { planCalls } from './requests.ts';
import { bossIn } from './schedule.ts';
import type { PlaceId } from '../types.ts';

export function startWeek() {
  game.week = {
    day: -1,
    from: 0,
    places: [],
    bosses: [],
    arrived: false,
    wait: null,
    pay: 0,
    settled: 0,
    calls: planCalls(
      random,
      WEEK.days.map(() => WEEK.call),
    ),
  };
  /* not a workday, so it stays out of the statistics */
  game.recorded = true;
  begin(game.place);
}

/* Who comes at 17:00 on this floor, on the given day */
export const bossOf = (day: number, place: PlaceId) =>
  bossIn(WEEK.days[day]!.boss, place, game.alternate);

/* Every unlocked floor comes once before one comes again, and never the same twice in a row */
export function floorChoices(): PlaceId[] {
  const open = Object.keys(PLACES).filter((k) => isUnlocked(PLACES[k])),
    seen = new Set<PlaceId>();
  for (const k of game.week!.places) {
    if (open.every((o) => seen.has(o))) seen.clear();
    seen.add(k);
  }
  const left = open.filter((k) => !seen.has(k));
  return left.length ? left : open.filter((k) => k !== game.place);
}

function begin(place: PlaceId) {
  const week = game.week!,
    { T } = game;
  week.day++;
  week.from = T;
  week.places.push(place);
  week.bosses.push(bossOf(week.day, place));
  week.arrived = false;
  week.wait = null;
  game.spawnT = 0;
  game.rushT = 35;
  game.evT = WEEK.eventAt;
  game.findCount = week.day;
  game.bossFinds = [];
  game.calls = week.calls
    .slice(week.day, week.day + 1)
    .map((o) => ({ ...o, t: T + o.t, last: T + o.last }));
  say(texts.week.begins(texts.week.days[week.day]!, texts.places[place].name));
}

/* The player has chosen the floor for the next day */
export function nextDay(place: PlaceId) {
  const week = game.week!;
  /* every floor pays differently, so the pay is settled before leaving */
  week.pay = wage();
  week.settled = work();
  changeFloor(place);
  game.p.inv = max(game.p.inv, 2);
  sfx('door');
  begin(place);
}

/* The boss is defeated and nobody comes any more */
export const dayIsOver = () => !!game.week && game.week.wait !== null;

function arrive() {
  const week = game.week!,
    { alternates } = PLACES[game.place],
    second = alternates?.[WEEK.days[week.day]!.boss],
    k = week.bosses[week.day]!;
  week.arrived = true;
  say(texts.week.boss);
  enterBoss(k);
  /* as on a workday, the other one is due next time */
  if (second) S.alternate[second] = game.alternate[second] = !game.alternate[second];
}

/* Returns whether it is time to choose the next floor. The last boss wins the week, see src/game/combat.ts. */
export function updateWeek(dt: number) {
  const week = game.week!;
  if (game.won) return false;
  if (!week.arrived) {
    if (dayTime() >= WEEK.length) arrive();
    return false;
  }
  if (game.boss) return false;
  if (week.wait === null) {
    week.wait = WEEK.pause;
    game.bad = [];
    game.ev = null;
    for (const e of game.foes)
      if (!e.dead) {
        e.dead = 1;
        shatter(e, 5, ['#fff', '#fbf6e9']);
      }
  }
  /* What is still lying around comes along, including what turns into a level or a pick */
  for (const q of game.gems) q.go ||= 300;
  game.p.inv = max(game.p.inv, 0.2);
  week.wait -= dt;
  return week.wait <= 0 && (!game.gems.length || week.wait < -WEEK.pause);
}
