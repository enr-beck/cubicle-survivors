/* Typewriters: they stand where the player put them and shoot letters on their own. At the end of a line the carriage
   shoves everyone around away, then the player puts the machine down anew. The teleprinter leaves paper on the floor. */
import { TAU, atan2, cos, hypot, max, sin } from '../util.ts';
import { TYPE } from '../data/weapons.ts';
import { game, mulC, rangeFactor, sizeFactor } from '../state.ts';
import { sfx } from '../sound.ts';
import { hit, near, shielded } from './combat.ts';
import { solid } from './map.ts';
import { nthUse, special } from './specials.ts';
import type { Foe, Typewriter, WeaponValues } from '../types.ts';

/* How long the shove of the carriage stays visible, only for the eye */
export const PLING = 0.3;

/* Puts the machine down next to the player, several of them around the player. The line goes on where it was. */
function place(q: Typewriter, i: number, count: number, quick: boolean) {
  const { p } = game,
    a = (i / count) * TAU,
    far = count > 1 ? TYPE.apart : 0;
  Object.assign(q, { x: p.x + cos(a) * far, y: p.y + sin(a) * far, wait: quick ? 0 : TYPE.set });
  solid(q);
}

/* Enemies in range, the nearest first. Those who would only be hit on the shield come last. */
function targets(q: Typewriter) {
  const list: [number, Foe][] = [];
  for (const e of game.foes) {
    const d = hypot(e.x - q.x, e.y - q.y);
    if (e.dead || (e.under || 0) > 0 || d > TYPE.range) continue;
    list.push([d + (shielded(e, atan2(q.y - e.y, q.x - e.x)) ? TYPE.range : 0), e]);
  }
  return list.sort((m, n) => m[0] - n[0]).map(([, e]) => e);
}

function strike(q: Typewriter, e: Foe, d: number, pc: number, size: number) {
  const x = q.x,
    y = q.y - 14,
    a = atan2(e.y - y, e.x - x);
  game.shots.push({
    k: 'letter',
    src: 'typewriter',
    /* which letter of the text it is, see typed in src/lang/ */
    n: q.n++,
    x,
    y,
    vx: cos(a) * TYPE.speed,
    vy: sin(a) * TYPE.speed,
    d,
    pc,
    t: TYPE.flight,
    r: TYPE.r * size,
    size,
    rot: 0,
    h: [],
  });
}

/* The carriage returns: everyone around the machine is hit and shoved away */
function carriage(q: Typewriter, d: number, R: number) {
  game.plings.push({ x: q.x, y: q.y, R, t: PLING });
  sfx('pling');
  near(q.x, q.y, R, (e) => {
    const x = e.x - q.x,
      y = e.y - q.y,
      l = hypot(x, y) || 1;
    if (l < R + e.r)
      hit(e, d * TYPE.carriage, 'typewriter', (x / l) * TYPE.push, (y / l) * TYPE.push);
  });
}

/* One more piece of the paper strip, which winds around the teleprinter in a growing spiral */
function feed(q: Typewriter) {
  const r = TYPE.inner + q.typed * TYPE.wind;
  q.turn += TYPE.piece / r;
  if (game.paper.length < TYPE.limit)
    game.paper.push({
      x: q.x + cos(q.turn) * r,
      y: q.y + sin(q.turn) * r,
      a: q.turn + TAU / 4,
      t: TYPE.lies,
    });
}

/* load: time that counts for recharging, it runs more slowly while being watched. size: of the variant. */
export function typeLetters(
  dt: number,
  load: number,
  [count, d, cd, pierce, reach]: WeaponValues,
  { evo, size = 1 }: { evo: boolean; size?: number },
) {
  const { p, typewriters } = game,
    length = evo ? TYPE.tape : TYPE.line;
  while (typewriters.length < count) {
    const q = { x: p.x, y: p.y, r: 14, cd: 0, wait: 0, typed: 0, n: 0, turn: 0, copy: false };
    typewriters.push(q);
    /* room for the new one */
    typewriters.forEach((o, i) => place(o, i, count, evo));
  }
  let loud = false;
  typewriters.forEach((q, i) => {
    const far = hypot(q.x - p.x, q.y - p.y);
    if (far > TYPE.lost) place(q, i, count, evo);
    if (q.wait > 0) {
      q.wait -= dt;
      return;
    }
    q.cd -= load;
    if (q.cd > 0) return;
    const [e, next] = targets(q);
    if (!e) {
      /* nobody near it any more, so the player takes it along */
      if (far > TYPE.near) place(q, i, count, evo);
      q.cd = 0.1;
      return;
    }
    if (!q.typed) q.copy = nthUse('typewriter');
    const z = sizeFactor() * size;
    strike(q, e, d, pierce, z);
    if (q.copy)
      for (let j = 0; j < special('typewriter')!.copies; j++) strike(q, next || e, d, pierce, z);
    if (evo) feed(q);
    loud = true;
    /* the rest counts for the next letter, otherwise the teleprinter would type more slowly than it says */
    q.cd = max(q.cd, -dt) + cd * mulC();
    if (++q.typed < length) return;
    q.typed = 0;
    carriage(q, d, reach * rangeFactor());
    place(q, i, count, evo);
  });
  if (loud) sfx('type');
}

/* The paper on the floor slows down whoever walks over it */
export function updatePaper(dt: number) {
  for (const o of game.paper) {
    o.t -= dt;
    near(o.x, o.y, TYPE.wide, (e) => {
      if (hypot(e.x - o.x, e.y + e.r * 0.6 - o.y) < e.r + TYPE.wide) e.slow = max(e.slow, 0.25);
    });
  }
  game.paper = game.paper.filter((o) => o.t > 0);
  for (const o of game.plings) o.t -= dt;
  game.plings = game.plings.filter((o) => o.t > 0);
}
