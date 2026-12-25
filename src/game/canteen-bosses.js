/* Bosse der Kantine um 12 und 15 Uhr: Spülmaschine und Warteschlange. Die Kantinenchefin steht in canteen.js. */
import { TAU, PI, ceil, cos, floor, hypot, max, min, sin, atan2 } from '../util.js';
import { QUEUE } from '../data/foes.js';
import { texts } from '../i18n.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { puddle } from './canteen.js';
import { burst, hurt, shoot, spawn } from './combat.js';

/* Dampf: Radius, Vorwarnung in Sekunden und Schaden */
export const STEAM = { r: 185, warn: 1.3, dm: 14 };

const talk = (e, text) => {
  e.say = text;
  e.sayT = 1.8;
};

/* a ist die Richtung zur Spielfigur. Liefert false, solange die Spülmaschine für den Dampf stehen bleibt. */
export function dishwasherAttack(e, a, dt) {
  e.puff -= dt;
  if (e.steam > 0) {
    if ((e.steam -= dt) > 0) return false;
    e.puff = 0.6;
    burst(e.x, e.y, 24, ['#fff', '#dff3ff', '#b8dcec']);
    sfx('steam');
    game.shake = max(game.shake, 7);
    for (let i = 0; i < 3; i++) {
      const w = a + PI / 3 + (i / 3) * TAU;
      puddle(e.x + cos(w) * 125, e.y + sin(w) * 125, 52, 6, true);
    }
    if (hypot(game.p.x - e.x, game.p.y - e.y) < STEAM.r + game.p.r * 0.5) hurt(STEAM.dm);
    return true;
  }
  if (e.act > 0) return true;
  e.n++;
  const m = e.n % 3;
  e.act = 2.2;
  if (m === 1) for (let i = -3; i < 4; i++) shoot('plate', e.x, e.y, a + i * 0.19, 205, 11);
  else if (m === 2) {
    e.steam = STEAM.warn;
    e.act += STEAM.warn;
    talk(e, texts.steam);
    sfx('rattle');
  } else for (let i = 0; i < 16; i++) shoot('plate', e.x, e.y, a + (i / 16) * TAU, 150, 11);
  return true;
}

/* Beim ersten Mal stellen sich alle Gäste hinter dem Kopf der Schlange an. */
function lineUp(e) {
  e.trail = [];
  e.guests = Array.from({ length: QUEUE.guests }, (_, i) => {
    const o = spawn('guest', e.x, e.y);
    o.head = e;
    o.place = i + 1;
    o.look = QUEUE.looks[i % QUEUE.looks.length];
    return o;
  });
}

/* Die Schlange läuft im Bogen um die Spielfigur und lenkt dabei nur langsam. Liefert Richtung und Tempo. */
export function queueMove(e, a, v, d, dt) {
  if (!e.guests) lineUp(e);
  if (e.act <= 0 && e.tele <= 0 && e.dash <= 0) {
    e.n++;
    if (e.n % 2) {
      /* vordrängeln: der Kopf rennt geradeaus los, nach einer Ankündigung */
      e.tele = 0.8;
      e.ang = a;
      e.act = 4.2;
      talk(e, texts.queueTalk.push);
    } else {
      /* jeder zweite Gast wirft seinen Teller auf die Spielfigur */
      for (const o of e.guests)
        if (!o.dead && o.place % 2)
          shoot('plate', o.x, o.y, atan2(game.p.y - o.y, game.p.x - o.x), 125, 11);
      e.act = 3.4;
      talk(e, texts.queueTalk.plates);
    }
  }
  if (e.tele > 0 || e.dash > 0) {
    e.dir = e.ang;
    return [a, v];
  }
  /* weit weg geradewegs hin, in der Nähe quer dazu, also im Kreis */
  const goal = a + e.side * (PI / 2) * min(1, max(0, 1.25 - d / QUEUE.orbit / 2)) * 1.1,
    turn = atan2(sin(goal - (e.dir ?? a)), cos(goal - (e.dir ?? a)));
  e.dir = (e.dir ?? a) + max(-QUEUE.turn * dt, min(QUEUE.turn * dt, turn));
  return [e.dir, v];
}

/* Nach der Bewegung des Kopfes: Spur merken, Gäste nachrücken lassen, bei Schaden gehen die hintersten. */
export function queueFollow(e) {
  const { trail } = e,
    last = trail[0];
  /* springt der Kopf an den Bildrand zurück, stellen sich alle dort neu an */
  if (last && hypot(e.x - last.x, e.y - last.y) > 120) trail.length = 0;
  if (!trail.length || hypot(e.x - trail[0].x, e.y - trail[0].y) >= QUEUE.step)
    trail.unshift({ x: e.x, y: e.y });
  trail.length = min(trail.length, ceil(((QUEUE.guests + 1) * QUEUE.gap) / QUEUE.step));
  const left = ceil((e.hp / e.mh) * QUEUE.guests);
  for (const o of e.guests) {
    if (o.dead) continue;
    if (o.place > left) {
      o.dead = 1;
      burst(o.x, o.y, 10, ['#fff', '#ffd94a', '#5b8fb0']);
      continue;
    }
    const q = trail[min(trail.length - 1, floor((o.place * QUEUE.gap) / QUEUE.step))];
    /* gleitet zum Platz, damit das Nachrücken nicht ruckelt */
    o.x += (q.x - o.x) * 0.35;
    o.y += (q.y - o.y) * 0.35;
  }
}

/* Ein Gast läuft nur mit und tut bei Berührung weh. */
export function guestStep(e, dt) {
  e.t += dt;
  e.fl -= dt;
  e.cup -= dt;
  if (hypot(game.p.x - e.x, game.p.y - e.y) < e.r + game.p.r - 2) hurt(e.f.dm * (1 + game.T / 600));
}

export const disband = (e) => {
  for (const o of e.guests || []) {
    if (o.dead) continue;
    o.dead = 1;
    burst(o.x, o.y, 8, ['#fff', '#ffd94a', '#5b8fb0']);
  }
};
