/* What the highest stress levels bring besides factors: elite enemies and rings of dismissal letters around bosses.
   Values in ELITE and LETTERS in src/data/days.ts. */
import { PI, TAU, hypot, pick, rnd } from '../util.ts';
import { DAY, ELITE, LETTERS } from '../data/days.ts';
import { game, stressValue, working, workTime } from '../state.ts';
import { sfx } from '../sound.ts';
import { near, shoot, spawn } from './combat.ts';
import type { Foe } from '../types.ts';

/* An ordinary enemy of this hour, only bigger and tougher. What it leaves behind is in src/game/materials.ts. */
export function spawnElite() {
  const kinds = DAY[Math.min(Math.floor(workTime() / 60), DAY.length - 1)]!.filter(
      (k) => !ELITE.never.includes(k),
    ),
    e = spawn(pick(kinds));
  e.elite = true;
  e.hp = e.mh *= ELITE.hp;
  e.size = ELITE.size;
  e.r *= ELITE.size;
  return e;
}

/* Angles of the letters: evenly around, apart from the gaps to slip through */
export function ringAngles(turn: number) {
  const { n, gaps, wide } = LETTERS,
    part = n / gaps;
  return Array.from({ length: n }, (_, i) => i)
    .filter((i) => i % part >= wide)
    .map((i) => turn + (i / n) * TAU);
}
/* Middle of the gaps, for the announcement */
export const ringGaps = (turn: number) =>
  Array.from({ length: LETTERS.gaps }, (_, i) => {
    const step = TAU / LETTERS.n;
    return turn + (i / LETTERS.gaps) * TAU + ((LETTERS.wide - 1) / 2) * step;
  });
/* Half the angle of a gap */
export const RING_HALF = ((LETTERS.wide + 1) / 2 / LETTERS.n) * TAU;

/* Every boss below the given share of its health sends out rings. Members of the board who don't have the floor wait. */
function updateRing(e: Foe, share: number, dt: number) {
  if (!e.f.boss || e.f.part || e.dead || e.guarded || (e.under || 0) > 0 || e.hp > e.mh * share)
    return;
  /* the two consultants are one boss */
  if (e.firm && e.firm.members.find((o) => !o.dead) !== e) return;
  if (!e.ring) e.ring = { t: LETTERS.warn + 1, turn: 0, warned: false };
  const q = e.ring;
  q.t -= dt;
  if (q.t <= LETTERS.warn && !q.warned) {
    q.warned = true;
    q.turn = rnd(-PI, PI);
    sfx('fuse');
  }
  if (q.t > 0) return;
  for (const a of ringAngles(q.turn)) shoot('notice', e.x, e.y, a, LETTERS.v, LETTERS.dm);
  sfx('cards');
  Object.assign(q, { t: LETTERS.every, warned: false });
}

export function updateOverload(dt: number) {
  const every = stressValue('elite'),
    share = stressValue('ring');
  if (every && !game.won && !working('janitor') && (game.eliteT! -= dt) <= 0) {
    game.eliteT = every;
    spawnElite();
  }
  /* overachievers drive everyone around them */
  for (const e of game.foes)
    if (e.elite && !e.dead)
      near(e.x, e.y, ELITE.reach, (o) => {
        if (o !== e && !o.f.boss && hypot(o.x - e.x, o.y - e.y) < ELITE.reach) o.haste = 0.2;
      });
  if (share) for (const e of game.foes) updateRing(e, share, dt);
}
