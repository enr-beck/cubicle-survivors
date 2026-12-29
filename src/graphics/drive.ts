/* Drive home behind the closing credits: out of the car park, up the ramp and into the sunset.
   Everything follows from the seconds t, so any moment can be drawn on its own. */
import { abs, ceil, clamp, floor, max, min, sin } from '../util.ts';
import { g, W, H, D } from '../canvas.ts';
import { DIM, INK, SHINE, box, dot, line, lit, pen, poly, trace } from './primitives.ts';
import { ART } from './art.ts';
import { posed, poseAt } from './motion.ts';
import type { CharacterId } from '../types.ts';
import type { Ctx, Outfit, XY } from './types.ts';

/* Red, green and blue from 0 to 255 */
type RGB = readonly [number, number, number];

/* When what happens: the character walks up to the car, gets in, the barrier opens, the car drives off.
   By dusk the sun has set. */
const WALK: XY = [0.4, 2.6],
  GATE: XY = [3.3, 4.3],
  START = 3.6,
  DUSK = 44;
/* Heights: 0 is the floor of the car park, up is negative */
const STREET = -150,
  CEILING = -122,
  GATE_X = 270,
  RAMP: XY = [420, 790],
  EXIT = 545,
  ACCELERATION = 70,
  SPEED = 200,
  WHEELS: XY = [-35, 36],
  WHEEL = 12;
/* Visible height in these units, on phones it grows until at least this width is visible */
const VIEW = 400,
  VIEW_WIDTH = 270;

const smooth = (x: number) => x * x * (3 - 2 * x);
/* Progress from 0 to 1 between two values */
const between = (x: number, [a, b]: XY) => clamp((x - a) / (b - a), 0, 1);
const groundAt = (x: number) => STREET * smooth(between(x, RAMP));
/* The same value for the same number every time, so that houses and trees stay as they are */
const fixed = (i: number) => abs(sin(i * 127.1 + 3.7) * 43758.5453) % 1;

/* Where the car is after t seconds, the front stops nowhere: the barrier is open in time */
export function carAt(t: number) {
  const u = max(0, t - START),
    full = SPEED / ACCELERATION;
  return u < full
    ? (ACCELERATION * u * u) / 2
    : (ACCELERATION * full * full) / 2 + SPEED * (u - full);
}
/* How far the barrier is open, from 0 to 1 */
export const gateAt = (t: number) => smooth(between(t, GATE));
export const GATE_AT = GATE_X;

const mix = (a: RGB, b: RGB, q: number) =>
  `rgb(${a.map((v, i) => floor(v + (b[i]! - v) * q)).join()})`;

function sky(w: number, h: number, horizon: number, night: number, sunX: number) {
  const day = g.createLinearGradient(0, 0, 0, horizon);
  day.addColorStop(0, mix([96, 84, 150], [24, 18, 54], night));
  day.addColorStop(0.55, mix([240, 128, 96], [92, 48, 104], night));
  day.addColorStop(1, mix([255, 214, 120], [214, 98, 84], night));
  g.fillStyle = day;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = clamp(night * 1.8 - 0.7 - fixed(i + 9) * 0.5, 0, 1);
    g.fillRect(fixed(i) * w, fixed(i + 200) * horizon * 0.6, 1.6, 1.6);
  }
  g.globalAlpha = 1;
  const y = horizon - 86 + night * 122,
    glow = g.createRadialGradient(sunX, y, 20, sunX, y, 190);
  glow.addColorStop(0, 'rgba(255,240,180,.75)');
  glow.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = glow;
  g.fillRect(sunX - 190, y - 190, 380, 380);
  dot(g, sunX, y, 36, mix([255, 244, 190], [255, 150, 96], night));
}

