/* Boss marathon: only bosses, one after the other, each on its own floor. Values are in MARATHON in src/data/days.ts. */
import { abs, clamp } from '../util.ts';
import { MARATHON } from '../data/days.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game, clearRoom } from '../state.ts';
import { enterBoss } from './combat.ts';
import { shatter } from './debris.ts';
import { say } from './messages.ts';
import { MARATHON_BOSSES } from './schedule.ts';
import type { PlaceId } from '../types.ts';

export function startMarathon() {
  game.marathon = { beaten: 0, wait: MARATHON.pause / 2, moved: true };
  game.place = MARATHON_BOSSES[0]!.place;
  game.p.need = MARATHON.xp;
  game.p.xp = MARATHON.xp * MARATHON.start;
  /* not a workday, so it stays out of the statistics */
  game.recorded = true;
}

/* The lift takes the player to the floor of the next boss */
function move(place: PlaceId) {
  clearRoom();
  game.place = place;
  Object.assign(game.p, {
    x: 0,
    y: 0,
    roll: null,
    rollStart: false,
    ability: { ...game.p.ability, left: 0, start: false },
    door: null,
    slow: 0,
    clamped: 0,
    tied: 0,
    hooked: null,
    watched: 0,
  });
  sfx('door');
  say(texts.marathon.floor(texts.places[place].name));
}

export function updateMarathon(dt: number) {
  const marathon = game.marathon!;
  if (game.won || game.boss) return;
  if (marathon.wait <= 0) {
    /* The boss is defeated. Its helpers leave with it, experience and mail come by themselves. */
    marathon.beaten++;
    game.bad = [];
    for (const e of game.foes)
      if (!e.dead) {
        e.dead = 1;
        shatter(e, 5, ['#fff', '#fbf6e9']);
      }
    if (marathon.beaten === MARATHON_BOSSES.length) {
      game.won = true;
      game.winT = 1.1;
      game.p.inv = 3;
      return;
    }
    marathon.wait = MARATHON.pause;
    marathon.moved = false;
    /* two bosses of the same floor come without a ride in between */
    marathon.ride = MARATHON_BOSSES[marathon.beaten]!.place !== game.place;
  }
  if (!marathon.moved) for (const q of game.gems) q.go ||= 300;
  marathon.wait -= dt;
  const next = MARATHON_BOSSES[marathon.beaten]!;
  if (!marathon.moved && marathon.wait <= MARATHON.lift) {
    marathon.moved = true;
    if (marathon.ride) move(next.place);
  }
  if (marathon.wait <= 0) enterBoss(next.k);
}

/* How far the doors of the lift are closed, from 0 to 1. They are shut while the floor changes. */
export const liftDoors = () =>
  game.marathon?.ride && !game.won && !game.boss
    ? clamp((0.8 - abs(game.marathon.wait - MARATHON.lift)) / 0.5, 0, 1)
    : 0;
