/* Kollegen, die über ihre Position stören: erkältete Kollegin und Mikromanagerin. */
import { abs, atan2, cos, hypot, sin, max, min, pick, PI, TAU } from '../util.js';
import { SNEEZE, GAZE } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { near, hit, hurt } from './combat.js';

/* Wo die Wolke entsteht, wenn e in seine Richtung ang niest */
export const cloudSpot = (e) => ({
  x: e.x + cos(e.ang) * SNEEZE.ahead,
  y: e.y + sin(e.ang) * SNEEZE.ahead,
});

/* Die erkältete Kollegin holt Luft, dabei steht ihre Richtung fest. Danach niest sie.
   a und d sind Richtung und Abstand zur Spielfigur. Rückgabe: ob sie gerade steht. */
export function sneeze(e, a, d) {
  if (e.act > 0) return e.inhale;
  if (e.inhale) {
    e.inhale = false;
    e.act = SNEEZE.every;
    game.clouds.push({ ...cloudSpot(e), t: SNEEZE.last, by: e });
    e.say = texts.sneeze.out;
    e.sayT = 0.9;
    sfx('sneeze');
  } else if (d < SNEEZE.range) {
    e.inhale = true;
    e.ang = a;
    e.act = SNEEZE.warn;
    e.say = texts.sneeze.warn;
    e.sayT = SNEEZE.warn;
  }
  return e.inhale;
}

/* Wolken schaden der Spielfigur und allen Gegnern außer Bossen und der, die geniest hat. */
export function updateClouds(dt) {
  for (const q of game.clouds) {
    q.t -= dt;
    if (hypot(game.p.x - q.x, game.p.y - q.y) < SNEEZE.r) hurt(SNEEZE.dm);
    if (game.state !== 'play') return;
    near(q.x, q.y, SNEEZE.r, (e) => {
      if (e === q.by || e.f.boss || (e.coughUntil || 0) > game.T) return;
      if (hypot(e.x - q.x, e.y - q.y) > SNEEZE.r) return;
      e.coughUntil = game.T + SNEEZE.tick;
      hit(e, SNEEZE.foeDm, 'cloud');
    });
  }
  game.clouds = game.clouds.filter((q) => q.t > 0);
}

/* Die Mikromanagerin dreht ihren Blick nur langsam zur Spielfigur, man kann also um sie herumlaufen.
   Bei Feueralarm und Stromausfall schaut sie nicht hin. */
export function watch(e, a, d, dt) {
  e.gaze ??= a;
  const turn = ((((a - e.gaze + PI) % TAU) + TAU) % TAU) - PI;
  e.gaze += max(-GAZE.turn * dt, min(GAZE.turn * dt, turn));
  e.sees = !game.ev && d < GAZE.range && abs(turn) < GAZE.half;
  if (!e.sees) return;
  game.p.watched = 0.12;
  if (!(e.sayT > 0) && e.t > (e.talk || 0)) {
    e.say = pick(texts.micromanagerTalk);
    e.sayT = 2;
    e.talk = e.t + 6;
  }
}
