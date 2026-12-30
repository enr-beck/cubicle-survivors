/* Fire alarm, power cut and birthday cake. */
import { TAU, sin, cos, floor, rnd, min, max, hypot } from '../util.ts';
import { EVENT, WEEK } from '../data/days.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { dayTime, game, mealFactor } from '../state.ts';
import { solid } from './map.ts';
import { bossAt } from './schedule.ts';
import { say, earn } from './messages.ts';
import { near, txt } from './combat.ts';
import { burst } from './debris.ts';
import type { Body, EventId } from '../types.ts';

export function event(k?: EventId) {
  if (!k) {
    const q = floor(game.T / 60) + 1,
      wait = game.week
        ? WEEK.length - dayTime()
        : bossAt(q, game.place)
          ? q * 60 - game.T
          : Infinity;
    if ((wait > 0 && wait < 20) || (game.boss && game.T - game.boss.born < game.boss.calm)) {
      game.evT = 4;
      return;
    }
    if (!game.bag.length) {
      /* drawn from the back: cake comes first in half of the cases, which keeps the morning fair */
      game.bag = game.eventRandom() < 0.5 ? ['fire', 'dark'] : ['dark', 'fire'];
      const q = game.eventRandom();
      game.bag.splice(q < 0.5 ? 2 : q < 0.75 ? 1 : 0, 0, 'cake');
    }
    /* the light stays on during a boss fight, so that the attacks are visible */
    let i = game.bag.length - 1;
    while (i >= 0 && game.boss && game.bag[i] === 'dark') i--;
    if (i < 0) {
      game.bag = [...game.bag, 'fire', 'cake'];
      game.evT = 1;
      return;
    }
    k = game.bag.splice(i, 1)[0]!;
  }
  const o = EVENT[k];
  game.evT = 55 + 20 * game.eventRandom();
  say(texts.events[k].text);
  if (k === 'cake') {
    const q = { r: 60 } as Body;
    let n = 0;
    do {
      const a = rnd(0, TAU),
        d = rnd(250, 360);
      q.x = game.p.x + cos(a) * d;
      q.y = game.p.y + sin(a) * d;
    } while (solid(q) && n++ < 12);
    game.cake = { x: q.x, y: q.y, hp: 60, t: o.t };
    sfx('party');
  } else {
    game.ev = { k, t: o.t, n: o.t, beep: 0, hits: game.p.hits };
    if (k === 'dark') sfx('power');
  }
}

export function events(dt: number) {
  game.evT -= dt;
  if (game.evT <= 0 && !game.ev && !game.cake) event();
  if (game.ev) {
    if (game.ev.k === 'fire' && (game.ev.beep -= dt) <= 0) {
      game.ev.beep = 1.5;
      sfx('siren');
    }
    if ((game.ev.t -= dt) <= 0) {
      if (game.ev.k === 'fire' && game.ev.hits === game.p.hits) earn('smokebreak');
      game.ev = null;
    }
  }
  if (game.cake) {
    let n = 0;
    const { cake } = game;
    near(game.cake.x, game.cake.y, 20, (e) => {
      if (!e.f.boss && hypot(e.x - cake.x, e.y - cake.y) < 75) n++;
    });
    game.cake.hp -= min(4, n * 0.5) * dt;
    if (n) game.cake.foe = 1;
    if (game.p.hp < game.p.mh && hypot(game.p.x - game.cake.x, game.p.y - game.cake.y) < 95) {
      /* With meal vouchers the same piece of cake heals more */
      const f = mealFactor(),
        h = min(8 * f * dt, game.p.mh - game.p.hp, max(0, game.cake.hp * f));
      game.p.hp += h;
      game.cake.hp -= h / f;
      game.cake.eaten = (game.cake.eaten || 0) + h;
      if (!game.cake.foe && game.cake.eaten >= 30) earn('cake');
      game.cake.heal = (game.cake.heal || 0) + h;
      if (game.cake.heal >= 4) {
        game.cake.heal -= 4;
        txt(game.p.x, game.p.y - 44, '+4', '#a8f0a0', 20);
        sfx('get');
      }
    }
    if ((game.cake.t -= dt) <= 0 || game.cake.hp <= 0) {
      burst(game.cake.x, game.cake.y - 30, 24, ['#ff9dae', '#fff', '#ffd94a']);
      game.cake = null;
    }
  }
}
