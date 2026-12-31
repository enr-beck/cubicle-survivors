/* Special abilities: every character has one of their own, it recharges like the dodge roll. Values in src/data/abilities.ts,
   what seminars add in src/data/seminars.ts. */
import { abs, atan2, cos, floor, hypot, max, min, rnd, sin, TAU } from '../util.ts';
import { field } from '../canvas.ts';
import { WEAP } from '../data/weapons.ts';
import { texts } from '../i18n.ts';
import { isUnlocked } from '../save.ts';
import { sfx } from '../sound.ts';
import { durationFactor, game, rangeFactor, working } from '../state.ts';
import { hit, near, txt } from './combat.ts';
import { burst } from './debris.ts';
import { FADE, blow, hold } from './fan.ts';
import { mastered, skill } from './seminars.ts';
import { weaponLevel } from './variants.ts';
import { afflict } from './status.ts';
import type { Ability, AbilityId, Foe, WeaponId } from '../types.ts';

/* E, X on the controller, the button or the bot. It starts in the next time step. */
export function useAbility() {
  if (game.state === 'play' && game.p.ability.wait <= 0) game.p.ability.start = true;
}

export const abilitySpeed = () => (game.p.ability.left > 0 && skill(game.p.k as 'hero').speed) || 1;

/* Where the enemy e would rather go: to the waiting area or to the copy of the developer. stop: how close, null if to neither */
export function attraction(e: Foe) {
  const q = game.lounge || game.decoy,
    reach = game.lounge ? skill('receptionist').reach : mastered('developer')?.lure || 0;
  if (!q || hypot(q.x - e.x, q.y - e.y) >= reach) return null;
  return { x: q.x, y: q.y, stop: game.lounge ? skill('receptionist').seat : 10 };
}

