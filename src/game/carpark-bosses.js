/* Bosses of the car park at 12:00 and 15:00: the pay station and the parking attendant. The company car is in
   carpark.js. */
import { abs, clamp, cos, hypot, max, min, random, rnd, sin, TAU } from '../util.js';
import { ATTENDANT, PAYSTATION } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { hit, hurt, near, shoot } from './combat.js';
import { burst } from './debris.js';
import { solid } from './map.js';

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* The four sides of the toll gate: right, bottom, left, top */
export const SIDES = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/* The side that stays open: the way out is clear of furniture and preferably does not lead to the boss */
function openSide(q, e) {
  const { p } = game,
    way = PAYSTATION.gate.half + 50;
  const trouble = ([x, y]) => {
    let n = random() * 0.5;
    for (let d = 20; d <= way; d += 15) if (solid({ x: q.x + x * d, y: q.y + y * d, r: p.r })) n++;
    if ((e.x - q.x) * x + (e.y - q.y) * y > hypot(e.x - q.x, e.y - q.y) * 0.7) n += 5;
    return n;
  };
  const all = SIDES.map(trouble);
  return all.indexOf(min(...all));
}

/* The four arms, or three once it is closed. gate: only a rolling player gets through, see solid in map.js. */
export const gateArms = ({ x, y, open }) => {
  const { half, thick } = PAYSTATION.gate;
  return SIDES.flatMap(([u, v], i) =>
    i === open
      ? []
      : [
          {
            x: x + u * half,
            y: y + v * half + (u ? half : thick),
            w: u ? thick : half,
            h: (u ? half : thick) * 2,
            gate: true,
            upright: !!u,
          },
        ],
  );
};

function startGate(e) {
  const { p } = game;
  game.gate = { by: e, x: p.x, y: p.y, open: null, t: PAYSTATION.gate.warn, coin: 0, n: 0 };
  sfx('creak');
}

function updateGate(dt) {
  const q = game.gate,
    { gate, coin } = PAYSTATION,
    { p } = game;
  if (!q) return;
  const before = q.t;
  q.t -= dt;
  if (q.t > 0) {
    /* follows the player at first, then it stays where it is and shows its way out */
    if (q.t > gate.fixed) Object.assign(q, { x: p.x, y: p.y });
    else q.open ??= openSide(q, q.by);
    return;
  }
  if (before > 0) sfx('thud');
  if (q.t <= -gate.last) {
    game.gate = null;
    return;
  }
  game.blocks.push(...gateArms(q));
  /* The last coin lands before the arms open */
  if ((q.coin -= dt) > 0 || q.t < coin.warn - gate.last) return;
  q.coin = coin.every;
  /* every other coin falls where the player is, always inside */
  const room = gate.half - coin.r,
    aimed = q.n++ % 2 === 0,
    at = (v, m) => m + (aimed ? clamp(v - m, -room, room) : rnd(-room, room));
  game.coins.push({ x: at(p.x, q.x), y: at(p.y, q.y), t: coin.warn });
}

function updateCoins(dt) {
  const { r, dm, foeDm, last } = PAYSTATION.coin,
    { p } = game;
  for (const q of game.coins) {
    const before = q.t;
    q.t -= dt;
    if (before <= 0 || q.t > 0) continue;
    sfx('coin');
    burst(q.x, q.y, 6, ['#ffd94a', '#fff3b0', '#c98f2c']);
    near(q.x, q.y, r, (e) => {
      if (!e.f.boss && hypot(e.x - q.x, e.y - q.y) < r + e.r * 0.5) hit(e, foeDm, 'coin');
    });
    if (hypot(p.x - q.x, p.y - q.y) < r + p.r * 0.5) hurt(dm);
    if (game.state !== 'play') return;
  }
  game.coins = game.coins.filter((q) => q.t > -last);
}

/* a is the direction to the player. Returns false while it stands still. */
export function paystationAttack(e, a) {
  const { gate, fan } = PAYSTATION;
  if (e.act > 0) return game.gate?.by !== e;
  /* there can be a second one because of stress, but only ever one gate */
  if (++e.n % 3 === 2 && !game.gate) {
    startGate(e);
    e.act = gate.warn + gate.last + 0.9;
    talk(e, texts.paystationTalk);
    return false;
  }
  for (let i = 0; i < fan.n; i++)
    shoot('stub', e.x, e.y, a + (i - (fan.n - 1) / 2) * fan.spread, fan.v, fan.dm);
  sfx('cards');
  e.act = fan.rest;
  return true;
}

