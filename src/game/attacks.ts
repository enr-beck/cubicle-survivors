/* Attacks of the weapons. */
import { TAU, min, abs, sin, cos, atan2, hypot, PI, rnd, pick } from '../util.ts';
import { field } from '../canvas.ts';
import { GAZE } from '../data/foes.ts';
import { BELL, STICKY, SYRINGE } from '../data/weapons.ts';
import { sfx } from '../sound.ts';
import {
  fromGear,
  demand,
  mulC,
  durationFactor,
  rangeFactor,
  sizeFactor,
  extraShots,
  game,
  armed,
  working,
} from '../state.ts';
import { skill } from './seminars.ts';
import { variantOf, weaponLevel, weaponPause } from './variants.ts';
import { dazzles, mugReach, nthUse, special, swing } from './specials.ts';
import { solid } from './map.ts';
import { near, target, hit } from './combat.ts';
import { afflict } from './status.ts';
import { throwNote, untagged } from './sticky.ts';
import { blow } from './fan.ts';
import { huntDucks } from './duck.ts';
import { paintTrail } from './paint.ts';
import { swingMop } from './mop.ts';
import { throwBell } from './bell.ts';
import { throwSyringes } from './syringe.ts';
import { shine } from './flashlight.ts';
import { typeLetters } from './typewriter.ts';
import { muzzleFlash } from './debris.ts';
import type { WeaponId } from '../types.ts';