/* Puddles all around with the values of the current ones */
function serveCoffee() {
  const { n, ring, dm, boss } = skill('barista'),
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
  const { reach, last, slowBoss } = skill('janitor');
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
  if (mastered('developer')) game.decoy = { x: p.x, y: p.y };
  burst(p.x, p.y, 10, ['#7fd4ff', '#fff']);
  Object.assign(p, {
    x: before.x,
    y: before.y,
    hp: max(p.hp, before.hp),
    inv: max(p.inv, skill('developer').inv),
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

/* Everyone within reach of the player. Guests of the queue only do what its head does. */
const nearby = (reach: number) =>
  game.foes.filter(
    (e) => !e.dead && !e.head && hypot(e.x - game.p.x, e.y - game.p.y) <= reach + e.r,
  );

/* All clips on the floor fly to the player */
function gather() {
  const { xp } = skill('intern');
  for (const q of game.gems) {
    if (!q.v || q.gathered) continue;
    q.gathered = true;
    q.v *= xp;
    q.go = max(q.go, 300);
  }
}

/* Every weapon is ready at once, and nothing is left of what the enemies have thrown */
function restart() {
  const { p } = game;
  for (const k in p.cd) p.cd[k as WeaponId] = 0;
  for (const q of [...game.ducks, ...game.typewriters]) q.cd = 0;
  const back = mastered('it')?.back;
  for (const b of game.bad) {
    burst(b.x, b.y, 3, ['#7ef0a8', '#fff']);
    if (back && b.by) hit(b.by, b.dm * back, 'restart');
  }
  game.bad = [];
}

/* Turns an enemy against the nearest other one, returns its direction and speed. They don't get to anything else. */
export function quarrel(e: Foe, a: number, v: number): [number, number] {
  const { reach, bite, pause } = skill('lead');
  e.tele = e.dash = 0;
  e.act = max(e.act, 0.5);
  let rival = null as Foe | null,
    least = reach;
  near(e.x, e.y, reach, (o) => {
    const d = hypot(o.x - e.x, o.y - e.y);
    if (o === e || o.f.boss || o.head || d >= least) return;
    least = d;
    rival = o;
  });
  /* the callback assigns it, which the type check does not see */
  const o = rival as Foe | null;
  if (!o) return [a, 0];
  if (least >= e.r + o.r) return [atan2(o.y - e.y, o.x - e.x), abs(v) || e.v];
  if (game.T >= (e.biteAt || 0)) {
    e.biteAt = game.T + pause;
    hit(o, o.mh * bite, 'quarrel', (o.x - e.x) * 2, (o.y - e.y) * 2);
  }
  return [a, 0];
}

function growVines() {
  const { reach, last, slowBoss } = skill('gardener');
  for (const e of nearby(reach)) {
    if (hold(e, last)) e.vines = true;
    else e.slow = max(e.slow, slowBoss);
  }
}

/* The strongest enemy near the player: a boss if there is one, otherwise the one with the most health */
function prioritise() {
  const rank = (e: Foe) => (e.f.boss ? 1e9 : 0) + e.hp;
  game.priority = nearby(skill('projectlead').reach)
    .filter((e) => !((e.under || 0) > 0))
    .reduce<Foe | null>((best, e) => (best && rank(best) >= rank(e) ? best : e), null);
}

/* Gusts in all directions with the damage of the current fan. They also freeze whoever has just thawed. */
function coolDown() {
  const { reach, last, push, n, slowBoss } = skill('technician');
  for (const e of nearby(reach)) {
    e.warmUntil = 0;
    if (e.f.boss) e.slow = max(e.slow, slowBoss);
  }
  blow(
    Array.from({ length: n }, (_, i) => (i / n) * TAU),
    {
      d: weaponLevel('fan', game.p.w.fan || 1)[1],
      R: reach,
      push,
      evo: true,
      freeze: last,
    },
  );
}

/* Is something with the radius r on the path of the eraser, which is so many pixels long? */
function onPath(q: { x: number; y: number; a: number }, long: number, x: number, y: number, r = 0) {
  const c = cos(q.a),
    s = sin(q.a),
    along = (x - q.x) * c + (y - q.y) * s;
  return (
    along > -r &&
    along < long + r &&
    abs((y - q.y) * c - (x - q.x) * s) < skill('designer').wide + r
  );
}

/* How far the eraser has come along its path, in pixels */
export const erased = () => {
  const { way, last } = skill('designer');
  return way * (1 - game.p.ability.left / last);
};

/* Whoever the eraser reaches is gone, bosses take several times the damage of the current pen */
function erase() {
  const q = game.eraser;
  if (!q) return;
  const { dm } = skill('designer'),
    far = erased();
  for (const e of [...game.foes]) {
    if (e.dead || e.head || q.h.has(e) || !onPath(q, far, e.x, e.y, e.r)) continue;
    q.h.add(e);
    /* far more than it has, so that nothing that weakens a hit can save it */
    hit(e, e.f.boss ? weaponLevel('pen', game.p.w.pen || 1)[0] * dm : e.mh * 10, 'eraser');
  }
  game.bad = game.bad.filter((b) => !onPath(q, far, b.x, b.y));
}

/* Whoever steps on the wet floor slides away from the player, except bosses */
function slideAway() {
  const q = game.slick;
  if (!q) return;
  const { reach, slide } = skill('cleaner');
  for (const e of game.foes) {
    if (e.dead || e.f.boss || e.head || hypot(e.x - q.x, e.y - q.y) > reach) continue;
    afflict(e, 'wet');
    const a = atan2(e.y - game.p.y, e.x - game.p.x);
    e.kx = cos(a) * slide;
    e.ky = sin(a) * slide;
  }
}

/* Sliding into furniture on the wet floor hurts. Returns whether that was the end of the enemy. */
export function slammed(e: Foe) {
  const o = mastered('cleaner');
  if (!o || !game.slick || game.T < (e.slamAt || 0) || hypot(e.kx, e.ky) < 100) return false;
  e.slamAt = game.T + o.pause;
  hit(e, weaponLevel('mop', game.p.w.mop || 1)[0] * o.dm, 'slam');
  return !!e.dead;
}

function writeSickNotes() {
  const { reach, last, heal } = skill('doctor'),
    { p } = game,
    n = min(p.mh - p.hp, p.mh * heal);
  p.hp += n;
  if (n >= 1) txt(p.x, p.y - 44, '+' + Math.round(n), '#a8f0a0', 22);
  if (mastered('doctor')) p.reserve = p.mh * heal - n;
  for (const e of nearby(reach)) e.drowsy = max(e.drowsy || 0, last);
}

/* Everyone in the picture */
function checkBags() {
  const [A, B] = field(),
    { p } = game;
  for (const e of game.foes)
    if (!e.dead && !e.head && abs(e.x - p.x) < A + e.r && abs(e.y - p.y) < B + e.r)
      e.dazzled = max(e.dazzled || 0, skill('guard').last);
}

/* Any weapon the player does not have, about as good as their best one but never promoted */
function openCase() {
  const { p } = game,
    all = (Object.keys(WEAP) as WeaponId[]).filter(
      (k) => !p.w[k] && (game.dailyRun || isUnlocked(WEAP[k])),
    ),
    draw = () => all.splice(floor(game.sampleRandom() * all.length), 1)[0],
    k = draw();
  if (!k) return;
  const level = min(5, max(skill('salesrep').least, ...Object.values(p.w)));
  /* update() then lets the player choose */
  if (mastered('salesrep') && all.length) {
    game.samples = { list: [k, draw()!], level };
    return;
  }
  p.sample = { k, level };
  p.cd[k] = 0;
  txt(p.x, p.y - 86, texts.weapons[k].name, '#7ef0e0', 20);
}

/* What the weapon has put down would stay around forever, because only the weapon itself moves it */
function closeCase() {
  const { p } = game;
  if (!p.sample) return;
  const { k } = p.sample;
  p.sample = null;
  if (k === 'duck') game.ducks = [];
  if (k === 'typewriter') game.typewriters = [];
  if (k === 'pen') game.ink = game.fills = [];
  if (k === 'flashlight') game.beams = [];
}

const START: Partial<Record<AbilityId, () => void>> = {
  barista: serveCoffee,
  janitor: lockUp,
  developer: undo,
  receptionist: () => (game.lounge = { x: game.p.x, y: game.p.y }),
  intern: gather,
  it: restart,
  apprentice: () => (game.p.hops = skill('apprentice').hops),
  gardener: growVines,
  projectlead: prioritise,
  technician: coolDown,
  designer: () => {
    const { x, y, dx, dy } = game.p,
      o = mastered('designer');
    game.eraser = { x, y, a: atan2(dy, dx), h: new Set() };
    if (o) game.strip = { x, y, a: atan2(dy, dx), t: o.stay };
  },
  cleaner: () => (game.slick = { x: game.p.x, y: game.p.y }),
  doctor: writeSickNotes,
  guard: checkBags,
  salesrep: openCase,
};

/* Is another pause of so many seconds over in this time step? */
function pulse(pause: number, dt: number) {
  if ((game.pulse -= dt) > 0) return false;
  game.pulse += pause;
  return true;
}

/* Whoever still sits there when the waiting area closes gets the bill */
function closeLounge() {
  const o = mastered('receptionist'),
    q = game.lounge;
  if (!q || !o) return;
  burst(q.x, q.y, 16, ['#ffd94a', '#d9695c', '#fff']);
  for (const e of [...game.foes])
    if (
      !e.dead &&
      !e.f.boss &&
      !e.head &&
      hypot(e.x - q.x, e.y - q.y) < skill('receptionist').seat + e.r + 20
    )
      hit(e, e.mh * o.bill, 'lounge');
}

/* Standing in an own puddle heals */
function sip(dt: number) {
  const o = mastered('barista'),
    { p } = game;
  if (o && game.pools.some((q) => hypot(p.x - q.x, (p.y + p.r * 0.6 - q.y) * 1.5) < q.r))
    p.hp = min(p.mh, p.hp + o.heal * dt);
}

/* Every dodge roll shoves enemies to the side on which they stand */
function barge() {
  const o = mastered('apprentice'),
    { p } = game;
  if (!o || !p.roll) return;
  const { x: dx, y: dy } = p.roll;
  for (const e of nearby(o.around)) {
    if (e.f.boss || e.shoved === p.rolled) continue;
    e.shoved = p.rolled;
    const side = (e.y - p.y) * dx - (e.x - p.x) * dy < 0 ? -1 : 1;
    e.kx = -dy * side * o.push * FADE;
    e.ky = dx * side * o.push * FADE;
  }
}

/* The vines poison whoever they hold */
function poison(dt: number) {
  const o = mastered('gardener');
  if (!o || !working('gardener') || !pulse(o.pause, dt)) return;
  const [, damage] = weaponLevel('plant', game.p.w.plant || 1);
  for (const e of [...game.foes])
    if (!e.dead && e.vines && (e.frozen || 0) > 0) hit(e, damage * o.poison, 'vines');
}

/* Whoever bumps into somebody while walking backwards gets hurt */
function stumble(dt: number) {
  const o = mastered('retiree');
  if (!o || !working('retiree') || !pulse(o.pause, dt)) return;
  for (const e of [...game.foes]) {
    if (e.dead || e.f.boss || e.head) continue;
    let bumped = false;
    near(e.x, e.y, e.r, (q) => {
      if (q !== e && hypot(q.x - e.x, q.y - e.y) < e.r + q.r) bumped = true;
      return !bumped;
    });
    if (bumped) hit(e, e.mh * o.bump, 'stumble');
  }
}

/* The erased path stays for a while and slows down whoever crosses it */
function updateStrip(dt: number) {
  const q = game.strip,
    o = mastered('designer');
  if (!q || !o) return;
  if ((q.t -= dt) <= 0) game.strip = null;
  for (const e of game.foes)
    if (!e.dead && !e.head && onPath(q, skill('designer').way, e.x, e.y, e.r))
      e.slow = max(e.slow, o.slow);
}

export function updateAbility(dt: number) {
  const { p } = game,
    { ability } = p,
    o: Ability = skill(p.k);
  if (o.back) {
    game.past.push({ x: p.x, y: p.y, hp: p.hp, T: game.T });
    while (game.past[0]!.T < game.T - o.back) game.past.shift();
  }
  ability.wait = max(0, ability.wait - dt);
  ability.left = max(0, ability.left - dt);
  erase();
  slideAway();
  if (game.priority?.dead) prioritise();
  sip(dt);
  barge();
  poison(dt);
  stumble(dt);
  updateStrip(dt);
  if (mastered('intern') && working('intern')) gather();
  if (!ability.left) {
    closeLounge();
    game.lounge = game.decoy = game.priority = game.eraser = game.slick = null;
    p.reserve = 0;
    closeCase();
  } else if (p.sample && p.w[p.sample.k]) closeCase();
  if (!ability.start) return;
  ability.start = false;
  ability.wait = o.every;
  ability.left = o.last;
  game.extended = game.pulse = 0;
  const { k } = p;
  START[k]?.();
  sfx(o.sound);
  txt(p.x, p.y - 62, texts.abilities[k].name, '#ffd94a', 20);
}