function clouds(w: number, horizon: number, shift: number, night: number) {
  g.fillStyle = mix([255, 196, 160], [128, 70, 120], night);
  g.globalAlpha = 0.7;
  const gap = 210,
    first = floor(shift / gap) - 1;
  for (let i = first; i < first + w / gap + 3; i++) {
    const x = i * gap - shift + fixed(i) * 90,
      y = horizon * (0.2 + fixed(i + 50) * 0.4);
    g.beginPath();
    g.roundRect(x, y, 90 + fixed(i + 7) * 60, 9, 5);
    g.roundRect(x + 22, y - 8, 56, 12, 6);
    g.fill();
  }
  g.globalAlpha = 1;
}

/* Houses or trees passing by. far: the smaller, the slower */
function row(w: number, shift: number, gap: number, paint: (i: number, x: number) => void) {
  const first = floor(shift / gap) - 1;
  for (let i = first; i < first + w / gap + 3; i++) paint(i, i * gap - shift);
}

function town(w: number, base: number, shift: number, night: number) {
  row(w, shift, 62, (i: number, x: number) => {
    const h = 34 + fixed(i) * 92,
      wide = 44 + fixed(i + 31) * 26;
    g.fillStyle = mix([150, 84, 112], [44, 28, 66], night);
    g.fillRect(x, base - h, wide, h + 80);
    g.fillStyle = '#ffd98a';
    for (let k = 0; k < 12; k++)
      if (fixed(i * 13 + k) < 0.12 + night * 0.4)
        g.fillRect(x + 7 + (k % 3) * 13, base - h + 8 + floor(k / 3) * 15, 6, 8);
  });
}

function hills(w: number, base: number, shift: number, night: number) {
  g.fillStyle = mix([112, 92, 100], [32, 26, 52], night);
  g.beginPath();
  g.moveTo(0, base + 90);
  for (let x = 0; x <= w + 12; x += 12) {
    const q = (x + shift) / 150;
    g.lineTo(x, base - 14 - sin(q) * 14 - sin(q * 2.3 + 1) * 7);
  }
  g.lineTo(w + 12, base + 90);
  g.fill();
}

function tree(x: number, y: number, i: number, night: number) {
  const h = 40 + fixed(i) * 26;
  line(
    g,
    [
      [x, y],
      [x, y - h],
    ],
    6,
    mix([96, 62, 60], [38, 26, 44], night),
  );
  for (const [dx, dy, r] of [
    [-12, -2, 15],
    [12, -4, 16],
    [0, -18, 19],
  ] as const)
    dot(g, x + dx, y - h + dy, r, mix([92, 110, 78], [36, 48, 62], night));
}

function streetlamp(x: number, night: number) {
  const y = STREET;
  line(
    g,
    [
      [x, y],
      [x, y - 104],
      [x + 26, y - 110],
    ],
    4,
    mix([84, 74, 92], [50, 42, 66], night),
  );
  const on = clamp(night * 3 - 0.9, 0, 1);
  if (on) {
    const light = g.createLinearGradient(0, y - 108, 0, y);
    light.addColorStop(0, `rgba(255,226,150,${0.4 * on})`);
    light.addColorStop(1, 'rgba(255,226,150,0)');
    g.fillStyle = light;
    g.beginPath();
    g.moveTo(x + 20, y - 108);
    g.lineTo(x + 32, y - 108);
    g.lineTo(x + 66, y);
    g.lineTo(x - 14, y);
    g.fill();
  }
  box(g, x + 16, y - 113, 20, 6, 3, on ? '#ffe9a8' : '#cfc6c0', false);
}

