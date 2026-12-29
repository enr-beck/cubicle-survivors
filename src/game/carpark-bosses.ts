/* Bosses of the car park at 12:00 and 15:00: the pay station, the tow truck and the parking attendant. The
   company car is in carpark.ts. */
import { abs, atan2, clamp, cos, hypot, max, min, random, rnd, sin, TAU } from '../util.ts';
import { ATTENDANT, PAYSTATION, WRECKER } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { hit, hurt, near, shoot } from './combat.ts';
import { carsAround, touches } from './carpark.ts';
import { burst } from './debris.ts';
import { solid } from './map.ts';
import type { Body, Block, Foe, Game, Hook, Point } from '../types.ts';

const talk = (e: Foe, text: string) => {
  e.say = text;
  e.sayT = 1.8;
};

/* The four sides of the toll gate: right, bottom, left, top */
type Direction = [number, number];
export const SIDES: Direction[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/* The side that stays open: the way out is clear of furniture and preferably does not lead to the boss */
function openSide(q: Point, e: Foe) {
  const { p } = game,
    way = PAYSTATION.gate.half + 50;
  const trouble = ([x, y]: Direction) => {
    let n = random() * 0.5;
    for (let d = 20; d <= way; d += 15) if (solid({ x: q.x + x * d, y: q.y + y * d, r: p.r })) n++;
    if ((e.x - q.x) * x + (e.y - q.y) * y > hypot(e.x - q.x, e.y - q.y) * 0.7) n += 5;
    return n;
  };
  const all = SIDES.map(trouble);
  return all.indexOf(min(...all));
}

/* The four arms, or three once it is closed. gate: only a rolling player gets through, see solid in map.ts. */
export const gateArms = ({ x, y, open }: Point & { open: number | null }): Block[] => {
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

function startGate(e: Foe) {
  const { p } = game;
  game.gate = { by: e, x: p.x, y: p.y, open: null, t: PAYSTATION.gate.warn, coin: 0, n: 0 };
  sfx('creak');
}

function updateGate(dt: number) {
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
    at = (v: number, m: number) => m + (aimed ? clamp(v - m, -room, room) : rnd(-room, room));
  game.coins.push({ x: at(p.x, q.x), y: at(p.y, q.y), t: coin.warn });
}

function updateCoins(dt: number) {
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
export function paystationAttack(e: Foe, a: number) {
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

/* How far the hook flies: up to the first piece of furniture or towed car. Right next to the truck nothing stops it. */
function hookReach(e: Foe, a: number) {
  const { clear, length } = WRECKER.hook;
  for (let d = clear; d < length; d += 12)
    if (solid({ x: e.x + cos(a) * d, y: e.y + sin(a) * d, r: 8 })) return { len: d, stuck: true };
  return { len: length, stuck: false };
}

/* d: how far out the hook is */
export const hookTip = ({ x, y, hook: { a, d } }: Point & { hook: Hook }) => ({
  x: x + cos(a) * d,
  y: y + sin(a) * d,
});

const throwHook = (e: Foe, a: number) => {
  e.hook = {
    a,
    ...hookReach(e, a),
    t: WRECKER.hook.warn,
    d: 0,
    wait: 0,
    back: false,
    hits: new Set(),
  };
};

/* Drags the player along. Returns whether they have arrived. */
function drag(e: Foe, dt: number) {
  const { pull } = WRECKER,
    { p } = game,
    q = e.hook!,
    d = hypot(p.x - e.x, p.y - e.y) || 1,
    way = min(pull.v * dt, max(0, d - pull.stop));
  p.x += ((e.x - p.x) / d) * way;
  p.y += ((e.y - p.y) / d) * way;
  q.a = atan2(p.y - e.y, p.x - e.x);
  q.d = d - way;
  q.held! += dt;
  return q.d <= pull.stop + 1;
}

function updateHook(e: Foe, a: number, dt: number) {
  const { hook, pull, slam } = WRECKER,
    { p } = game,
    q = e.hook!;
  if (q.t > 0) {
    if ((q.t -= dt) <= 0) sfx('whip');
    return;
  }
  if (q.wait > 0) {
    q.wait -= dt;
    return;
  }
  if (p.hooked === e) {
    const arrived = drag(e, dt);
    /* caught on something on the way */
    if (!arrived && q.held! < pull.last) return;
    p.hooked = null;
    if (!arrived) return;
    e.hook = null;
    e.hooks = 0;
    e.slam = slam.warn;
    talk(e, texts.wreckerTalk.slam);
    return;
  }
  if (q.back) {
    if ((q.d -= hook.back * dt) > 0) return;
    e.hook = null;
    if (--e.hooks! > 0) throwHook(e, a);
    else e.act = WRECKER.rest;
    return;
  }
  q.d = min(q.len, q.d + hook.v * dt);
  const tip = hookTip(e as Foe & { hook: Hook });
  near(tip.x, tip.y, hook.r, (o) => {
    if (o.f.boss || o.f.fly || q.hits.has(o) || hypot(o.x - tip.x, o.y - tip.y) > o.r + hook.r)
      return;
    q.hits.add(o);
    hit(o, hook.foeDm, 'hook', cos(q.a) * 200, sin(q.a) * 200);
  });
  if (!p.roll && !(p.inv > 0) && !p.hooked && hypot(p.x - tip.x, p.y - tip.y) < p.r + hook.r) {
    p.hooked = e;
    Object.assign(q, { back: true, held: 0 });
    sfx('clamp');
    hurt(hook.dm);
  } else if (q.d >= q.len) {
    q.back = true;
    if (!q.stuck) return;
    q.wait = hook.stuck;
    burst(tip.x, tip.y, 8, ['#ffd94a', '#fff3b0', '#c7d0dc']);
    sfx('clunk');
  }
}

function scatterNuts(x: number, y: number, n: number) {
  const { v, dm } = WRECKER.nut,
    from = random() * TAU;
  for (let i = 0; i < n; i++) shoot('nut', x, y, from + (i / n) * TAU, v, dm);
}

function crash(e: Foe) {
  const { r, dm, foeDm, nuts } = WRECKER.slam,
    { p } = game;
  sfx('boom');
  game.shake = max(game.shake, 9);
  burst(e.x, e.y, 26, ['#ffd94a', '#fff3b0', '#c7d0dc', '#4b4562']);
  near(e.x, e.y, r, (o) => {
    if (!o.f.boss && !o.f.fly && hypot(o.x - e.x, o.y - e.y) < r + o.r * 0.5)
      hit(o, foeDm, 'hook', (o.x - e.x) * 3, (o.y - e.y) * 3);
  });
  scatterNuts(e.x, e.y, nuts);
  if (!p.roll && hypot(p.x - e.x, p.y - e.y) < r + p.r * 0.5) hurt(dm);
}

/* a is the direction to the player. Returns false while the truck stands still. */
export function wreckerAttack(e: Foe, a: number, dt: number) {
  const { hook, cars, fan, nut, rest } = WRECKER,
    { p } = game;
  if ((e.slam || 0) > 0) {
    if ((e.slam! -= dt) <= 0) {
      e.act = rest;
      crash(e);
    }
    return false;
  }
  if (e.hook) {
    updateHook(e, a, dt);
    return false;
  }
  if ((e.drops || 0) > 0 && (e.next! -= dt) <= 0) {
    e.next = cars.every;
    const ahead = --e.drops! % 2 ? cars.ahead : 0,
      /* moves out of the furniture */
      q = { x: p.x + p.dx * ahead, y: p.y + p.dy * ahead, r: 34 };
    solid(q);
    game.towed.push({ x: q.x, y: q.y + cars.h / 2, t: cars.warn, look: e.drops! % 3 });
  }
  if (e.act > 0) return !((e.drops || 0) > 0);
  if (++e.n % 2 === 0) {
    for (let i = 0; i < fan.n; i++)
      shoot('nut', e.x, e.y, a + (i - (fan.n - 1) / 2) * fan.spread, fan.v, nut.dm);
    sfx('cards');
    e.act = fan.rest;
    return true;
  }
  if (e.n % 4 === 1) {
    e.hooks = hook.count;
    throwHook(e, a);
    talk(e, texts.wreckerTalk.hook);
    sfx('rattle');
  } else {
    e.drops = cars.count;
    e.next = 0;
    e.act = cars.every * (cars.count - 1) + cars.warn + rest * 0.6;
    talk(e, texts.wreckerTalk.cars);
    sfx('honk');
  }
  return false;
}

/* x and y are at the bottom of a towed car, like for the furniture */
export const towedMiddle = (q: Point) => q.y - WRECKER.cars.h / 2;

function updateTowed(dt: number) {
  const { last, w, h, dm, foeDm, nuts } = WRECKER.cars,
    { p } = game,
    scrap = (q: Game['towed'][number]) => {
      q.t = -Infinity;
      burst(q.x, towedMiddle(q), 14, ['#4b4562', '#c7d0dc', '#ff9a3c', '#bfe3f2']);
    },
    traffic = game.towed.length ? carsAround(p).filter((o) => o.v > 60) : [];
  for (const q of game.towed) {
    const before = q.t,
      y = towedMiddle(q);
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) {
      const under = (o: Body) => hypot(o.x - q.x, o.y - y) < w + o.r * 0.5;
      sfx('thud');
      game.shake = max(game.shake, 4);
      /* crushes the one that already stands there */
      for (const o of game.towed)
        if (o !== q && o.t <= 0 && hypot(o.x - q.x, o.y - q.y) < w * 2) scrap(o);
      near(q.x, y, w, (e) => {
        if (!e.f.boss && !e.f.fly && under(e)) hit(e, foeDm, 'towed');
      });
      scatterNuts(q.x, y, nuts);
      if (!p.roll && under(p)) hurt(dm);
      if (game.state !== 'play') return;
    }
    /* the traffic does not wait */
    if (q.t > -Infinity && traffic.some((o) => touches(o, { x: q.x, y, r: w }))) scrap(q);
    if (q.t > -last) game.blocks.push({ x: q.x, y: q.y, w, h });
    else if (q.t > -Infinity) scrap(q);
  }
  game.towed = game.towed.filter((q) => q.t > -last);
}

/* Wheel clamps fly to their spot, lie there and hold on to the first one who steps on them */
function updateClamps(dt: number) {
  const { r, last, hold } = ATTENDANT.clamp,
    { p } = game;
  if (p.clamped > 0) p.clamped -= dt;
  for (const q of game.clamps) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) sfx('thud');
    const on = (o: Body) => hypot(o.x - q.x, o.y + o.r * 0.6 - q.y) < r + o.r * 0.5;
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
function updateNoStopping(dt: number) {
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

export const towX = (q: Game['tows'][number]) =>
  q.x + q.dir * (max(0, -q.t) * ATTENDANT.tow.v - ATTENDANT.tow.away);

function updateTows(dt: number) {
  const { w, h, away, v, dm, foeDm } = ATTENDANT.tow,
    { p } = game;
  for (const q of game.tows) {
    const before = q.t;
    q.t -= dt;
    if (q.t > 0) continue;
    if (before > 0) sfx('honk');
    const x = towX(q),
      touches = (o: Body) =>
        hypot(max(0, abs(o.x - x) - w), max(0, abs(o.y - q.y) - h)) < o.r * 0.8;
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
export function attendantAttack(e: Foe, dt: number) {
  const { clamp: clamps, stop, tow } = ATTENDANT,
    { p } = game;
  if ((e.tows || 0) > 0 && (e.next! -= dt) <= 0) {
    e.tows!--;
    e.next = tow.every;
    game.tows.push({ x: p.x, y: p.y, dir: random() < 0.5 ? -1 : 1, t: tow.warn });
  }
  if (e.act > 0) return !((e.tows || 0) > 0) && !((game.noStopping?.t || 0) > 0);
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
export function updateCarparkBosses(dt: number) {
  updateGate(dt);
  updateCoins(dt);
  if (game.state !== 'play') return;
  updateTowed(dt);
  if (game.state !== 'play') return;
  updateClamps(dt);
  if (game.state === 'play') updateNoStopping(dt);
  if (game.state === 'play') updateTows(dt);
}
