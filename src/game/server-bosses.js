/* Angriffe der Bosse im Serverraum: Serverschrank und Hacker. */
import { TAU, max, sin, cos, rnd } from '../util.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { solid, SURGE } from './map.js';
import { spawn, shoot } from './combat.js';
import { burst } from './debris.js';

/* Wie lange der Hacker die vertauschte Steuerung ankündigt und wie lange sie dann gilt, in Sekunden */
export const SWAP = { warn: 1.6, last: 2.6 };
/* So lange ist zu sehen, wo der Hacker gleich auftaucht */
const TELEPORT = 1;

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* sieben Geschosse gefächert in Richtung a */
const fan = (k, e, a, v, dm) => {
  for (let i = -3; i < 4; i++) shoot(k, e.x, e.y, a + i * 0.19, v, dm);
};

/* a ist die Richtung zur Spielfigur. */
export function cabinetAttack(e, a) {
  if (e.act > 0) return;
  e.n++;
  e.act = 2.1;
  const m = e.n % 3;
  /* With a second cabinet around, only one switches its cables on at a time */
  if (m === 1 && game.surge) e.act = 0.6;
  else if (m === 1) {
    /* Eigene Kabel im Stern, eines davon auf die Spielfigur gerichtet. Alle Kabel im Raum gehen mit an. */
    const cables = Array.from({ length: 6 }, (_, i) => {
      const c = cos(a + (i / 6) * TAU),
        s = sin(a + (i / 6) * TAU);
      return {
        x1: e.x + c * 40,
        y1: e.y + s * 40,
        x2: e.x + c * 340,
        y2: e.y + s * 340,
        ph: i,
        own: true,
      };
    });
    game.surge = { by: e, from: game.T, cables };
    /* der nächste Angriff kommt, während die Kabel noch unter Strom stehen */
    e.act = SURGE.warn + 0.4;
    talk(e, texts.surge);
    sfx('power');
  } else if (m === 2) {
    for (let i = 0; i < 6; i++) spawn('error', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    fan('popup', e, a, 215, 12);
  } else for (let i = 0; i < 16; i++) shoot('popup', e.x, e.y, a + (i / 16) * TAU, 150, 12);
}

/* Liefert false, solange der Hacker stehen bleibt. */
export function hackerAttack(e, a, dt) {
  if (e.port) {
    e.port.t -= dt;
    if (e.port.t > 0) return false;
    const colors = ['#8ff0a8', '#2f9e5b', '#1f1a24'];
    burst(e.x, e.y, 18, colors);
    e.x = e.port.x;
    e.y = e.port.y;
    e.port = null;
    burst(e.x, e.y, 18, colors);
    for (let i = 0; i < 18; i++) shoot('bit', e.x, e.y, (i / 18) * TAU, 165, 12);
    sfx('boom');
    game.shake = max(game.shake, 6);
  }
  if (game.swap?.by === e) return false;
  if (e.act > 0) return true;
  e.n++;
  e.act = 2.1;
  const m = e.n % 3;
  if (m === 1) {
    const w = rnd(0, TAU),
      q = { x: game.p.x + cos(w) * 190, y: game.p.y + sin(w) * 190, r: e.r };
    solid(q);
    e.port = { x: q.x, y: q.y, t: TELEPORT, n: TELEPORT };
    e.act += TELEPORT;
    sfx('power');
  } else if (m === 2) {
    /* in den Überstunden kann es zwei Hacker geben, vertauscht wird aber nur einmal */
    if (!game.swap) {
      game.swap = { by: e, warn: SWAP.warn, t: SWAP.last };
      e.act = SWAP.warn + SWAP.last + 0.4;
      talk(e, texts.hackerTalk);
      sfx('siren');
    }
  } else {
    for (let i = 0; i < 6; i++) spawn('mail', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    fan('bit', e, a, 210, 12);
  }
  return true;
}

export function updateSwap(dt) {
  const q = game.swap;
  if (!q) return;
  if (q.warn > 0) q.warn -= dt;
  else if ((q.t -= dt) <= 0) game.swap = null;
}
