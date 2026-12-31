/* Entrance of a super weapon: next to the player the weapon turns over like a coin, comes back as the super weapon
   on a golden seal, gets stamped and disappears into the player. Only for the eye, times in PROMOTION. */
import { TAU, sin, cos, min, max, abs, clamp } from '../util.ts';
import { g, calm, H, Z } from '../canvas.ts';
import { ART } from './art.ts';
import { INK } from './primitives.ts';
import { putMid } from './sprites.ts';
import { someEffects } from './level.ts';
import { weaponDrawing } from '../game/variants.ts';
import { PROMOTION, burst } from '../game/debris.ts';
import { weaponTint } from '../game/looks.ts';
import { sfx } from '../sound.ts';
import { texts } from '../i18n.ts';
import { game } from '../state.ts';
import type { Point } from '../types.ts';

/* Radius of the seal and size of the picture on it */
const SEAL = 44,
  PICTURE = 58,
  STAMP = '#c4262e';

const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);
const smooth = (q: number) => q * q * (3 - 2 * q);

function disc(r: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
}

/* Notched edge of the golden seal with two ribbons below */
function seal() {
  for (const side of [-1, 1]) {
    g.fillStyle = '#c4262e';
    g.beginPath();
    g.moveTo(side * 6, 30);
    g.lineTo(side * 34, 28);
    g.lineTo(side * 42, 72);
    g.lineTo(side * 28, 64);
    g.lineTo(side * 18, 76);
    g.closePath();
    g.stroke();
    g.fill();
  }
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const w = (i / 40) * TAU,
      r = SEAL + (i % 2 ? 0 : 6);
    g.lineTo(cos(w) * r, sin(w) * r);
  }
  g.closePath();
  g.stroke();
  g.fillStyle = '#ffc42e';
  g.fill();
  disc(SEAL - 5, '#e59a1c');
  disc(SEAL - 8, '#fff0b8');
}

/* What the weapon looked like so far: a plain sheet */
function plain() {
  g.beginPath();
  g.arc(0, 0, SEAL, 0, TAU);
  g.stroke();
  disc(SEAL, '#fbf6e9');
  disc(SEAL - 5, '#e4dcc8');
}

function stamp(q: number) {
  const text = texts.hud.promoted.toUpperCase();
  g.save();
  g.translate(0, 34);
  g.rotate(-0.16);
  /* comes down from above onto the seal */
  const size = calm ? 1 : 1 + (1 - q) ** 2 * 1.6;
  g.scale(size, size);
  g.globalAlpha *= q;
  g.font = '700 23px "Barlow Condensed",sans-serif';
  g.textAlign = 'center';
  const w = g.measureText(text).width + 18;
  g.fillStyle = '#fbf6e9';
  g.strokeStyle = STAMP;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-w / 2, -15, w, 30, 4);
  g.fill();
  g.stroke();
  g.fillStyle = STAMP;
  g.fillText(text, 0, 8);
  g.restore();
}

/* Above the player, in low windows to the right, otherwise the message would cover it */
const spot = ({ x, y }: Point): [number, number] =>
  H / 2 - 190 * Z > 215 ? [x, y - 136] : [x + 122, y - 20];

export function drawPromotion() {
  const o = game.flares.find((q) => q.k === 'promotion');
  if (!o || !someEffects()) return;
  const { stamped, leave } = PROMOTION,
    flip = PROMOTION.flip as [number, number],
    { t, n, weapon } = o,
    turn = smooth(part(t, ...flip)),
    away = part(t, leave, n) ** 2,
    evolved = turn > 0.5,
    /* comes out of the player and returns there at the end */
    up = (1 - (1 - part(t, 0, flip[0])) ** 3) * (1 - away),
    size = (calm ? 1 : 0.35 + 0.65 * up) * (evolved && !calm ? 1 + 0.12 * sin(turn * TAU) ** 2 : 1),
    { p } = game,
    [u, v] = spot(p),
    out = calm ? 1 : up,
    x = p.x + (u - p.x) * out,
    y = p.y - 14 + (v - p.y + 14) * out,
    k = weaponDrawing(weapon!, evolved),
    [w, h] = ART[k]!;
  if (t >= stamped && !o.stamped) {
    o.stamped = true;
    sfx('stamp');
    burst(x, y, 34, ['#ffd94a', '#ffc42e', '#fff0b8', '#fbf6e9']);
  }
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.globalAlpha = min(1, t * 10, (n - t) * 6);
  g.save();
  /* one and a half turns, from the side it is narrow. Not with reduced motion. */
  if (!calm) g.scale(max(0.04, abs(cos(turn * TAU * 1.5))), 1);
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  if (evolved) seal();
  else plain();
  putMid(k, 0, 0, 0, PICTURE / max(w, h), weaponTint(weapon!, evolved));
  g.restore();
  if (t > stamped - 0.1) stamp(part(t, stamped - 0.1, stamped));
  g.restore();
}