/* The office above the car park. In one window the phone rings, nobody answers. */
function office(left: number, right: number, t: number, still: boolean) {
  const wall = min(right, 505);
  if (left > wall) return;
  g.fillStyle = '#5b4a68';
  g.fillRect(left, STREET - 700, wall - left, 700);
  for (let i = floor(left / 74); i * 74 < wall - 60; i++)
    for (let k = 0; k < 7; k++) {
      const x = i * 74 + 14,
        y = STREET - 74 - k * 78,
        phone = i === 1 && k === 0,
        on = phone || fixed(i * 7 + k * 3) < 0.25;
      g.fillStyle = on ? '#ffdf94' : '#3d3150';
      g.fillRect(x, y, 48, 46);
      if (on && !phone) {
        g.fillStyle = '#c79a5c';
        g.fillRect(x + 8, y + 32, 32, 14);
      }
      if (phone) {
        const ringing = !still && t % 2.4 < 1.2;
        g.save();
        g.translate(x + 24, y + 45);
        g.scale(0.6, 0.6);
        if (ringing) g.rotate(sin(t * 46) * 0.09);
        pen(g);
        ART.phone![2](g, 0);
        g.restore();
        if (ringing)
          for (const s of [-1, 1])
            trace(g, `M${x + 24 + s * 19} ${y + 10}q${s * 5} 7 0 14`, '#d93833', 2.4);
      }
      g.fillStyle = '#7d6a8a';
      g.fillRect(x - 3, y + 46, 54, 5);
    }
}

