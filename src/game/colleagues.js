/* Colleagues who get in the way through their position: colleague with a cold and micromanager. */
import { abs, atan2, cos, hypot, sin, max, min, pick, PI, TAU } from '../util.js';
import { SNEEZE, GAZE } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { near, hit, hurt } from './combat.js';

/* Where the cloud forms when e sneezes in its direction ang */
export const cloudSpot = (e) => ({
  x: e.x + cos(e.ang) * SNEEZE.ahead,
  y: e.y + sin(e.ang) * SNEEZE.ahead,
});

/* The colleague with a cold takes a breath, which fixes her direction. Then she sneezes.
   a and d are the direction and distance to the player. Returns whether she is standing still. */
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

/* Clouds hurt the player and all enemies except bosses and the one who sneezed. */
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

/* The micromanager only turns her gaze slowly towards the player, so you can walk around her.
   During a fire alarm and power cut she does not look. */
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