export function fire(dt: number) {
  const size = sizeFactor();
  const load =
      dt *
      (game.p.watched > 0 ? GAZE.reload : 1) *
      (demand('load') ?? 1) *
      (working('student') ? skill('student').load : 1) *
      (working('it') ? skill('it').load : 1),
    weapons = armed();
  for (const id in weapons) {
    const k = id as WeaponId,
      L = weapons[k]! - 1,
      s = weaponLevel(k, L + 1),
      variant = variantOf(k),
      evo = L === 5,
      /* the picture grows with the size of the variant */
      drawn = variant.times?.size || 1;
    game.p.cd[k] = (game.p.cd[k] ?? 0.3) - load;
    if (k === 'mugs') {
      const big = variant.size || 1;
      swing(dt);
      const reach = mugReach(s[2]);
      game.p.spin += dt * s[3];
      for (let i = 0; i < s[0]; i++) {
        const a = game.p.spin + (i / s[0]) * TAU,
          x = game.p.x + cos(a) * reach,
          y = game.p.y + sin(a) * reach;
        near(x, y, 16 * big, (e) => {
          if (e.cup <= 0 && hypot(e.x - x, e.y - y) < e.r + 15 * big) {
            e.cup = 0.42;
            hit(e, s[1], k, cos(a) * 130, sin(a) * 130);
          }
        });
      }
      continue;
    }
    if (k === 'laser') {
      game.p.las += dt * 3.2;
      if (evo) game.p.lasT = 1;
      if (game.p.lasT > 0) {
        game.p.lasT -= dt;
        const R = s[2] * rangeFactor(),
          dazzling = dazzles();
        for (let i = 0; i < s[0]; i++) {
          const a = game.p.las + (i / s[0]) * TAU,
            c = cos(a),
            q = sin(a);
          near(game.p.x, game.p.y, R, (e) => {
            if ((e.las || 0) > game.T) return;
            const x = e.x - game.p.x,
              y = e.y - game.p.y,
              l = x * c + y * q;
            if (l > 0 && l < R + e.r && abs(y * c - x * q) < e.r + 6) {
              e.las = game.T + 0.25;
              if (dazzling) afflict(e, 'confused');
              hit(e, s[1], k, c * 45, q * 45);
            }
          });
        }
      } else if (game.p.cd[k] <= 0) {
        game.p.lasT = s[3] * durationFactor();
        game.p.cd[k] = game.p.lasT + weaponPause(k) * mulC();
      }
      continue;
    }
    if (k === 'duck') {
      huntDucks(dt, load, s, { ...variant, evo });
      continue;
    }
    if (k === 'pen') {
      paintTrail(dt, s, evo);
      continue;
    }
    if (k === 'flashlight') {
      shine(dt, s);
      continue;
    }
    if (k === 'typewriter') {
      typeLetters(dt, load, s, { ...variant, evo });
      continue;
    }
    if (game.p.cd[k] > 0) continue;
    if (k === 'stapler') {
      const e = target();
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      const a = atan2(e.y - game.p.y, e.x - game.p.x);
      const n = s[0] + extraShots(k);
      for (let i = 0; i < n; i++) {
        const b = a + (i - (n - 1) / 2) * 0.13;
        game.shots.push({
          k: 'staple',
          src: k,
          x: game.p.x,
          y: game.p.y - 8,
          vx: cos(b) * 540,
          vy: sin(b) * 540,
          d: s[1],
          pc: s[3] + fromGear('pierce'),
          pins: nthUse(k),
          t: 1.1,
          r: 7 * size * (variant.size || 1),
          size: size * (variant.size || 1),
          rot: b + PI / 2,
          h: [],
        });
      }
      muzzleFlash(k, [a]);
      sfx('shot');
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'punch') {
      const a = atan2(game.p.dy, game.p.dx);
      for (let i = 0; i < s[0]; i++) {
        const wide = 0.5 * (variant.spread || 1),
          b =
            evo || variant.circle
              ? (i / s[0]) * TAU + (evo ? game.p.spin : a)
              : a + rnd(-wide, wide),
          v = rnd(330, 500) * (variant.flight || 1);
        game.shots.push({
          k: 'dot',
          c: pick(['#ffd94a', '#ff9dae', '#fff', '#9fe0d0']),
          src: k,
          x: game.p.x,
          y: game.p.y - 6,
          vx: cos(b) * v,
          vy: sin(b) * v,
          d: s[1],
          pc: s[3],
          t: rnd(0.4, 0.62),
          r: 6 * size,
          size,
          rot: 0,
          h: [],
        });
      }
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'spill') {
      for (let i = 0; i < s[0]; i++) {
        const [a, b] = field(),
          c = game.foes.filter(
            (e) => abs(e.x - game.p.x) < min(a, 330) && abs(e.y - game.p.y) < min(b, 330),
          ),
          e = c.length ? pick(c) : { x: game.p.x + rnd(-150, 150), y: game.p.y + rnd(-150, 150) };
        game.pools.push({
          x: e.x,
          y: e.y,
          r: s[1] * rangeFactor(),
          d: s[2],
          t: s[3] * durationFactor(),
          n: s[3] * durationFactor(),
          tick: 0,
          slow: evo,
          R: s[1] * rangeFactor(),
          a: rnd(0, 6),
        });
      }
      game.p.cd[k] = weaponPause(k) * mulC();
    }
    if (k === 'chair') {
      const fast = variant.speed || 1;
      for (let i = 0; i < s[0]; i++) {
        const e = game.foes.length ? pick(game.foes) : null,
          a = e ? atan2(e.y - game.p.y, e.x - game.p.x) : rnd(0, TAU);
        game.chairs.push({
          x: game.p.x,
          y: game.p.y,
          vx: cos(a) * 390 * fast,
          vy: sin(a) * 390 * fast,
          d: s[1],
          b: s[2] + fromGear('pierce'),
          gain: s[1] * (special(k)?.gain || 0),
          evo,
          r: s[3] * size,
          size: size * drawn,
          t: 6,
          rot: 0,
          h: new Map(),
        });
      }
      game.p.cd[k] = weaponPause(k) * mulC();
    }
    if (k === 'rubberband') {
      const c = game.foes
        .filter((e) => (e.x - game.p.x) ** 2 + (e.y - game.p.y) ** 2 < 230400)
        .sort(
          (a, b) =>
            (a.x - game.p.x) ** 2 +
            (a.y - game.p.y) ** 2 -
            (b.x - game.p.x) ** 2 -
            (b.y - game.p.y) ** 2,
        );
      if (!c.length) {
        game.p.cd[k] = 0.1;
        continue;
      }
      for (let i = 0; i < s[0] + extraShots(k); i++)
        game.bands.push({
          x: game.p.x,
          y: game.p.y - 8,
          e: c[i % c.length]!,
          d: s[1],
          j: s[2] + fromGear('pierce'),
          h: [],
          t: 4,
          px: game.p.x,
          py: game.p.y,
          rot: rnd(0, 6),
        });
      sfx('shot');
      game.p.cd[k] = s[3] * mulC();
    }
    if (k === 'plant') {
      const a0 = rnd(0, TAU);
      for (let i = 0; i < s[0]; i++) {
        const a = a0 + (i / s[0]) * TAU,
          w = evo ? rnd(85, 120) : rnd(50, 85),
          q = {
            x: game.p.x + cos(a) * w,
            y: game.p.y + sin(a) * w,
            r: 14,
            R: s[2] * rangeFactor(),
            d: s[1],
            t: s[3] * durationFactor(),
            tick: rnd(0.1, 0.5),
            targets: s[4],
            evo,
            bite: 0,
            born: game.T,
          };
        solid(q);
        game.plants.push(q);
      }
      game.p.cd[k] = weaponPause(k, s[3]) * mulC();
    }
    if (k === 'blaster') {
      const dart = (a: number) =>
        game.shots.push({
          k: 'dart',
          src: k,
          x: game.p.x + cos(a) * 14,
          y: game.p.y - 8 + sin(a) * 14,
          vx: cos(a) * 600,
          vy: sin(a) * 600,
          d: s[1],
          pc: 0,
          bounce: s[3],
          litter: evo,
          t: evo ? 0.5 : 0.8,
          r: 8 * size,
          size,
          rot: a + PI / 2,
          h: [],
        });
      if (evo) {
        const n = (s[0] + extraShots(k)) * (nthUse(k) ? special(k)!.times : 1);
        game.p.salvo += 0.37;
        const angles = Array.from({ length: n }, (_, i) => game.p.salvo + (i / n) * TAU);
        angles.forEach(dart);
        muzzleFlash(k, angles);
        game.p.cd[k] = s[2] * mulC();
      } else {
        /* The darts of a burst follow each other quickly, each in the current walking direction */
        if (game.p.salvo <= 0)
          game.p.salvo = (s[0] + extraShots(k)) * (nthUse(k) ? special(k)!.times : 1);
        const e = variant.aims && target(),
          a =
            (e ? atan2(e.y - game.p.y, e.x - game.p.x) : atan2(game.p.dy, game.p.dx)) +
            rnd(-0.07, 0.07);
        dart(a);
        muzzleFlash(k, [a]);
        game.p.cd[k] = --game.p.salvo > 0 ? 0.06 : s[2] * mulC();
      }
      sfx('shot');
    }
    if (k === 'briefcase') {
      const e = target();
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      /* The first one flies to the nearest enemy, the others are spread evenly in a circle */
      const a = atan2(e.y - game.p.y, e.x - game.p.x);
      for (let i = 0; i < s[0]; i++)
        game.cases.push({
          x: game.p.x,
          y: game.p.y,
          a: a + (i / s[0]) * TAU,
          d: s[1],
          reach: s[3],
          r: s[4] * size,
          size: size * drawn,
          evo,
          t: 0,
          back: false,
          rot: 0,
          h: new Map(),
        });
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'sticky') {
      /* every note to another enemy, first to those without one */
      const c = untagged(game.p.x, game.p.y, STICKY.range),
        e = target(STICKY.range);
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      for (let i = 0; i < s[0]; i++)
        throwNote(game.p.x, game.p.y - 8, c.length ? c[i % c.length]! : e, {
          d: s[1],
          R: s[3] * rangeFactor(),
          spread: evo,
          fuse: variant.fuse,
        });
      sfx('shot');
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'fan') {
      const R = s[3] * rangeFactor(),
        e = target(R + 60);
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      /* The first gust blows at the nearest enemy, the others are spread evenly in a circle */
      const a = atan2(e.y - game.p.y, e.x - game.p.x);
      blow(
        Array.from({ length: s[0] }, (_, i) => a + (i / s[0]) * TAU),
        {
          d: s[1],
          R,
          push: s[4],
          evo,
          freeze: evo ? special(k)?.evo : nthUse(k) ? special(k)!.freeze : 0,
        },
      );
      sfx('gust');
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'mop') {
      const R = s[2] * rangeFactor(),
        e = target(R + 40);
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      swingMop(atan2(e.y - game.p.y, e.x - game.p.x), {
        d: s[0],
        R,
        push: s[3],
        evo,
        round: evo || nthUse(k),
        wet: special(k)?.wet,
      });
      sfx('swish');
      game.p.cd[k] = s[1] * mulC();
    }
    if (k === 'bell') {
      const e = target();
      if (!e) {
        game.p.cd[k] = 0.1;
        continue;
      }
      /* The first one lands towards the nearest enemy, the others are spread evenly in a circle */
      const a = atan2(e.y - game.p.y, e.x - game.p.x),
        more = nthUse(k) ? special(k)!.more : 0;
      for (let i = 0; i < s[0]; i++)
        throwBell(a + (i / s[0]) * TAU, i ? BELL.throw : hypot(e.x - game.p.x, e.y - game.p.y), {
          d: s[1],
          R: s[3] * rangeFactor(),
          evo,
          fuse: variant.fuse,
          more,
        });
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'syringe') {
      if (!target(SYRINGE.range)) {
        game.p.cd[k] = 0.1;
        continue;
      }
      throwSyringes(s[0], {
        d: s[1],
        pierce: s[3],
        heal: s[4],
        splash: evo,
        size: variant.size,
        booster: nthUse(k) ? special(k) : null,
      });
      sfx('shot');
      game.p.cd[k] = s[2] * mulC();
    }
    if (k === 'mail') {
      const wave = (d: number, wait = 0) =>
        game.waves.push({
          x: game.p.x,
          y: game.p.y,
          R: s[0] * rangeFactor(),
          r: 10,
          d,
          wait,
          h: new Set(),
        });
      wave(s[1]);
      if (nthUse(k)) wave(s[1] * special(k)!.dmg, special(k)!.wait);
      game.p.cd[k] = s[2] * mulC();
    }
  }
}