function garage(left: number, right: number) {
  const end = min(right, EXIT);
  if (left > end) return;
  g.fillStyle = '#4b4358';
  g.fillRect(left, CEILING, end - left, 330);
  g.fillStyle = '#5d546b';
  g.fillRect(left, -34, end - left, 34);
  g.fillStyle = '#ffd94a';
  g.fillRect(left, -38, end - left, 4);
  for (let i = floor(left / 150) - 1; i * 150 < end; i++) {
    const x = i * 150 + 80;
    if (x + 26 < EXIT) {
      box(g, x, CEILING, 24, -CEILING, 0, '#746a82');
      g.fillStyle = '#ffd94a';
      g.fillRect(x + 1.5, -30, 21, 9);
      g.fillStyle = INK;
      g.fillRect(x + 1.5, -21, 21, 9);
    }
    if (x + 140 > EXIT) continue;
    /* Tube light with its glow */
    const glow = g.createLinearGradient(0, CEILING, 0, 0);
    glow.addColorStop(0, 'rgba(240,250,255,.26)');
    glow.addColorStop(1, 'rgba(240,250,255,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.moveTo(x + 62, CEILING);
    g.lineTo(x + 112, CEILING);
    g.lineTo(x + 140, 0);
    g.lineTo(x + 34, 0);
    g.fill();
    box(g, x + 62, CEILING, 50, 5, 2, '#f4fbff', false);
  }
  g.fillStyle = '#8d8297';
  g.fillRect(left, STREET, end - left, CEILING - STREET);
  g.fillStyle = 'rgba(31,26,36,.4)';
  g.fillRect(left, CEILING - 4, end - left, 4);
}

function road(left: number, right: number, night: number) {
  /* Wall of the ramp behind the car */
  if (left < RAMP[1]) {
    poly(
      g,
      [
        [EXIT, STREET],
        [RAMP[1], STREET],
        [EXIT, 40],
      ],
      mix([150, 128, 140], [92, 78, 104], night),
      false,
    );
  }
  g.beginPath();
  g.moveTo(left, 400);
  g.lineTo(left, groundAt(left));
  for (let x = max(left, RAMP[0]); x < min(right, RAMP[1]); x += 10) g.lineTo(x, groundAt(x));
  g.lineTo(max(left, min(right, RAMP[1])), groundAt(right));
  g.lineTo(right, groundAt(right));
  g.lineTo(right, 400);
  g.fillStyle = mix([92, 80, 98], [48, 40, 62], night);
  g.fill();
  /* Lane markings lie on the surface seen at an angle */
  g.fillStyle = '#e8dcc0';
  for (let x = floor(left / 70) * 70; x < right; x += 70)
    if (x > RAMP[1] || x < RAMP[0] - 40) g.fillRect(x, groundAt(x) + 24, 36, 4);
  g.fillStyle = 'rgba(255,255,255,.2)';
  if (right > RAMP[1]) g.fillRect(max(left, RAMP[1]), STREET, right - max(left, RAMP[1]), 2);
}

function barrier(t: number) {
  const x = GATE_X;
  box(g, x - 8, -46, 16, 46, 3, '#d93833');
  g.save();
  g.translate(x, -38);
  /* The arm points at the viewer's left and rises */
  g.rotate(gateAt(t) * 1.45);
  box(g, -88, -4, 92, 8, 3, '#fbf6e9');
  g.fillStyle = '#d93833';
  for (let i = 0; i < 4; i++) g.fillRect(-80 + i * 21, -2.5, 10, 5);
  g.restore();
  dot(g, x, -50, 4, gateAt(t) > 0.5 ? '#5fd07a' : '#ff5a4a', true);
}

function wheel(x: number, y: number, turn: number) {
  dot(g, x, y, WHEEL, '#2b2532', true);
  dot(g, x, y, 6.5, '#c9c2cc', true);
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  trace(g, 'M-5 0H5M0-5V5', DIM, 2);
  g.restore();
}

/* Small, old and paid off. Faces right, the wheels stand on y = 0. */
const oldCar = lit((c: Ctx, driver: false | ((c: Ctx) => void)) => {
  /* Luggage: the plant from the desk comes along */
  box(c, -34, -76, 26, 15, 2, '#c99a5e');
  trace(c, 'M-21-76V-61', DIM, 2);
  box(c, 0, -73, 15, 12, 2, '#c8603c');
  for (const [x, y] of [
    [2, -78],
    [13, -78],
    [7.5, -84],
  ] as const)
    dot(c, x, y, 6.5, '#5f9a4e', true, 5);
  poly(
    c,
    [
      [-44, -34],
      [-34, -59],
      [18, -59],
      [38, -34],
    ],
    '#6fb3a8',
  );
  c.save();
  c.beginPath();
  c.moveTo(-36, -34);
  c.lineTo(-28, -54);
  c.lineTo(15, -54);
  c.lineTo(31, -34);
  c.closePath();
  c.fillStyle = '#ffe3b0';
  c.fill();
  c.clip();
  if (driver) driver(c);
  c.fillStyle = 'rgba(255,255,255,.22)';
  c.fillRect(-20, -56, 7, 24);
  c.restore();
  line(
    c,
    [
      [-7, -56],
      [-7, -33],
    ],
    4,
    '#4f8d84',
  );
  poly(
    c,
    [
      [-62, -30],
      [-56, -37],
      [38, -37],
      [58, -30],
      [62, -24],
      [62, -11],
      [-62, -11],
    ],
    '#6fb3a8',
  );
  for (const x of WHEELS) dot(c, x, -11, 15, '#2b2532');
  box(c, -66, -16, 10, 6, 2, '#b9b2bd');
  box(c, 56, -16, 10, 6, 2, '#b9b2bd');
  dot(c, 57, -25, 4.5, '#fff3b8', true);
  box(c, -62, -29, 5, 8, 1, '#d93833');
  /* Door, handle, rust and a dent */
  trace(c, 'M-8-36V-13M22-36V-13M-8-13H22M-3-28H4');
  trace(c, 'M-52-33H34', SHINE, 1.6);
  dot(c, -19, -15, 4, '#a8623a', false, 2.5);
  dot(c, 47, -17, 3.4, '#a8623a', false, 2);
  trace(c, 'M28-24q5 4 8-2', DIM, 1.6);
});

function car(t: number, character: CharacterId, outfit: Outfit | undefined, still: boolean) {
  const x = carAt(t),
    [a, b] = WHEELS.map((dx) => groundAt(x + dx)) as [number, number],
    boarded = t >= WALK[1],
    moving = !still && t > START,
    shake = !still && boarded ? sin(t * 31) * 0.5 : 0,
    /* The old car sinks a bit when you get in */
    sink = still ? 0 : max(0, 1 - abs(t - WALK[1] - 0.2) * 5) * 4;
  g.save();
  g.translate(x, (a + b) / 2);
  g.rotate((b - a) / (WHEELS[1] - WHEELS[0]));
  if (boarded) {
    const beam = g.createLinearGradient(58, 0, 210, 0);
    beam.addColorStop(0, 'rgba(255,240,170,.5)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(58, -28);
    g.lineTo(210, -44);
    g.lineTo(210, 0);
    g.lineTo(58, -20);
    g.fill();
  }
  dot(g, 0, 2, 66, 'rgba(20,10,30,.3)', false, 5);
  if (moving)
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.9 + i / 4) % 1;
      dot(g, -70 - q * 46, -13 - q * 16, 3 + q * 7, `rgba(230,220,225,${0.4 * (1 - q)})`);
    }
  g.save();
  g.translate(0, shake + sink + (moving ? sin(t * 5.3) * 0.8 : 0));
  oldCar(
    g,
    boarded &&
      ((c) => {
        c.save();
        c.translate(8, -11);
        c.scale(0.72, 0.72);
        ART[character]![2](c, 0, outfit);
        c.restore();
      }),
  );
  g.restore();
  for (const dx of WHEELS) wheel(dx, -WHEEL, x / WHEEL);
  g.restore();
}

