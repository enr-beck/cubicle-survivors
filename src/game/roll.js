/* Ausweichrolle: Die Spielfigur rollt auf dem Bürostuhl ein kurzes Stück und ist dabei unverwundbar. */
import { ceil, hypot, max } from '../util.js';
import { ROLL } from '../data/days.js';
import { sfx } from '../sound.js';
import { game, stressFactor } from '../state.js';
import { solid } from './map.js';

/* In der täglichen Schicht gibt es sie erst ab einem Datum, damit schon gespielte Tage vergleichbar bleiben */
export const canRoll = () => !(ROLL.since > game.dailyRun?.d);

/* Ladezeit in Sekunden, mit Stress dauert sie länger */
export const rollPause = () => ROLL.every * stressFactor('roll');

/* Leertaste, A am Controller, Knopf auf dem Handy oder Bot. Los geht es im nächsten Zeitschritt. */
export function roll() {
  if (game.state !== 'play' || !canRoll()) return;
  game.rollPress = performance.now();
  if (!game.p.roll && game.p.rollWait <= 0) game.p.rollStart = true;
}

/* Leertaste und A nehmen in Menüs die Auswahl. Wer gerade noch gerollt ist, soll dort nicht aus Versehen etwas nehmen. */
export const rolledJustNow = () => performance.now() - game.rollPress < 1000;

/* Rollt in die Laufrichtung, im Stehen dorthin, wohin zuletzt gelaufen wurde. Die Richtung steht dann fest.
   Suppe und Bremser wirken so lange nicht. Liefert, ob gerade gerollt wird. */
export function updateRoll(ix, iy, dt) {
  const { p } = game;
  p.rollWait = max(0, p.rollWait - dt);
  if (p.rollStart) {
    const l = hypot(ix, iy);
    if (l > 0.12) {
      p.dx = ix / l;
      p.dy = iy / l;
    }
    p.rollStart = false;
    p.roll = { x: p.dx, y: p.dy, t: ROLL.last };
    p.rollWait = rollPause();
    /* etwas länger, damit auch der letzte Zeitschritt noch zählt */
    p.inv = max(p.inv, ROLL.last + 0.05);
    if (p.dx) p.fx = p.dx < 0 ? -1 : 1;
    sfx('roll');
  }
  if (!p.roll) return false;
  /* schnell los, zum Ende hin langsamer */
  const way = (ROLL.way / ROLL.last) * (0.6 + (0.8 * p.roll.t) / ROLL.last) * dt,
    /* in kleinen Schritten, sonst ginge es durch dünne Möbel hindurch */
    steps = ceil(way / 10);
  for (let i = 0; i < steps; i++) {
    p.x += (p.roll.x * way) / steps;
    p.y += (p.roll.y * way) / steps;
    solid(p);
  }
  p.walk = 0;
  p.glide = null;
  if ((p.roll.t -= dt) <= 0) p.roll = null;
  return true;
}
