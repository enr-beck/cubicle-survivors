/* Special abilities: every character has one of their own, it recharges like the dodge roll. Values in src/data/abilities.ts. */
import { cos, hypot, max, rnd, sin, TAU } from '../util.ts';
import { ABILITIES, abilityOf } from '../data/abilities.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { durationFactor, game, rangeFactor } from '../state.ts';
import { txt } from './combat.ts';
import { burst } from './debris.ts';
import { hold } from './fan.ts';
import { weaponLevel } from './variants.ts';
import type { AbilityId, Foe } from '../types.ts';

/* E, X on the controller, the button or the bot. It starts in the next time step. */
export function useAbility() {
  if (game.state === 'play' && abilityOf(game.p.k) && game.p.ability.wait <= 0)
    game.p.ability.start = true;
}

export const abilitySpeed = () => (game.p.ability.left > 0 && abilityOf(game.p.k)?.speed) || 1;

/* The waiting area if the enemy e hears about it, otherwise null */
export function waitingArea(e: Foe) {
  const q = game.lounge;
  return q && hypot(q.x - e.x, q.y - e.y) < ABILITIES.receptionist.reach ? q : null;
}

/* Puddles all around with the values of the current ones */
function serveCoffee() {
  const { n, ring, dm, boss } = ABILITIES.barista,
    { p } = game,
    s = weaponLevel('spill', p.w.spill || 1),
    r = s[1] * rangeFactor(),
    t = s[3]! * durationFactor(),
    turn = rnd(0, TAU);
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU;
    game.pools.push({
      x: p.x + cos(a) * ring,
      y: p.y + sin(a) * ring,
      r,
      R: r,
      d: s[2]! * dm,
      boss,
      t,
      n: t,
      tick: 0,
      slow: true,
      a: rnd(0, 6),
    });
  }
}

/* No new enemies while the doors are locked, see schedule(), and those nearby can't move */
function lockUp() {
  const { reach, last, slowBoss } = ABILITIES.janitor;
  for (const e of game.foes) {
    if (e.dead || hypot(e.x - game.p.x, e.y - game.p.y) > reach) continue;
    if (hold(e, last)) e.locked = true;
    else if (e.f.boss) e.slow = max(e.slow, slowBoss);
  }
}

/* Back to where the player was. Health only ever gets better. */
function undo() {
  const { p, past } = game,
    before = past[0];
  if (!before) return;
  burst(p.x, p.y, 10, ['#7fd4ff', '#fff']);
  Object.assign(p, {
    x: before.x,
    y: before.y,
    hp: max(p.hp, before.hp),
    inv: max(p.inv, ABILITIES.developer.inv),
    slow: 0,
    tied: 0,
    clamped: 0,
    hooked: null,
    door: null,
    roll: null,
    glide: null,
  });
  burst(p.x, p.y, 10, ['#7fd4ff', '#fff']);
  game.past = [];
}

const START: Partial<Record<AbilityId, () => void>> = {
  barista: serveCoffee,
  janitor: lockUp,
  developer: undo,
  receptionist: () => (game.lounge = { x: game.p.x, y: game.p.y }),
};

export function updateAbility(dt: number) {
  const { p } = game,
    { ability } = p,
    o = abilityOf(p.k);
  if (!o) return;
  if (o.back) {
    game.past.push({ x: p.x, y: p.y, hp: p.hp, T: game.T });
    while (game.past[0]!.T < game.T - o.back) game.past.shift();
  }
  ability.wait = max(0, ability.wait - dt);
  ability.left = max(0, ability.left - dt);
  if (!ability.left) game.lounge = null;
  if (!ability.start) return;
  ability.start = false;
  ability.wait = o.every;
  ability.left = o.last;
  const k = p.k as AbilityId;
  START[k]?.();
  sfx(o.sound);
  txt(p.x, p.y - 62, texts.abilities[k].name, '#ffd94a', 20);
}