function walker(t: number, character: CharacterId, outfit: Outfit | undefined) {
  if (t >= WALK[1]) return;
  const q = between(t, WALK);
  g.save();
  g.translate(-190 + q * 196, 6);
  g.scale(0.95, 0.95);
  posed(poseAt(q && q < 1 ? t * 9 : null, { size: 0.6 }), (f) => ART[character]![2](g, f, outfit));
  g.restore();
}

/* Draws the moment t. still: nothing trembles or flickers. The credits lie on the right on wide screens,
   on phones above the car. */
export function drawDrive(
  t: number,
  character: CharacterId,
  outfit: Outfit | undefined,
  still: boolean,
) {
  const s = min(H / VIEW, W / VIEW_WIDTH),
    h = H / s,
    w = W / s,
    wide = W > 700,
    /* the sun goes down slowly while the car keeps driving towards it */
    night = smooth(between(t, [7, DUSK])),
    x = carAt(t),
    /* at first the car stands further to the left, so that the barrier is in the picture */
    ahead = wide ? w * 0.3 : w * 0.5,
    left = x - ahead,
    right = left + w,
    ground = h * (wide ? 0.78 : 0.86),
    top = groundAt(x + 40) - ground,
    horizon = STREET - top;
  g.setTransform(D * s, 0, 0, D * s, 0, 0);
  pen(g);
  sky(w, h, horizon, night, wide ? w * 0.44 : w * 0.74);
  clouds(w, horizon, t * 3 + left * 0.01, night);
  town(w, horizon - 6, left * 0.08 + 900, night);
  hills(w, horizon, left * 0.2, night);
  g.translate(-left, -top);
  row(w, left * 0.6, 170, (i, at) => {
    if (left + at > RAMP[1] + 30) tree(left + at, STREET, i, night);
  });
  office(left, right, t, still);
  road(left, right, night);
  garage(left, right);
  if (left < EXIT) {
    /* Floor of the car park up to the exit, the wall behind it has covered it */
    g.save();
    g.beginPath();
    g.rect(left, CEILING, EXIT - left, 600);
    g.clip();
    g.fillStyle = '#6f647a';
    g.beginPath();
    g.moveTo(left, 400);
    g.lineTo(left, groundAt(left));
    for (let at = max(left, RAMP[0]); at <= EXIT; at += 10) g.lineTo(at, groundAt(at));
    g.lineTo(EXIT, 400);
    g.fill();
    g.restore();
    barrier(t);
  }
  for (let i = max(0, ceil((left - 60 - RAMP[1]) / 260)); RAMP[1] + 60 + i * 260 < right; i++)
    streetlamp(RAMP[1] + 60 + i * 260, night);
  walker(t, character, outfit);
  car(t, character, outfit, still);
}