/* Wheel clamps fly to their spot, lie there and hold on to the first one who steps on them */
function updateClamps(dt) {
  const { r, last, hold } = ATTENDANT.clamp,
    { p } = game;
  if (p.clamped > 0) p.clamped -= dt;
  for (const q of game.clamps) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) sfx('thud');
    const on = (o) => hypot(o.x - q.x, o.y + o.r * 0.6 - q.y) < r + o.r * 0.5;
    if (!p.roll && !(p.clamped > 0) && on(p)) {
      p.clamped = hold;
      p.slow = max(p.slow, hold);
      q.t = -last;
      sfx('clamp');
      continue;
    }
    near(q.x, q.y, r, (e) => {
      if (e.f.boss || e.f.fly || q.t <= -last || !on(e)) return;
      e.slow = max(e.slow, hold);
      q.t = -last;
    });
  }
  game.clamps = game.clamps.filter((q) => q.t > -last);
}

/* No stopping: it only counts whether the player steers, so nobody gets hurt for being stuck on something */
function updateNoStopping(dt) {
  const q = game.noStopping,
    { last, still, dm } = ATTENDANT.stop,
    { p } = game;
  if (!q) return;
  const before = q.t;
  q.t -= dt;
  if (q.t > 0) return;
  if (before > 0) sfx('whistle');
  if (q.t <= -last) {
    game.noStopping = null;
    return;
  }
  q.still = p.walk > 0 || p.roll ? 0 : q.still + dt;
  if (q.still < still) return;
  q.still = 0;
  sfx('whistle');
  hurt(dm);
}

export const towX = (q) => q.x + q.dir * (max(0, -q.t) * ATTENDANT.tow.v - ATTENDANT.tow.away);

function updateTows(dt) {
  const { w, h, away, v, dm, foeDm } = ATTENDANT.tow,
    { p } = game;
  for (const q of game.tows) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) sfx('honk');
    const x = towX(q),
      touches = (o) => hypot(max(0, abs(o.x - x) - w), max(0, abs(o.y - q.y) - h)) < o.r * 0.8;
    near(x, q.y, w, (e) => {
      if (e.f.fly || e.f.boss || (e.carUntil || 0) > game.T || !touches(e)) return;
      e.carUntil = game.T + 0.6;
      hit(e, foeDm, 'tow', q.dir * 460, (e.y < q.y ? -1 : 1) * 260);
    });
    /* clears away the wheel clamps on its way */
    game.clamps = game.clamps.filter((o) => o.t > 0 || abs(o.x - x) > w || abs(o.y - q.y) > h + 10);
    if (q.hit || p.roll || !touches(p)) continue;
    q.hit = true;
    hurt(dm);
    if (game.state !== 'play') return;
  }
  game.tows = game.tows.filter((q) => -q.t * v < away * 2);
}

/* Returns false while standing still */
export function attendantAttack(e, dt) {
  const { clamp: clamps, stop, tow } = ATTENDANT,
    { p } = game;
  if (e.tows > 0 && (e.next -= dt) <= 0) {
    e.tows--;
    e.next = tow.every;
    game.tows.push({ x: p.x, y: p.y, dir: random() < 0.5 ? -1 : 1, t: tow.warn });
  }
  if (e.act > 0) return !(e.tows > 0) && !(game.noStopping?.t > 0);
  const m = ++e.n % 3;
  if (m === 1) {
    /* one right at the player's feet, the others around them */
    const from = random() * TAU;
    for (let i = 0; i < clamps.n; i++) {
      const a = from + (i / (clamps.n - 1)) * TAU,
        d = i ? rnd(...clamps.away) : 0;
      game.clamps.push({
        x: p.x + cos(a) * d,
        y: p.y + p.r * 0.6 + sin(a) * d * 0.8,
        t: clamps.fly,
        from: { x: e.x, y: e.y },
      });
    }
    talk(e, texts.attendantTalk.clamp);
    e.act = clamps.rest;
  } else if (m === 2) {
    if (!game.noStopping) {
      game.noStopping = { t: stop.warn, still: 0 };
      sfx('whistle');
      talk(e, texts.attendantTalk.stop);
    }
    e.act = stop.warn + stop.last + stop.rest;
  } else {
    e.tows = tow.runs;
    e.next = 0;
    talk(e, texts.attendantTalk.tow);
    e.act = tow.every * (tow.runs - 1) + tow.warn + (tow.away * 2) / tow.v + tow.rest;
  }
  return false;
}

/* Runs after updateCarpark, which collects the obstacles anew */
export function updateCarparkBosses(dt) {
  updateGate(dt);
  updateCoins(dt);
  updateClamps(dt);
  if (game.state === 'play') updateNoStopping(dt);
  if (game.state === 'play') updateTows(dt);
}
