/* Syringe: every one flies to another enemy heals the player a little when it hits and makes drowsy. The vaccine of the jet injector
   splashes onto the neighbours. */
import { PI, atan2, cos, hypot, max, min, sin } from '../util.ts';
import { SYRINGE } from '../data/weapons.ts';
import { game, sizeFactor } from '../state.ts';
import { near, hit, shielded, txt } from './combat.ts';
import { burst } from './debris.ts';
import { afflict } from './status.ts';
import type { Foe, Shot } from '../types.ts';

/* A splash stays visible this long, only for the eye */
export const SPLASH = 0.22;

/* The nearest enemies first. Whoever would only be hit on the shield comes last. */
function patients() {
  const { x, y } = game.p,
    { range } = SYRINGE,
    far = (e: Foe) =>
      hypot(e.x - x, e.y - y) + (shielded(e, atan2(y - e.y, x - e.x)) ? SYRINGE.range : 0);
  return game.foes
    .filter((e) => !e.dead && !((e.under || 0) > 0) && hypot(e.x - x, e.y - y) < range)
    .map((e) => ({ e, d: far(e) }))
    .sort((a, b) => a.d - b.d)
    .map((o) => o.e);
}

/* n: how many, d: damage, pierce: how many more enemies each one hits, heal: health for the first hit,
   splash: does it splash? size: factor of the variant, booster: values of the highest tier or null.
   Returns whether there was anybody to treat. */
export function throwSyringes(
  n: number,
  {
    d,
    pierce,
    heal,
    splash,
    size = 1,
    booster,
  }: {
    d: number;
    pierce: number;
    heal: number;
    splash: boolean;
    size?: number;
    booster: { dmg: number; heal: number } | null;
  },
) {
  const c = patients();
  if (!c.length) return false;
  const z = sizeFactor() * size;
  for (let i = 0; i < n; i++) {
    const e = c[i % c.length]!,
      /* more syringes than enemies: the others fly past next to them */
      round = Math.floor(i / c.length),
      a = atan2(e.y - game.p.y, e.x - game.p.x) + Math.ceil(round / 2) * (round % 2 ? 0.16 : -0.16);
    game.shots.push({
      k: 'syringe',
      src: 'syringe',
      x: game.p.x,
      y: game.p.y - 6,
      vx: cos(a) * SYRINGE.speed,
      vy: sin(a) * SYRINGE.speed,
      d: d * (booster?.dmg || 1),
      pc: pierce,
      heal: heal * (booster?.heal || 1),
      splash,
      booster: !!booster,
      t: SYRINGE.range / SYRINGE.speed + 0.15,
      r: SYRINGE.r * z,
      size: z * (booster ? 1.3 : 1),
      rot: a + PI / 2,
      h: [],
    });
  }
  return true;
}

/* A syringe has just hit the enemy e */
export function inject(s: Shot, e: Foe) {
  afflict(e, 'drowsy');
  const { p } = game;
  if (s.heal) {
    const before = p.hp;
    p.hp = min(p.mh, p.hp + s.heal);
    s.heal = 0;
    /* small amounts are only shown once they add up */
    p.dosed += p.hp - before;
    if (p.dosed >= SYRINGE.shown) {
      txt(p.x, p.y - 44, '+' + Math.floor(p.dosed), '#a8f0a0', 18);
      p.dosed %= 1;
    }
  }
  if (!s.splash) return;
  const { x, y } = e;
  game.splashes.push({ x, y, t: SPLASH });
  burst(x, y, 3, ['#8ff0c8', '#fff']);
  near(x, y, SYRINGE.splash, (o) => {
    if (o === e || hypot(o.x - x, o.y - y) >= SYRINGE.splash + o.r) return;
    afflict(o, 'drowsy');
    hit(o, s.d * SYRINGE.share, 'syringe', (o.x - x) * 0.5, (o.y - y) * 0.5);
  });
}

export function updateSplashes(dt: number) {
  for (const q of game.splashes) q.t = max(0, q.t - dt);
  game.splashes = game.splashes.filter((q) => q.t);
}
