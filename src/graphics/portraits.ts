/* Large portraits of the playable characters for the HR office. They use the coordinates of the figures in
   art.ts: the head reaches from -15 to 15 and from about -66 to -35, the eyes sit at -4 and 8. That is why
   every outfit from outfits.ts fits here too, OUTFIT_DETAILS only adds finer lines on top.
   Portraits of the bosses are in boss-portraits.ts. */
import { INK, dot, box, pen } from './primitives.ts';
import { OUTFITS } from './outfits.ts';
import { STRESS, STRESSED } from '../data/days.ts';
import type { CharacterId } from '../types.ts';
import type { Ctx, Outfit, OutfitId } from './types.ts';

type Part = (c: Ctx) => void;

export const SHADE = 'rgba(42,22,74,.24)',
  SOFT = 'rgba(42,22,74,.13)',
  GLOW = 'rgba(255,255,255,.4)';

/* Fills a shape. inside paints details that must not leave it, the outline comes last. */
export function form(c: Ctx, d: string, fill: string, inside?: Part | null, width = 1.5) {
  const path = new Path2D(d);
  c.fillStyle = fill;
  c.fill(path);
  if (inside) {
    c.save();
    c.clip(path);
    inside(c);
    c.restore();
  }
  if (width) {
    c.save();
    c.lineWidth = width;
    c.strokeStyle = INK;
    c.stroke(path);
    c.restore();
  }
}

/* Area without an outline, for shadows, light and patterns */
export const patch = (c: Ctx, d: string, fill: string) => form(c, d, fill, null, 0);

/* Line without a filling */
export function stroke(c: Ctx, d: string, width = 1.2, color = INK) {
  c.save();
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke(new Path2D(d));
  c.restore();
}

/* Line with an outline, for straps, cables and frames */
export function band(c: Ctx, d: string, width: number, color: string, edge = 2.4) {
  stroke(c, d, width + edge);
  stroke(c, d, width, color);
}

const HEAD = {
  round:
    'M-15-52Q-16-66.5 .5-66.5Q17-66.5 17-52Q17.4-43.5 12.5-39Q7.5-34.8 1.5-34.8Q-5-34.8-10-39Q-15-43.5-15-52Z',
  narrow:
    'M-14.5-53Q-15.5-66.5 .5-66.5Q16.5-66.5 16.5-53Q17-45 12-39.5Q7-33.8 2.5-33.8Q-3.5-33.8-9-39.5Q-14.5-45-14.5-53Z',
  broad:
    'M-15.5-52Q-16-66.5 .5-66.5Q17-66.5 17.5-52Q18-42 14-37.5Q10-34 2-34Q-6-34-11-37.5Q-15.5-42-15.5-52Z',
};
const BODY = 'M-6.5-31.5Q-19-29.5-24-24.5Q-28-19-29.5-5L32-5Q30.5-19 26.5-24.5Q21.5-29.5 9-31.5Z',
  WIDE = 'M-7-32Q-21-31-27-25Q-31-19-32-5L34.5-5Q33.5-19 29.5-25Q23.5-31 9.5-32Z';

interface Eyes {
  skin: string;
  iris: string;
  lid?: number;
  lashes?: boolean;
  look?: number;
  size?: number;
  sore?: boolean;
}
/* One eye. lid: how far the upper lid hangs down (0 to 1), look: shift of the iris, size: of the iris, sore: red veins */
function portraitEye(c: Ctx, x: number, o: Eyes) {
  const y = -48.2,
    { iris, lid = 0.15, lashes, skin, look = 0.7, size = 1, sore } = o,
    almond = `M${x - 4.6} ${y + 0.4}Q${x - 3.6}${y - 5} ${x}${y - 5}Q${x + 4}${y - 5} ${x + 4.7} ${y + 0.2}Q${x + 3.4} ${y + 4.4} ${x}${y + 4.4}Q${x - 3.6} ${y + 4.4} ${x - 4.6} ${y + 0.4}Z`,
    /* lower edge of the lid */
    edge = y - 5 + lid * 9;
  form(
    c,
    almond,
    '#fff',
    () => {
      if (sore)
        stroke(
          c,
          `M${x - 4.4} ${y + 0.6}l1.7-.7l.9.7M${x - 3.6} ${y + 2.6}l1.5-.9M${x + 4.6} ${y + 0.8}l-1.6-.5l-.7.8M${x + 3.6} ${y + 2.8}l-1.3-1`,
          0.45,
          '#dc3a35',
        );
      dot(c, x + look, y, 3.1 * size, INK);
      dot(c, x + look, y, 2.6 * size, iris);
      dot(c, x + look, y + size, 1.7 * size, 'rgba(255,255,255,.28)', false, 1.2 * size);
      dot(c, x + look, y, 1.45 * size, INK);
      patch(c, `M${x - 6}${y - 6}h12v3.4h-12Z`, SHADE);
      patch(c, `M${x - 6}${y - 7}h12L${x + 6} ${edge}Q${x}${edge - 1.4} ${x - 6} ${edge}Z`, skin);
      if (lid > 0.2) stroke(c, `M${x - 6} ${edge}Q${x} ${edge - 1.4} ${x + 6} ${edge}`, 1.1);
      dot(c, x + look - size, y - 1.1 * size, 0.95 * size, '#fff');
      dot(c, x + look + size, y + 1.2 * size, 0.45 * size, '#fff');
    },
    0.8,
  );
  stroke(
    c,
    `M${x - 4.8} ${y + 0.4}Q${x - 3.6} ${y - 5} ${x} ${y - 5}Q${x + 4} ${y - 5} ${x + 4.9} ${y + 0.2}`,
    1.5,
  );
  if (lashes)
    stroke(
      c,
      x > 0
        ? `M${x + 4.4} ${y - 1.4}l2-1.2M${x + 3.4} ${y - 3.5}l1.6-1.7`
        : `M${x - 4.3} ${y - 1.4}l-2-1.2M${x - 3.3} ${y - 3.5}l-1.6-1.7`,
      1.1,
    );
}

/* Small star on the badges of the security guard */
function star(c: Ctx, x: number, y: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2,
      r = i % 2 ? 1.1 : 2.6;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = '#a86f1c';
  c.fill();
}

/* skin, iris, lid, lashes: face. jaw: key of HEAD, wide: broad shoulders, body: colour of the clothes.
   behind: behind the figure, clothes: inside the outline of the body, front: on top of the clothes,
   mouth, stressed: the mouths that replace it under stress, bearded: mouth on top of the beard, which is hair,
   face: wrinkles, freckles, brows: path, hair, hat (left out under bought hats), top: glasses and the like,
   glasses: a lens that can crack, tuft: colour of the hair if the brows have another one */
interface Bust extends Eyes {
  jaw?: keyof typeof HEAD;
  wide?: boolean;
  body: string;
  behind?: Part;
  clothes?: Part;
  front?: Part;
  mouth?: Part;
  stressed?: [MouthId, MouthId];
  bearded?: boolean;
  face?: Part;
  glasses?: boolean;
  tuft?: string;
  brows?: string;
  browWidth?: number;
  browColor?: string;
  hair: Part;
  hat?: Part;
  top?: Part;
  last?: Part;
}
/* What a portrait draws on top of an outfit. height: upper edge, back and over: replace the outfit's own back and top, null: none */
interface OutfitDetails {
  height?: number;
  over?: Part | null;
  back?: Part;
  front?: Part;
  detail?: Part;
}
/* The outfit together with its details */
type Dressed = Pick<Outfit, 'hat' | 'back'> &
  Pick<OutfitDetails, 'front' | 'detail'> & { top?: Outfit['top'] | null };
type Portrait = (c: Ctx, outfit?: Dressed, mood?: Mood) => void;
const bust =
  (o: Bust): Portrait =>
  (c, outfit, mood = 0) => {
    const mouth = mood && o.stressed ? MOUTHS[o.stressed[mood - 1]!] : o.mouth;
    if (mood) strayHair(c, o.tuft || o.browColor || INK, mood);
    outfit?.back?.(c, 0);
    pen(c);
    o.behind?.(c);
    form(c, 'M-6-42L-7-29Q1-22 9.5-29L9-42Z', o.skin, () =>
      patch(c, 'M-9-40Q1-29 12-38L12-33Q2-25-9-34Z', SHADE),
    );
    form(c, o.wide ? WIDE : BODY, o.body, () => {
      patch(c, 'M22-31Q19-18 20-4L40-4L40-31Z', SOFT);
      patch(c, 'M28-31Q25-18 26-4L40-4L40-31Z', SOFT);
      patch(c, 'M-24-27Q-29-20-30-4L-27-4Q-26.5-18-19-28Z', GLOW);
      /* sleeves */
      stroke(c, 'M-20.5-17Q-19.5-11-20-4M22.5-17Q21.5-11 22-4', 1.2);
      stroke(c, 'M-21-20l3.5 2.4M23-20l-3.5 2.4M-22-14l2 1', 0.8, SHADE);
      o.clothes?.(c);
    });
    o.front?.(c);
    outfit?.front?.(c);
    /* ears */
    for (const s of [-1, 1])
      form(
        c,
        s < 0
          ? 'M-13-52Q-19-54-19.4-48.5Q-19-42.5-13-43Z'
          : 'M15-51Q19.6-52.6 20-48Q19.6-43 15-43.4Z',
        o.skin,
        () =>
          stroke(c, s < 0 ? 'M-14-50Q-17.6-50-16.4-45' : 'M16-49.6Q18.6-49 17.4-45.6', 0.9, SHADE),
        1.4,
      );
    const jaw = HEAD[o.jaw || 'round'];
    form(c, jaw, o.skin, () => {
      /* shadow of the hair, on the right cheek and below the chin, light on the left */
      patch(c, 'M-18-70H20V-55Q12-59 3-58Q-8-57-18-51Z', SOFT);
      patch(c, 'M20-62Q13-50 14-44Q12-37 0-35.4Q12-31 20-38Z', SHADE);
      patch(c, 'M-15-50Q-14-42-9-38.6Q-15-37-18-44Z', 'rgba(255,255,255,.22)');
      for (const [x, r] of [
        [-9.5, 3.8],
        [12.5, 3.2],
      ] as const) {
        dot(c, x, -42, r, 'rgba(226,84,76,.2)', false, r * 0.66);
        dot(c, x, -42, r * 0.6, 'rgba(226,84,76,.17)', false, r * 0.4);
      }
    });
    if (mood) weary(c, mood);
    if (!o.bearded) mouth?.(c);
    o.face?.(c);
    patch(c, 'M2.6-43.4Q3.4-41.4 5.8-42.4Q5.6-40.8 3.8-41Q2.4-41.4 2.6-43.4Z', SHADE);
    stroke(c, 'M3.9-46.4Q6.6-43.4 5.5-42.4Q4.4-41.6 3-42.5', 1.15);
    for (const x of [-4, 8.5]) portraitEye(c, x, mood ? { ...o, ...stressedEye(x, mood, o) } : o);
    o.hair(c);
    if (o.bearded) mouth?.(c);
    if (o.brows) brows(c, o, mood);
    if (!outfit?.hat) o.hat?.(c);
    o.top?.(c);
    if (mood === 2 && o.glasses)
      stroke(c, 'M12.6-53L9.4-49.6L11.6-48L7.6-44.4M9.4-49.6L5.6-50.6M11.6-48L14-46', 0.7, '#fff');
    if (outfit) {
      pen(c);
      c.lineWidth = 1.8;
      outfit.top?.(c, 0);
      c.lineWidth = 1.2;
      outfit.detail?.(c);
    }
    if (mood) sweat(c, mood);
    o.last?.(c);
  };

/* Hair with strands: darker and lighter lines inside the shape */
const hair = (c: Ctx, d: string, color: string, dark?: string | null, light?: string) =>
  form(c, d, color, () => {
    if (dark) stroke(c, dark, 1, 'rgba(20,8,30,.4)');
    if (light) stroke(c, light, 1.3, 'rgba(255,255,255,.3)');
  });

const lips = 'rgba(150,40,50,.75)';
/* Open smile with teeth between two corners */
const smile = (c: Ctx, d: string, teeth: string) =>
  form(
    c,
    d,
    '#6b1f2e',
    () => {
      patch(c, teeth, '#fff');
      dot(c, 3, -34.8, 3.2, '#e2706c', false, 1.6);
    },
    1.2,
  );

/* Shirt collar with two points */
const collar = (c: Ctx, color = '#fff') => {
  form(
    c,
    'M-7.5-34L-10-29L-4-22.5L1.5-28.5Z',
    color,
    () => patch(c, 'M-10-29L-4-22.5L1.5-28.5L-4-25Z', SOFT),
    1.3,
  );
  form(
    c,
    'M10-34L12.6-29L7-22.5L1.5-28.5Z',
    color,
    () => patch(c, 'M12.6-29L7-22.5L1.5-28.5L7-25Z', SHADE),
    1.3,
  );
};
/* Lapels of a suit, the shirt shows in between */
const suit = (c: Ctx, color: string, light: string) => {
  patch(c, 'M-9-34L1.5-6L13-34Z', '#fff');
  patch(c, 'M-9-34L1.5-26L13-34L13-30L1.5-20L-9-30Z', SOFT);
  return () => {
    for (const d of [
      'M-8-33L-14-29.5L-14.4-24L-11-23L-13-20L1-4L1.5-7Q-6-18-8-33Z',
      'M11.5-33L17-29.5L17.4-24L14-23L16-20L2-4L1.5-7Q9-18 11.5-33Z',
    ])
      form(c, d, color, null, 1.3);
    stroke(
      c,
      'M-13-28.6L-13-25L-9.8-23.6L-11.4-20.4L-1-9M16-28.6L16-25L13-23.6L14.4-20.4L4.4-9',
      0.8,
      light,
    );
  };
};
const tie = (c: Ctx, color: string, pattern: string) => {
  form(
    c,
    'M-.8-25L4-25L4.6-15L6.4-4H-3L-1.4-15Z',
    color,
    () => {
      stroke(c, 'M-3-19L6-23.5M-4-13.5L7-18.5M-5-8L8-13', 1.6, pattern);
      patch(c, 'M3-26H8V-3H4Z', SHADE);
    },
    1.3,
  );
  form(c, 'M-2-29.4H5L4-24.4H-.8Z', color, () => patch(c, 'M2-30H6V-24H2Z', SHADE), 1.3);
};

/* ---------- Stress ---------- */

/* How a character looks after the highest stress level won with it: 0 as always, 1 stressed, 2 at the end */
export type Mood = 0 | 1 | 2;
export const moodOf = (stress: number): Mood =>
  stress >= STRESS.length ? 2 : stress >= STRESSED ? 1 : 0;

type MouthId = 'wavy' | 'frown' | 'teeth' | 'grin' | 'scream';
const MOUTHS: Record<MouthId, Part> = {
  wavy: (c) => stroke(c, 'M-2.6-37.4Q-1-39.8.6-37.9T3.8-37.9T7-37.9T9.8-38.8', 1.5),
  frown: (c) => {
    stroke(c, 'M-2-36.2Q3.4-40.8 9.2-36.8', 1.5);
    stroke(c, 'M1.8-35.2h3.6', 0.8, SHADE);
  },
  /* clenched */
  teeth: (c) =>
    form(
      c,
      'M-3.4-39.6Q3.2-41 9.8-39.8Q10.8-37.6 9.2-35.4Q3.2-34.6-2.6-35.4Q-4.4-37.4-3.4-39.6Z',
      '#fff',
      () => stroke(c, 'M-4-37.6H11M-1-41V-34M1.8-41V-34M4.6-41V-34M7.4-41V-34', 0.55, '#6d6474'),
      1.3,
    ),
  /* too wide to be happy */
  grin: (c) => {
    form(
      c,
      'M-6.4-42Q3-37.6 12.4-42.4Q11.6-34.6 3-34.6Q-5-34.8-6.4-42Z',
      '#fff',
      () => {
        stroke(c, 'M-6-38.6Q3-35.6 12-39', 0.55, '#6d6474');
        stroke(
          c,
          'M-3.4-42V-34M-.6-42V-34M2.2-42V-34M5-42V-34M7.8-42V-34M10.2-42V-34',
          0.55,
          '#6d6474',
        );
      },
      1.4,
    );
    stroke(c, 'M-7.6-43Q-7.4-41.4-6-41M13.6-43.4Q13.4-41.8 12-41.4', 1);
  },
  scream: (c) =>
    form(
      c,
      'M-2.8-37Q-2.6-41.2 3.2-41.2Q9.2-41.2 9.4-37Q9-34.8 3.2-34.8Q-2.4-34.8-2.8-37Z',
      '#6b1f2e',
      () => {
        patch(c, 'M-3-42H10V-39.4Q3.2-38.4-3-39.4Z', '#fff');
        dot(c, 3.4, -34.6, 3.4, '#e2706c', false, 1.6);
      },
      1.4,
    ),
};

/* The left eye twitches at the end, the right one is wide open, both with small pupils */
const stressedEye = (x: number, mood: Mood, { lid = 0.15 }: Eyes): Partial<Eyes> =>
  mood === 1
    ? { lid: Math.min(0.5, lid + 0.14), size: 0.88 }
    : x < 0
      ? { lid: 0.4, size: 0.6, look: 1.1, sore: true }
      : { lid: 0, size: 0.52, look: -0.5, sore: true };

/* Bags under the eyes, at the end also a red head */
function weary(c: Ctx, mood: Mood) {
  if (mood === 2) {
    for (const [x, r] of [
      [-10, 5],
      [12.6, 4.4],
    ] as const)
      dot(c, x, -41.6, r, 'rgba(220,58,53,.3)', false, r * 0.62);
  }
  for (const x of [-4, 8.5]) {
    patch(
      c,
      `M${x - 4.6}-44.2Q${x}-41.8 ${x + 4.6}-44.2Q${x + 3.2}-40.4 ${x}-40.4Q${x - 3.2}-40.4 ${x - 4.6}-44.2Z`,
      `rgba(110,50,120,${mood === 2 ? 0.55 : 0.36})`,
    );
    stroke(c, `M${x - 3.8}-42.2Q${x}-40 ${x + 3.8}-42.2`, 0.9, 'rgba(90,35,85,.65)');
  }
}

/* Worried first, their inner ends go up. At the end one jumps up and the other one is pulled down. */
function brows(c: Ctx, o: Bust, mood: Mood) {
  const [left, right] = o.brows!.split(/(?=M)/),
    turn = ([0, 0.3, 0.1] as const)[mood],
    lift = ([0, 0.4, -1.2] as const)[mood];
  for (const [d, x, angle, y] of [
    [left!, -4.8, mood === 2 ? 0.34 : -turn, mood === 2 ? 1.2 : -lift],
    [right!, 9.2, turn, mood === 2 ? -2.6 : -lift],
  ] as const) {
    c.save();
    c.translate(x, -56.6 + y);
    c.rotate(mood ? angle : 0);
    c.translate(-x, 56.6);
    stroke(c, d, o.browWidth || 2, o.browColor || INK);
    c.restore();
  }
}

/* Tufts that stand off the head: where they start, where they point and how wide they are.
   Behind the head, so that they also show under hats. */
const TUFTS = [
    [-14, -61, -22, -66, 4],
    [-15.6, -54, -23.4, -56, 3.6],
    [16, -61, 24, -65.4, 4],
    [17, -54, 25, -55, 3.6],
  ] as const,
  WILD = [
    [-13, -65, -20, -74, 5],
    [-16, -57, -26, -61.4, 4.4],
    [-15.6, -50, -24.6, -48.6, 4],
    [-7, -68, -10.4, -78, 5],
    [8, -68, 11.4, -78.6, 5],
    [14.6, -65, 22, -74, 5],
    [17.4, -57, 28, -61, 4.4],
    [17, -50, 26, -48, 4],
  ] as const;
function strayHair(c: Ctx, color: string, mood: Mood) {
  pen(c);
  for (const [x, y, u, v, wide] of mood === 2 ? WILD : TUFTS) {
    const n = Math.hypot(u - x, v - y),
      a = ((v - y) / n) * wide * 0.5,
      b = ((x - u) / n) * wide * 0.5,
      /* the tip hangs a little to one side */
      m = (x + u) / 2 + a * 0.7,
      q = (y + v) / 2 + b * 0.7;
    form(
      c,
      `M${x + a} ${y + b}Q${m + a * 0.6} ${q + b * 0.6} ${u} ${v}Q${m - a * 0.7} ${q - b * 0.7} ${x - a} ${y - b}Z`,
      color,
      null,
      1.3,
    );
  }
}

function sweat(c: Ctx, mood: Mood) {
  for (const [x, y, r] of [
    [-12.6, -47, 1],
    [15, -52, 0.85],
    ...(mood === 2
      ? ([
          [-10.6, -40.6, 0.8],
          [13.6, -42, 1],
        ] as const)
      : []),
  ] as const)
    form(
      c,
      `M${x} ${y - 3.6 * r}Q${x + 2.6 * r} ${y} ${x + 1.7 * r} ${y + 1.5 * r}Q${x} ${y + 3 * r} ${x - 1.7 * r} ${y + 1.5 * r}Q${x - 2.6 * r} ${y} ${x} ${y - 3.6 * r}Z`,
      '#8fd8ff',
      () => dot(c, x - 0.6 * r, y + 0.5 * r, 0.6 * r, '#fff', false),
      0.9,
    );
}

export const PORTRAITS: Record<CharacterId, Portrait> = {
  /* tired, tie loosened, stubble */
  hero: bust({
    tuft: '#5a3825',
    skin: '#f3c19b',
    body: '#f6f8ff',
    iris: '#7a5230',
    lid: 0.46,
    brows: 'M-9-55.6Q-5-57.6-.6-55.4M5-55.6Q9-57.8 13.4-55',
    browColor: '#4a2d1d',
    clothes: (c) => {
      stroke(c, 'M1.5-22V-4', 0.9, SHADE);
      stroke(c, 'M-14-26L-9-15M16-25L11-16M-15-10l5 2', 0.9, SHADE);
      form(c, 'M11-17H20.4V-6L15.7-4L11-6Z', '#e4e9f7', null, 1);
      box(c, 13, -20.4, 1.8, 6, 0.6, '#3d6fd1', false);
      box(c, 16.4, -19.6, 1.8, 5, 0.6, '#dc3a35', false);
      stroke(c, 'M11-14.6H20.4', 0.8, SHADE);
    },
    front: (c) => {
      c.save();
      c.translate(1.5, -25);
      c.rotate(0.13);
      c.translate(-1.5, 27);
      tie(c, '#dc3a35', 'rgba(255,255,255,.45)');
      c.restore();
      collar(c);
    },
    mouth: (c) => {
      stroke(c, 'M-1.8-38Q3-39.4 8-37.4', 1.4);
      stroke(c, 'M2-36.2h3', 0.8, SHADE);
    },
    stressed: ['wavy', 'scream'],
    face: (c) => {
      for (let i = 0; i < 26; i++)
        dot(c, -8.5 + ((i * 7.3) % 21), -39.6 + ((i * 2.7) % 4.4), 0.32, 'rgba(70,40,40,.45)');
      /* bags under the eyes */
      for (const x of [-4, 8.5]) {
        patch(
          c,
          `M${x - 4.4}-44Q${x}-41.6 ${x + 4.4}-44Q${x + 3}-40.4 ${x}-40.4Q${x - 3}-40.4 ${x - 4.4}-44Z`,
          'rgba(150,80,125,.45)',
        );
        stroke(c, `M${x - 3.8}-42.2Q${x}-40 ${x + 3.8}-42.2`, 0.9, 'rgba(110,50,90,.6)');
      }
    },
    hair: (c) => {
      stroke(c, 'M-4-69Q-7-75-3-78M1-69Q1-74 5-75.6', 2.8);
      stroke(c, 'M-4-69Q-7-75-3-78M1-69Q1-74 5-75.6', 1.1, '#5a3825');
      hair(
        c,
        'M-17.5-49Q-20.5-70-3-70Q1-74 8-70Q21-67 18-49Q16.6-54 14-58Q12-56.4 11-59.6Q7-56 5-60Q0-55.6-3-59.4Q-7-54.4-11-57Q-14.6-54.6-17.5-49Z',
        '#5a3825',
        'M-8-69Q-13-65-14-57M-2-69Q-6-65-7-59M7-69Q5-65 5-61M12-67Q14-63 14-59',
        'M-12-65Q-9-68-5-68.4M3-69Q7-70 10-68',
      );
    },
  }),

  /* eager, name badge on a lanyard */
  intern: bust({
    tuft: '#d5542b',
    skin: '#c98a5f',
    body: '#8fd9c4',
    iris: '#3f8a55',
    lid: 0.05,
    lashes: true,
    brows: 'M-9-56Q-5-59-.6-57M5-57Q9-59.2 13.4-56',
    browColor: '#a33a18',
    browWidth: 1.7,
    behind: (c) =>
      hair(
        c,
        'M-10-64Q-22-72-29-61Q-34-50-28-38Q-29-30-23-27Q-25-34-20-39Q-15-46-15-54Z',
        '#d5542b',
        'M-16-65Q-27-60-26-42M-14-60Q-22-54-23-40',
        'M-24-64Q-30-57-28-47',
      ),
    clothes: (c) => {
      stroke(c, 'M-9-29Q1-21 12-29', 1.2);
      stroke(c, 'M-10-26.6Q1-18.6 13-26.6', 0.9, 'rgba(255,255,255,.6)');
      stroke(c, 'M-14-23L-11-14M17-22L14-14', 0.9, SHADE);
    },
    front: (c) => {
      band(c, 'M-6.6-31L1.5-15L10-31', 1.7, '#dc3a35', 1.8);
      form(
        c,
        'M-7-17.6Q-7-18.6-6-18.6H9Q10-18.6 10-17.6V-4H-7Z',
        '#fff',
        () => {
          patch(c, 'M-7-19H10V-15.6H-7Z', '#ff9dae');
          box(c, -5.4, -14, 5.4, 7, 0.8, '#cfe3e2', false);
          dot(c, -2.7, -11.6, 1.5, '#c98a5f');
          patch(c, 'M-5-7Q-2.7-11-.4-7Z', '#8fd9c4');
          stroke(c, 'M2-12.6h6M2-10.2h4.4M2-7.8h5', 0.9, '#8c8494');
        },
        1.2,
      );
      box(c, 0, -20, 3, 2.6, 0.6, '#c9c4cf', false);
    },
    mouth: (c) => {
      smile(
        c,
        'M-3.4-39.6Q3-38 9-39.8Q7.4-34.6 3-34.8Q-2-35-3.4-39.6Z',
        'M-5-41H11L8.4-37.4Q3-36.4-2.4-37.4Z',
      );
    },
    stressed: ['teeth', 'grin'],
    face: (c) => {
      for (const [x, y] of [
        [-10, -44],
        [-8, -42.6],
        [-11.4, -42],
        [12, -43.6],
        [14, -42.6],
        [12.6, -41.6],
      ] as const)
        dot(c, x, y, 0.5, '#9a5a38');
    },
    hair: (c) => {
      hair(
        c,
        'M-17.5-47Q-21-71 1-71.5Q21.5-71 18-47Q17.4-55 12.6-59.6Q9.4-56.4 8-61Q-2-53-13-55Q-16-52-17.5-47Z',
        '#d5542b',
        'M6-69Q-3-61-12-59M10-67Q3-59-7-56.4M11-66Q15-61 16-55',
        'M-13-62Q-9-68-3-69.4M-9-61Q-4-66 1-68',
      );
      band(c, 'M-15.6-61Q-13.6-65-11-66.6', 1.8, '#ffd94a', 1.8);
      dot(c, -16.6, -41.4, 1.3, '#ffd94a', false);
    },
  }),

  /* walrus moustache, dungarees, keys */
  janitor: bust({
    skin: '#eeb08c',
    body: '#3d72b8',
    wide: true,
    jaw: 'broad',
    iris: '#4a7fb0',
    lid: 0.25,
    brows: 'M-9.6-54.6Q-5-57.4-.4-54.6M4.8-54.6Q9-57.4 13.8-54.6',
    browColor: '#a9a3b0',
    browWidth: 3,
    clothes: (c) => {
      collar(c, '#5a8bd0');
      stroke(c, 'M1.5-24V-18', 1);
      form(
        c,
        'M-12-17Q-12-19-10-19H13Q15-19 15-17V-3H-12Z',
        '#2c5691',
        () => {
          stroke(c, 'M-10.4-17.2H13.4M-10.4-17V-3M13.4-17V-3', 0.8, 'rgba(255,255,255,.45)');
        },
        1.3,
      );
      form(
        c,
        'M-5-12.6H8V-3H-5Z',
        '#264a7d',
        () => stroke(c, 'M-3.8-11.4H6.8', 0.7, 'rgba(255,255,255,.45)'),
        1,
      );
      stroke(c, 'M3-16L3-9', 1.8, '#c9c4cf');
      dot(c, 3, -16.8, 1.8, '#c9c4cf');
      for (const [a, b] of [
        [-9, -18],
        [12, 21],
      ] as const) {
        band(c, `M${a}-17L${b}-32`, 4, '#2c5691', 2.2);
        dot(c, a, -16.6, 1.8, '#ffd94a', false);
        dot(c, a, -16.6, 0.7, '#a87412');
      }
    },
    face: (c) => {
      stroke(
        c,
        'M-11-46.6l-2.6-1M-11-45l-2.6.6M15-46.6l1.8-1M15-45l1.8.6',
        0.8,
        'rgba(120,50,40,.55)',
      );
      for (const x of [-4, 8.5])
        stroke(c, `M${x - 3}-42.6Q${x}-41.2 ${x + 3}-42.6`, 0.8, 'rgba(120,50,40,.5)');
      stroke(c, 'M-6-62Q1-64 8-62M-4-59.6Q1-61 6-59.6', 0.8, 'rgba(120,50,40,.4)');
      stroke(c, 'M-10-63Q-7-65-4-65.4', 1.8, 'rgba(255,255,255,.65)');
    },
    hair: (c) => {
      hair(c, 'M-15.6-55Q-20-54-18.6-47Q-16.6-45-15-47Z', '#c9c4cf');
      hair(c, 'M17-55Q21-54 19.6-47Q18.6-45 17.4-47Z', '#c9c4cf');
      form(
        c,
        'M.6-43Q1-46.4 4-46.4Q7.4-46.4 7.6-43Q7.2-40.4 4-40.4Q1-40.4 .6-43Z',
        '#e89a78',
        null,
        1.2,
      );
      dot(c, 3, -44, 0.9, 'rgba(255,255,255,.6)');
      hair(
        c,
        'M4-41.4Q9-44 14-40Q17-37 18-38Q16-32 9-33.4Q5-34 3.6-36Q2-34-3-33.4Q-10-32-12.6-38Q-10-37-7-40Q-2-44 4-41.4Z',
        '#d8d4de',
        'M2-40Q-3-39-7-35.6M1-38.6Q-2-37-4-35M6-40Q11-39 14-35.6M6.6-38.6Q9-37 11-35',
      );
    },
    hat: (c) => {
      form(c, 'M-17.6-55Q-18.6-75 1-75.6Q20-75 19-55Q1-61-17.6-55Z', '#dc3a35', () => {
        patch(c, 'M10-76Q16-66 14-55H24V-76Z', SHADE);
        stroke(c, 'M1-75.6Q-6-68-6.4-58M1-75.6Q9-68 9.4-58', 0.9, 'rgba(60,10,20,.5)');
        stroke(c, 'M-13-66Q-11-71-6-72.6', 2, GLOW);
      });
      dot(c, 1, -75.4, 1.6, '#a82a2a', false);
      form(
        c,
        'M-14-57.4Q8-64 26-56Q28-53.6 25-53Q8-59-13-54.6Q-15.6-55.6-14-57.4Z',
        '#a82a2a',
        () => stroke(c, 'M-11-57Q10-61.6 24-55.4', 0.8, 'rgba(255,255,255,.4)'),
      );
      form(
        c,
        'M-3.4-69H6.4V-62H-3.4Z',
        '#ffd94a',
        () => {
          stroke(c, 'M-1.4-67L3.6-63.6M3.6-67.4L1.2-64.6', 1.4, '#8a5a10');
        },
        1,
      );
    },
  }),

  /* headset, green light of the monitor in the glasses */
  it: bust({
    tuft: '#28202f',
    glasses: true,
    skin: '#f0c9a4',
    body: '#6a4c93',
    jaw: 'narrow',
    iris: '#5a4a86',
    lid: 0.3,
    brows: 'M-9-56.4Q-5-57.4-.6-56M5-57.4Q9-59.4 13.4-57',
    browColor: '#28202f',
    behind: (c) =>
      hair(
        c,
        'M-17-56Q-26-40-22-26Q-14-22-8-26L11-26Q18-22 24-26Q28-40 19-56Z',
        '#28202f',
        'M-19-50Q-22-38-19-27M21-50Q24-38 21-27',
        'M-20-46Q-22-40-21-34',
      ),
    clothes: (c) => {
      form(
        c,
        'M-12-33Q-16-26-8-21Q1-16 11-21Q19-26 15-33Q8-24 1.5-24Q-6-24-12-33Z',
        '#7d5dab',
        () => patch(c, 'M-12-30Q1-14 15-30V-16H-14Z', SHADE),
        1.3,
      );
      stroke(c, 'M-5-22L-6-12M8-22L9.4-11', 1.7, '#fff');
      box(c, -7, -12.4, 2, 3, 0.6, '#c9c4cf', false);
      box(c, 8.4, -11.4, 2, 3, 0.6, '#c9c4cf', false);
      /* command prompt */
      stroke(c, 'M-15-14l4 3l-4 3M-9.4-7.6h5', 1.6, '#8ff0a8');
    },
    mouth: (c) => {
      stroke(c, 'M-1-37.6Q4-36.6 8.6-39.6', 1.4);
      stroke(c, 'M8.4-40.6Q9.8-39.8 9.4-38.6', 0.9, SHADE);
      stroke(c, 'M1-35.6h4', 0.8, SHADE);
    },
    stressed: ['wavy', 'scream'],
    face: (c) => {
      for (const [x, y] of [
        [-8, -40],
        [-9.4, -38.4],
        [11, -39.6],
      ] as const)
        dot(c, x, y, 0.45, 'rgba(160,60,60,.6)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-40Q-22-71 1-71.5Q23.4-71 19-40Q16-46 15.4-55Q8-56 4-62Q0-55-13.6-54.6Q-14-46-17-40Z',
        '#28202f',
        'M3-70Q0-61-9-57M5-70Q9-61 14-58M-10-68Q-16-60-16-50',
        'M-12-63Q-9-68-4-69.6M9-69Q14-66 16-60',
      ),
    top: (c) => {
      for (const x of [-4.4, 8.6]) {
        form(
          c,
          `M${x - 6}-52.6Q${x - 6}-54 ${x - 4.6}-54H${x + 4.6}Q${x + 6}-54 ${x + 6}-52.6V-46Q${x + 5.6}-43 ${x + 2}-43H${x - 2}Q${x - 5.6}-43 ${x - 6}-46Z`,
          'rgba(143,240,168,.2)',
          () => {
            stroke(c, `M${x - 4.4}-50.6h5M${x - 4.4}-48.8h3`, 0.8, 'rgba(190,255,205,.85)');
            patch(c, `M${x + 1}-43L${x + 4}-54H${x + 6}L${x + 3}-43Z`, 'rgba(255,255,255,.3)');
          },
          1.7,
        );
      }
      stroke(c, 'M1.6-50.6Q2.2-51.4 2.8-50.6M-10.4-51L-15-52M14.6-51L18-52', 1.5);
    },
    last: (c) => {
      band(c, 'M-18.6-52Q-19-74 1-74.6Q21-74 20.6-52', 2.6, '#4b4562', 2.4);
      stroke(c, 'M-16-62Q-12-72-1-73.4', 0.9, 'rgba(255,255,255,.5)');
      for (const x of [-23, 17.6])
        form(
          c,
          `M${x}-54Q${x}-56 ${x + 2}-56H${x + 5}Q${x + 7}-56 ${x + 7}-54V-43Q${x + 7}-41 ${x + 5}-41H${x + 2}Q${x}-41 ${x}-43Z`,
          '#8ff0a8',
          () => {
            patch(c, `M${x + 4}-57H${x + 8}V-40H${x + 4}Z`, SHADE);
            stroke(c, `M${x + 1.8}-53V-46`, 1, GLOW);
          },
        );
      band(c, 'M-20-41Q-18-34.6-7-35.6', 1.2, '#4b4562', 1.6);
      dot(c, -6, -35.8, 2, '#4b4562', true, 1.5);
    },
  }),

  /* strict, pencil behind the ear, calculator in the pocket */
  accountant: bust({
    tuft: '#8c6a4f',
    glasses: true,
    skin: '#f3cdb0',
    body: '#a8405a',
    jaw: 'narrow',
    iris: '#4d7a8c',
    lid: 0.32,
    lashes: true,
    brows: 'M-9-55Q-5-58.4-.8-55.6M5.2-57Q9-60 13.4-56.6',
    browColor: '#6a4c36',
    browWidth: 1.6,
    behind: (c) => {
      dot(c, -3, -72, 7, '#8c6a4f', false);
      form(c, 'M-10-72Q-10-79.4-2.6-79.4Q5-79.4 5-72Q5-66-3-66Q-10-66-10-72Z', '#8c6a4f', () =>
        stroke(c, 'M-8-70Q-4-78 2-76M-6-68Q-1-74 4-72', 1, 'rgba(20,8,30,.4)'),
      );
    },
    clothes: (c) => {
      const lapels = suit(c, '#c05a74', 'rgba(255,255,255,.35)');
      for (const y of [-19, -14]) dot(c, 1.5, y, 0.8, '#c9a0ac');
      lapels();
      form(c, 'M12-14.6H22V-3H12Z', '#96364e', null, 1.1);
      form(
        c,
        'M13-20H20.6V-13H13Z',
        '#28202f',
        () => {
          box(c, 14, -19, 5.6, 2.2, 0.4, '#8ff0a8', false);
          for (const x of [14.8, 16.8, 18.8]) dot(c, x, -15.2, 0.6, '#fff');
        },
        1,
      );
    },
    front: (c) => {
      for (const d of ['M-7-33L-9-28.6L-3-24.4L1.5-28.4Z', 'M10-33L12-28.6L6-24.4L1.5-28.4Z'])
        form(c, d, '#fff', null, 1.2);
      dot(c, 1.5, -26.6, 1.9, '#ffd94a', false);
      dot(c, 1.5, -26.6, 1.2, '#dc3a35');
    },
    mouth: (c) => {
      form(
        c,
        'M-.6-38.4Q1.6-39.8 3.4-39Q5.4-39.8 7.4-38.4Q5.4-36.2 3.4-36.2Q1.4-36.2-.6-38.4Z',
        '#c4485a',
        () => stroke(c, 'M-1-38.2Q3.4-37.6 8-38.2', 0.8, INK),
        0.9,
      );
    },
    stressed: ['frown', 'teeth'],
    face: (c) => {
      dot(c, 9.6, -38.6, 0.6, '#7a4a3a');
    },
    hair: (c) => {
      hair(
        c,
        'M-17-47Q-20.6-71 1-71.5Q22-71 18.6-47Q17.6-57 9-62Q4-64-1-62.6Q-14-58-17-47Z',
        '#8c6a4f',
        'M-2-70Q-13-65-15-55M0-68Q-7-65-11-59M4-70Q15-66 17-55M4-67Q10-64 13-59.6',
        'M-13-61Q-11-66-6-68M10-67.6Q14-65 15.6-60.6',
      );
      for (const x of [-17, 18.4]) dot(c, x, -41.6, 1.5, '#fff', false);
      stroke(c, 'M-17-43.6v.6M18.4-43.6v.6', 1);
    },
    top: (c) => {
      for (const x of [-4.2, 8.8]) {
        dot(c, x, -48.2, 6.3, 'rgba(255,255,255,.14)');
        c.save();
        c.lineWidth = 1.7;
        c.strokeStyle = '#7a2438';
        c.beginPath();
        c.ellipse(x, -48.2, 6.3, 6.1, 0, 0, 7);
        c.stroke();
        c.restore();
        stroke(c, `M${x + 1}-52.8Q${x + 4}-51.6 ${x + 4.6}-49`, 1, 'rgba(255,255,255,.75)');
      }
      stroke(c, 'M2-49Q2.4-49.8 2.8-49M-10.4-49L-15-50.4M15-49L18-50.4', 1.6, '#7a2438');
      /* pencil */
      band(c, 'M-22-61L-9.6-54.6', 2.6, '#ffd94a', 2);
      stroke(c, 'M-21.6-61.4L-9.8-55.4', 0.8, 'rgba(255,255,255,.7)');
      stroke(c, 'M-23-61.6L-21.4-60.8', 2.8, '#ff9dae');
      stroke(c, 'M-9.4-54.6L-7.8-53.8', 1.4, '#f4dcae');
    },
  }),

  /* beard, woolly hat, a fresh coffee */
  barista: bust({
    skin: '#a9704a',
    body: '#f4ead2',
    jaw: 'broad',
    iris: '#6b4426',
    lid: 0.24,
    brows: 'M-9.4-55.4Q-5-58-.6-55.8M5-55.8Q9-58 13.8-55.4',
    browColor: '#2c1c17',
    browWidth: 2.6,
    clothes: (c) => {
      stroke(c, 'M-9-29Q1-22 12-29', 1.1);
      form(
        c,
        'M-11-19Q1.5-15.6 14-19L15-3H-12Z',
        '#3f7d4e',
        () => {
          stroke(c, 'M-10-17.4Q1.5-14 13-17.4', 0.8, 'rgba(255,255,255,.5)');
          form(
            c,
            'M-6-10.6H9V-3H-6Z',
            '#36704a',
            () => stroke(c, 'M-5-9.4H8', 0.7, 'rgba(255,255,255,.5)'),
            0.9,
          );
        },
        1.3,
      );
      stroke(c, 'M-10.6-19L-13-32M13.6-19L16-32', 4);
      stroke(c, 'M-10.6-19L-13-32M13.6-19L16-32', 2, '#3f7d4e');
    },
    bearded: true,
    mouth: (c) => {
      smile(
        c,
        'M-2.4-39Q3-38 9-39.2Q7.6-34.8 3-35Q-1.4-35.2-2.4-39Z',
        'M-4-41H11L8.4-37.2Q3-36.4-1.8-37.2Z',
      );
    },
    stressed: ['teeth', 'scream'],
    top: (c) => {
      stroke(c, 'M-4.6-39.6Q-1-42.4 3.4-40.8Q8-42.4 11-39.6', 2.6, '#3a2620');
    },
    face: (c) => {
      patch(c, 'M-10-43Q3-45 13-43L12-40H-9Z', 'rgba(40,20,20,.25)');
    },
    hair: (c) => {
      hair(
        c,
        'M-15.6-50Q-15-43-9-42Q-3-43 3.6-41.6Q10-43 14-42Q17.4-43 17.6-50Q20-36 13-31Q7-27.6 2-27.6Q-5-27.6-11-31Q-18-37-15.6-50Z',
        '#3a2620',
        'M-12-41Q-13-36-8-32M-6-40Q-6-34-3-30M12-41Q14-36 10-32M7-40Q7-34 5-30M1.6-34V-29',
        'M-13-41Q-13.6-37-11-34M-9-39Q-9-36-7-33.6',
      );
    },
    hat: (c) => {
      form(c, 'M-17-56Q-21-77 0-78Q22-77 19-56Z', '#d9822b', () => {
        for (let x = -18; x < 22; x += 4.4)
          stroke(c, `M${x}-56Q${x * 0.8 - 1}-68 ${x * 0.5}-78`, 1.2, 'rgba(90,35,0,.38)');
        for (const y of [-63, -67, -71])
          stroke(c, `M-18 ${y}Q0 ${y - 4} 19 ${y}`, 0.6, 'rgba(255,240,200,.35)');
        patch(c, 'M12-80Q17-68 14-55H26V-80Z', SHADE);
      });
      form(
        c,
        'M-18.4-61Q1-67.4 20.4-61Q21.4-57 20.6-54.6Q1-60.6-18.6-54.6Q-19.4-57-18.4-61Z',
        '#b5641a',
        () => {
          for (let x = -17; x < 21; x += 2.7) stroke(c, `M${x}-66V-53`, 0.8, 'rgba(70,25,0,.45)');
        },
      );
      form(
        c,
        'M9.6-63.6H16V-58H9.6Z',
        '#f4ead2',
        () => stroke(c, 'M11-61h3.6M11-59.6h2.4', 0.7, '#8a4f2c'),
        0.9,
      );
    },
    last: (c) => {
      /* cup with steam and the hand around it */
      stroke(
        c,
        'M21-36Q18.6-39 21-42Q23.4-45 21-48M27-36Q24.6-39 27-42Q29.4-45 27-48',
        1.7,
        'rgba(255,255,255,.8)',
      );
      form(
        c,
        'M15.6-30H32L30-6H17.6Z',
        '#fff',
        () => {
          patch(c, 'M26-31H34V-5H25Z', SHADE);
          patch(c, 'M15-23H33V-13H15Z', '#c98a4f');
          stroke(c, 'M20-20.6Q24-14 28-20.6Q24-23 20-20.6', 1, '#5b331c');
        },
        1.4,
      );
      form(
        c,
        'M14.4-33.6H33.2V-29.4H14.4Z',
        '#8a4f2c',
        () => stroke(c, 'M16-32.4h10', 0.9, GLOW),
        1.4,
      );
      form(
        c,
        'M12-12Q17-16 22-14Q24-12.6 21.6-11.6Q25-11 23.4-8.8Q24.6-7 22-6L20-3H10Z',
        '#a9704a',
        () => stroke(c, 'M21-11.6h-4M22.6-8.8h-5', 0.8, SHADE),
        1.3,
      );
    },
  }),

  /* suit, slicked-back hair, laser pointer ready */
  lead: bust({
    tuft: '#77707f',
    skin: '#eeb08c',
    body: '#2f4a78',
    wide: true,
    jaw: 'broad',
    iris: '#46698c',
    lid: 0.34,
    brows: 'M-10-55.4Q-5-55.8-.4-53.6M4.8-53.6Q9-56 14-56.2',
    browColor: '#5c5664',
    browWidth: 2.6,
    clothes: (c) => {
      for (let x = -28; x < 34; x += 4) stroke(c, `M${x}-33V-3`, 0.45, 'rgba(255,255,255,.2)');
      const lapels = suit(c, '#3b5a90', 'rgba(255,255,255,.35)');
      tie(c, '#2f9e5b', 'rgba(255,255,255,.4)');
      lapels();
      form(c, 'M-18-15L-16.4-19L-14.6-16.4L-12.6-19.4L-10.6-15Z', '#fff', null, 1);
      stroke(c, 'M-18.4-14.4H-10.2', 1.3);
    },
    front: (c) => collar(c),
    mouth: (c) => {
      form(
        c,
        'M-3-38.4Q4-37.6 10.6-40.4Q8.6-35.4 3.4-35.4Q-1-35.6-3-38.4Z',
        '#fff',
        () => stroke(c, 'M-.4-39V-35M2.4-39V-35M5.2-39V-35M8-40V-35', 0.5, '#b9b3c0'),
        1.2,
      );
      stroke(c, 'M2.4-34.8Q3.4-35.4 4.4-34.8', 0.9, SHADE);
    },
    stressed: ['frown', 'grin'],
    face: (c) => {
      stroke(c, 'M11-41.4Q12.2-40.4 11.6-39M-5.4-41Q-6.4-38.6-5-37', 0.9, 'rgba(120,50,40,.55)');
      stroke(c, 'M-5-61Q1-62 7-61M1.2-55v2.4M3-55v2.4', 0.8, 'rgba(120,50,40,.45)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-45Q-21-59-17-65Q-12-73 3-72.4Q17-71.6 18.6-62Q19.6-54 18.4-45Q16.4-49 16-55Q12-62 5-62.6Q-6-63-12.6-56Q-14-49-17-45Z',
        '#77707f',
        'M-13-60Q-6-69 8-69.6M-11-60Q-3-66 10-66.4M-6-62Q2-65 12-63.6M-16.4-56V-48M17.6-56V-49',
        'M-14-64Q-9-70 0-70.6M-10-63Q-4-67 3-67.6',
      ),
    last: (c) => {
      /* hand with the laser pointer */
      stroke(c, 'M30-26L38-33', 1.2, 'rgba(255,74,61,.7)');
      band(c, 'M20.6-17L29-24.6', 3.4, '#c9c4cf', 2.2);
      stroke(c, 'M21-18.4L27.8-24.6', 0.9, '#fff');
      dot(c, 24.6, -20.8, 0.8, '#dc3a35');
      dot(c, 30, -25.6, 2.6, 'rgba(255,74,61,.45)');
      dot(c, 30, -25.6, 1.4, '#ffd0c8');
      form(
        c,
        'M15-10Q15-17 20-17.6Q22-19.6 24-18Q26-17 25-14.6Q26.6-12 25-10Q25-7 23-5V-2H15Z',
        '#eeb08c',
        () => stroke(c, 'M24.6-14.4h-4.6M25-11h-4.6M24-8h-4', 0.9, SHADE),
        1.4,
      );
    },
  }),

  /* cap backwards, gap in the teeth, freckles */
  apprentice: bust({
    tuft: '#e0a63a',
    skin: '#f6d0ae',
    body: '#f08a3c',
    iris: '#4a90c4',
    lid: 0,
    brows: 'M-9.4-56.6Q-5-60-.6-58M5-58Q9-60 13.8-56.6',
    browColor: '#a8742a',
    browWidth: 1.8,
    behind: (c) =>
      form(c, 'M-24-34Q-32-32-31-20V-5H-14V-34Z', '#3f7d8c', () => {
        patch(c, 'M-22-36H-10V0H-20Z', SHADE);
        stroke(c, 'M-28-26V-5', 1, GLOW);
      }),
    clothes: (c) => {
      form(
        c,
        'M-12-32Q-16-26-8-21.6Q1-17 11-21.6Q19-26 15-32Q8-25 1.5-25Q-6-25-12-32Z',
        '#ff9f55',
        () => patch(c, 'M-14-28Q1-15 17-28V-16H-14Z', SHADE),
        1.3,
      );
      stroke(c, 'M-4-21.6L-4.6-13M7-21.6L7.4-12', 1.7, '#fff');
      form(c, 'M-10-8Q1.5-11 13-8L15-3H-12Z', '#cc6a22', null, 1.1);
      for (const x of [-16, 19]) {
        band(c, `M${x}-33Q${x * 1.08}-20 ${x * 1.02}-3`, 4.2, '#3f7d8c', 2.2);
        stroke(
          c,
          `M${x - 1.2}-31Q${x * 1.08 - 1.4}-20 ${x * 1.02 - 1.2}-4`,
          0.6,
          'rgba(255,255,255,.55)',
        );
      }
    },
    mouth: (c) => {
      smile(
        c,
        'M-5-40.4Q3-38.6 11-40.8Q9.6-34.4 3-34.6Q-3.4-34.8-5-40.4Z',
        'M-6-42H12L10-37.4Q3-36.4-3.8-37.4Z',
      );
      patch(c, 'M2.4-41H4.2L4-36.8H2.6Z', '#6b1f2e');
    },
    stressed: ['wavy', 'scream'],
    face: (c) => {
      for (const [x, y] of [
        [-11, -43.4],
        [-8.6, -42],
        [-11.6, -40.8],
        [-6.6, -43],
        [12, -43],
        [14, -41.8],
        [11.6, -41],
        [2, -44],
        [6.8, -44.2],
      ] as const)
        dot(c, x, y, 0.6, '#c98a5f');
      form(c, 'M11-61.6L15.4-58.6L14-56.8L9.6-59.8Z', '#f4dcae', null, 0.7);
    },
    hair: (c) => {
      hair(
        c,
        'M-17-48Q-20-64-13-67Q1-71 15-67Q21-63 18-48Q16-53 14.6-57Q12-54.6 10.6-58.6Q7.6-54 5-58.6Q2-53.6-1-58.4Q-4-53.4-7.4-57.4Q-10-53-13-55.4Q-15.4-53-17-48Z',
        '#e0a63a',
        'M-11-62Q-12-58-11-55.6M-4-62Q-5-58-4-55.8M3-62Q2-58 2.6-55.8M10-62Q9.4-59 9.6-56.6',
        'M-8-62Q-9-59-8-57M6-62Q5.6-59.6 6.4-58',
      );
    },
    hat: (c) => {
      form(c, 'M-15-64Q-25-66-28-60.6Q-27-57-15-57.6Z', '#1f7a6d', () =>
        stroke(c, 'M-26-61.6Q-22-64-15-62.8', 0.8, GLOW),
      );
      form(c, 'M-18-57.6Q-19-75 1-75.6Q21-75 19.6-57.6Q1-65-18-57.6Z', '#2fa392', () => {
        patch(c, 'M12-76Q17-67 15-56H26V-76Z', SHADE);
        stroke(c, 'M1-75.6Q-7-69-8-61M1-75.6Q10-69 11-61', 0.9, 'rgba(5,50,45,.5)');
        stroke(c, 'M-14-66Q-12-71-6-73', 2, GLOW);
        stroke(c, 'M-18-60Q1-67.4 19.6-60', 0.7, 'rgba(255,255,255,.45)');
      });
      dot(c, 1, -75.4, 1.6, '#1f7a6d');
      form(
        c,
        'M-4-64Q1.6-71 8-64Q1.6-66-4-64Z',
        '#f6d0ae',
        () => stroke(c, 'M-4-62.6Q2-68 8-62.6', 1.2, '#e0a63a'),
        1.1,
      );
    },
  }),

  /* straw hat, braid, a seedling in the bib pocket */
  gardener: bust({
    tuft: '#2b1c1a',
    skin: '#8f5a3c',
    body: '#e9788f',
    iris: '#5a3a1c',
    lid: 0.12,
    lashes: true,
    brows: 'M-9-55.6Q-5-58.2-.6-56M5-56Q9-58.2 13.4-55.6',
    browColor: '#1f1311',
    browWidth: 1.8,
    behind: (c) => hair(c, 'M-15-56Q-24-50-21-42L-19-34L11-34Q21-42 18-56Z', '#2b1c1a'),
    clothes: (c) => {
      for (const [x, y] of [
        [-24, -16],
        [-16, -26],
        [-25, -7],
        [25, -15],
        [20, -26],
        [28, -7],
        [-17, -9],
        [18, -9],
      ] as const) {
        dot(c, x, y, 1.2, 'rgba(255,255,255,.55)');
        dot(c, x, y, 0.5, '#ffd94a');
      }
      stroke(c, 'M-9-29Q1-21.6 12-29', 1.2);
      form(
        c,
        'M-11-17Q-11-19-9-19H12Q14-19 14-17V-3H-11Z',
        '#4d8a4a',
        () => stroke(c, 'M-9.4-17.2H12.4M-9.4-17V-3M12.4-17V-3', 0.8, 'rgba(255,255,255,.5)'),
        1.3,
      );
      for (const [a, b] of [
        [-8, -14],
        [11, 17],
      ] as const) {
        band(c, `M${a}-17L${b}-32`, 3.6, '#4d8a4a', 2.2);
        dot(c, a, -16.4, 1.6, '#ffd94a');
      }
    },
    front: (c) => {
      /* seedling */
      stroke(c, 'M1.5-9Q1.5-15 2.4-18', 1.8);
      stroke(c, 'M1.5-9Q1.5-15 2.4-18', 0.9, '#a8e07a');
      form(
        c,
        'M2-15.6Q-5-14-5.4-20.6Q1-21 2-15.6Z',
        '#a8e07a',
        () => stroke(c, 'M-4.6-20Q-1-18 2-15.6', 0.7, '#4d8a4a'),
        1,
      );
      form(
        c,
        'M2.2-17Q3-23.6 9-23Q9-17 2.2-17Z',
        '#bfec92',
        () => stroke(c, 'M8.4-22.4Q5-20 2.2-17', 0.7, '#4d8a4a'),
        1,
      );
      form(
        c,
        'M-5-11.4H8.6V-3H-5Z',
        '#3f7a40',
        () => stroke(c, 'M-4-10.2H7.6', 0.7, 'rgba(255,255,255,.5)'),
        1.1,
      );
    },
    mouth: (c) => {
      stroke(c, 'M-3-39Q3-34.6 9-39.4', 1.5);
      stroke(c, 'M0-36.6Q3-35.4 6-36.8', 1.6, lips);
      stroke(c, 'M-4-40Q-4.4-39-3-38.4M10-40.4Q10.4-39.4 9-38.8', 0.9, SHADE);
    },
    stressed: ['frown', 'grin'],
    face: (c) => {
      dot(c, 13, -45, 0.6, '#4a2a1a');
    },
    hair: (c) => {
      hair(
        c,
        'M-17-46Q-20-67 1-67.6Q21-67 18.4-46Q17-54 11-58Q2-60-5-58.6Q-13-56-17-46Z',
        '#2b1c1a',
        '',
        'M-13-55Q-10-60-5-61.4M4-62Q9-61 13-57',
      );
      /* braid over the shoulder */
      const link = (x: number, y: number, r: number) =>
        form(
          c,
          `M${x - r}${y}Q${x} ${y - 5.4} ${x + r} ${y}Q${x + r * 0.7} ${y + 5} ${x}${y + 5.6}Q${x - r * 0.7} ${y + 5} ${x - r}${y}Z`,
          '#2b1c1a',
          () =>
            stroke(
              c,
              `M${x - r + 1.4}${y}Q${x - 1} ${y + 2} ${x} ${y + 5}M${x + r - 1.4} ${y}Q${x + 1} ${y + 2} ${x} ${y + 5}`,
              0.8,
              'rgba(255,255,255,.28)',
            ),
          1.1,
        );
      for (const [x, y, r] of [
        [-20.6, -19, 3.4],
        [-20.8, -25, 4],
        [-20.4, -31, 4.4],
        [-19.4, -37, 4.4],
        [-18, -43, 4],
      ] as const)
        link(x, y, r);
      form(c, 'M-22.6-14Q-20.6-6-18.6-14Z', '#2b1c1a', null, 1);
      stroke(c, 'M-22.8-14.6H-18.6', 2.6, '#dc3a35');
    },
    hat: (c) => {
      const weave = (d: string) => stroke(c, d, 0.7, 'rgba(150,95,10,.5)');
      form(c, 'M-31-57Q-18-67 1-66.6Q21-67 34-57Q20-54.4 1-56.4Q-17-54.4-31-57Z', '#f0cf6a', () => {
        weave('M-29-58Q1-66 32-58M-26-57Q1-62 29-57M-20-56.4Q1-59 24-56.4');
        for (let x = -28; x < 34; x += 4) weave(`M${x * 0.6}-67L${x}-54`);
        patch(c, 'M12-68L20-52H38V-68Z', SOFT);
      });
      form(c, 'M-13-61Q-14-78 1-78.6Q17-78 15.6-61Q1-58-13-61Z', '#f0cf6a', () => {
        for (let y = -75; y < -64; y += 3) weave(`M-15 ${y + 1.6}Q1 ${y - 1.4} 18 ${y + 1.6}`);
        for (let x = -12; x < 17; x += 4) weave(`M${x}-60Q${x}-70 ${x * 0.6}-79`);
        patch(c, 'M9-80Q12-68 11-58H20V-80Z', SHADE);
        patch(c, 'M-15-66.4Q1-62.6 18-66.4V-58H-15Z', '#dc3a35');
        stroke(c, 'M-14-65Q1-61.4 17-65', 0.7, GLOW);
      });
      for (let i = 0; i < 5; i++) {
        const w = i * 1.2566 - 1.57;
        dot(c, 10.4 + Math.cos(w) * 2.7, -63 + Math.sin(w) * 2.7, 1.9, '#fff');
      }
      dot(c, 10.4, -63, 1.6, '#ffb02e');
    },
  }),

  /* up all night, headphones around the neck */
  student: bust({
    tuft: '#33241f',
    skin: '#e0ac80',
    body: '#6f7fc9',
    iris: '#5a7a3a',
    jaw: 'narrow',
    lid: 0.26,
    brows: 'M-9-55.4Q-5-58-.6-56.4M5-57.6Q9-59.6 13.4-56',
    browColor: '#33241f',
    browWidth: 2.1,
    clothes: (c) => {
      stroke(c, 'M-9-29Q1-20.6 12-29', 1.2);
      stroke(c, 'M-10.6-26.6Q1-17.6 13.6-26.6', 0.9, 'rgba(255,255,255,.45)');
      /* print on the T-shirt */
      stroke(c, 'M-8-5Q-6-14 1-14Q8-14 10-5', 1.4, 'rgba(255,255,255,.75)');
      band(c, 'M-26-6Q-2-10 21-31', 4.4, '#8a5a34', 2.2);
      stroke(c, 'M-25-7.4Q-3-11.6 19.6-31.6M-25-4.6Q0-8 22.4-30', 0.5, 'rgba(255,230,190,.7)');
      form(
        c,
        'M11-18H22.6V-6.4H11Z',
        '#fff',
        () => {
          patch(c, 'M11-18H23V-14.6H11Z', '#ff8a3c');
          stroke(c, 'M13-11.8h7.4M13-9.2h5', 0.9, '#8c8494');
        },
        1.1,
      );
    },
    front: (c) => {
      band(c, 'M-16-33Q-14-21 2-20.6Q17-21 19-33', 3, '#4b4562', 2.2);
      stroke(c, 'M-14-29Q-11-22.6-1-21.6', 0.8, 'rgba(255,255,255,.45)');
    },
    mouth: (c) => {
      stroke(c, 'M-1.4-38Q4-35.4 9.4-39.8', 1.5);
      stroke(c, 'M9-41Q10.6-40.2 10-38.8', 0.9, SHADE);
    },
    stressed: ['wavy', 'grin'],
    face: (c) => {
      for (const x of [-4, 8.5])
        stroke(c, `M${x - 3.4}-42.4Q${x}-40.8 ${x + 3.4}-42.4`, 0.9, 'rgba(110,50,90,.4)');
      stroke(c, 'M1.6-34.6L4.6-34.8M3-36V-34.4', 0.8, 'rgba(51,36,31,.7)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-46Q-25-55-18-61Q-22-69-13-70Q-10-79-1-74Q7-80 13-72.6Q22-73 20-63Q26-56 18.6-46Q17-52 14.6-56.4Q12.6-52 9-57Q6-53.6 3-59Q0-52-5-58Q-8-51.4-12-56Q-15.6-52-17-46Z',
        '#33241f',
        'M-12-69Q-15-63-13-57M-1-73Q-7-66-5-59M4-72Q1-66 3-60M12-71Q9-65 10-58M18-62Q15-60 15-57M-17-61Q-15-58-15.6-54',
        'M-15-65Q-12-69-9-70M1-72Q4-74 8-73M15-68Q17-67 17.6-64',
      ),
    last: (c) => {
      for (const x of [-21, 15])
        form(
          c,
          `M${x}-39Q${x}-41 ${x + 2}-41H${x + 7}Q${x + 9}-41 ${x + 9}-39V-30Q${x + 9}-28 ${x + 7}-28H${x + 2}Q${x}-28 ${x}-30Z`,
          '#ff8a3c',
          () => {
            patch(c, `M${x + 5}-42H${x + 10}V-27H${x + 5}Z`, SHADE);
            dot(c, x + 4.5, -34.5, 2.6, '#d9682a');
            stroke(c, `M${x + 2}-38.6V-33`, 1, GLOW);
          },
        );
    },
  }),

  /* brilliant smile, always on the phone */
  salesrep: bust({
    tuft: '#8c8494',
    skin: '#e8b48c',
    body: '#3f5f8f',
    jaw: 'narrow',
    iris: '#3f8fa0',
    lid: 0.16,
    brows: 'M-9.4-56.4Q-5-59-.6-56.2M5-58Q9-60.6 13.8-57',
    browColor: '#665f70',
    browWidth: 2.2,
    clothes: (c) => {
      const lapels = suit(c, '#4e72a8', 'rgba(255,255,255,.4)');
      tie(c, '#ff8a3c', 'rgba(255,255,255,.55)');
      lapels();
      form(c, 'M-23-17H-11V-11.6H-23Z', '#fff', () => stroke(c, 'M-21-14.4h8', 1.1, '#3fa796'), 1);
      dot(c, 15, -22.4, 1.4, '#ffd94a');
    },
    front: (c) => collar(c),
    mouth: (c) => {
      form(
        c,
        'M-5-40.6Q3-38.4 11-41Q9.6-34.6 3-34.6Q-3.2-34.8-5-40.6Z',
        '#fff',
        () => {
          stroke(c, 'M-1.6-41V-35M1.6-41V-35M4.6-41V-35M7.6-41V-35', 0.5, '#c3bdc9');
          patch(c, 'M-6-36.4Q3-34 12-36.4V-33H-6Z', SOFT);
        },
        1.3,
      );
      /* glint on a tooth */
      patch(
        c,
        'M8.6-42.4Q9-39.6 11.8-39.2Q9-38.8 8.6-36Q8.2-38.8 5.4-39.2Q8.2-39.6 8.6-42.4Z',
        '#fff',
      );
    },
    stressed: ['teeth', 'grin'],
    face: (c) => {
      stroke(c, 'M-6.4-42.4Q-7.4-40-6-38M12.4-42.6Q13.4-40.4 12-38.4', 0.9, 'rgba(120,50,40,.5)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-46Q-24-65-9-71.6Q5-78 16-69Q22-62 18.4-46Q17-52 16-57Q10-62.6 3-62.4Q-9-62-13-55Q-14-50-17-46Z',
        '#8c8494',
        'M-12-59Q-6-70 9-72M-8-61Q-1-68.6 12-69M-1-62.6Q5-66 14-65M-17-58Q-18-53-16.6-49',
        'M-15-64Q-11-70-4-72M-9-63Q-4-68 3-70',
      ),
    last: (c) => {
      band(c, 'M-18-43Q-15.6-36.4-6-37', 1.2, '#4b4562', 1.6);
      dot(c, -5.4, -37.2, 1.9, '#4b4562', true, 1.4);
      form(
        c,
        'M-22-54Q-22-56-20-56H-17Q-15-56-15-54V-43Q-15-41-17-41H-20Q-22-41-22-43Z',
        '#3fa796',
        () => {
          patch(c, 'M-18-57H-14V-40H-18Z', SHADE);
          dot(c, -18.5, -52, 1.1, '#8ff0a8');
        },
      );
    },
  }),

  /* friendly smile, eyes wide open, the next deadline is today */
  projectlead: bust({
    tuft: '#e9bd55',
    skin: '#f2c6a6',
    body: '#2f8f86',
    jaw: 'narrow',
    iris: '#4f8a4a',
    lid: 0.08,
    lashes: true,
    brows: 'M-9.2-56Q-5-59.6-.8-57M5.2-58.4Q9-61 13.6-57.6',
    browColor: '#a87a2a',
    browWidth: 1.7,
    behind: (c) =>
      hair(
        c,
        'M-17-58Q-25-44-22-32Q-15-27-8-31L11-31Q18-27 24-33Q27-46 19-58Z',
        '#e9bd55',
        'M-19-52Q-22-42-19-32M21-52Q24-42 21-32',
        'M-20.6-46Q-22-40-20.6-35',
      ),
    clothes: (c) => {
      const lapels = suit(c, '#3fa79c', 'rgba(255,255,255,.4)');
      lapels();
      for (const [x, y, a, color, dark] of [
        [15, -17, 0.12, '#6fd0ff', '#3d8ac4'],
        [-19, -14, -0.14, '#b9e64c', '#7da82a'],
      ] as const) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        form(
          c,
          'M-4.6-4.6H4.6V2L2 4.6H-4.6Z',
          color,
          () => {
            box(c, -5, -5, 10, 2, 0, dark, false);
            stroke(c, 'M-3-.8H3M-3 1.6H.6', 0.8, 'rgba(42,22,74,.6)');
          },
          1.1,
        );
        patch(c, 'M4.6 2H2V4.6Z', '#fff');
        c.restore();
      }
    },
    front: (c) => {
      stroke(c, 'M-6.6-31Q1.5-20.6 9.6-31', 0.9, '#d9a92a');
      dot(c, 1.5, -25.4, 2.4, INK);
      dot(c, 1.5, -25.4, 1.5, '#ffd94a');
    },
    mouth: (c) => {
      smile(
        c,
        'M-2.4-39.4Q3.4-37.6 9.4-39.8Q8.4-34.6 3.4-34.8Q-1.4-35-2.4-39.4Z',
        'M-3-41H10V-37.6Q3-36.4-3-37.6Z',
      );
    },
    stressed: ['teeth', 'scream'],
    face: (c) => {
      for (const [x, y] of [
        [-9, -43],
        [-7, -41.6],
        [-10.6, -41.4],
        [11, -43],
        [12.8, -41.6],
        [10, -41.2],
      ] as const)
        dot(c, x, y, 0.5, 'rgba(170,80,40,.55)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-45Q-22-72 1-72Q23-72 19-45Q18.6-55 12-59.6Q0-59-6-66Q-9-55-17-45Z',
        '#e9bd55',
        'M-5-70Q-13-66-15-54M-3-70Q6-64 15-60M2-71Q13-69 17-57',
        'M-14-60Q-12-67-7-69M6-69.6Q13-68 15.6-62',
      ),
    /* a note on the forehead, so that it is not forgotten */
    last: (c) => {
      c.save();
      c.translate(-9.4, -64);
      c.rotate(-0.2);
      form(
        c,
        'M-5-5H5V2.4L2.4 5H-5Z',
        '#ff7ab8',
        () => {
          box(c, -5, -5, 10, 2.2, 0, '#c94a88', false);
          stroke(c, 'M0-1.4V1.6', 1.3, INK);
          dot(c, 0, 3.4, 0.8, INK);
        },
        1.2,
      );
      c.restore();
    },
  }),

  /* confident look, safety helmet, hi-vis vest and a screwdriver within reach */
  technician: bust({
    tuft: '#2a2030',
    skin: '#b5764c',
    body: '#5c6b8a',
    jaw: 'narrow',
    iris: '#6b4226',
    lid: 0.2,
    lashes: true,
    brows: 'M-9.2-55.2Q-5-58-.6-55.6M5.2-56.6Q9-59 13.6-55.4',
    browColor: '#2a2030',
    browWidth: 2,
    behind: (c) =>
      hair(
        c,
        'M-10-58Q-23-56-23-45Q-29-40-25-33Q-30-27-25-20Q-28-13-22-7Q-15-10-17-18Q-13-24-17-31Q-12-37-14-46Z',
        '#2a2030',
        'M-25-33Q-20-34-17-31M-25-20Q-20-21-17-18M-23-45Q-18-46-14-43',
        'M-20-50Q-22-46-20-42M-23-36Q-24-33-22-30M-24-24Q-25-21-23-18',
      ),
    clothes: (c) => {
      patch(c, 'M-7-34L-21-30L-19-4H22L24-30L10-34L1.5-20Z', '#d3e64a');
      stroke(c, 'M-7-34L1.5-20L10-34M1.5-20V-4M-21-30L-19-4M24-30L22-4', 1.3);
      patch(c, 'M-19.8-14.6H.8V-9.6H-19.4ZM2.2-14.6H22.8L22.4-9.6H2.2Z', '#f4f6fa');
      stroke(c, 'M-19.8-14.6H.8M-19.4-9.6H.8M2.2-14.6H22.8M2.2-9.6H22.4', 0.8, SHADE);
      patch(c, 'M-18-29L-13-31L-11.6-14.6H-16.6ZM21-29L16-31L14.6-14.6H19.6Z', '#f4f6fa');
      /* screwdriver in the breast pocket */
      box(c, 9.6, -26, 3, 8, 1.2, '#dc3a35', false);
      form(c, 'M6.4-20H16V-15H6.4Z', '#b9cc34', null, 1);
    },
    front: (c) => {
      form(
        c,
        'M-8-33.4Q1.5-24 11-33.4L12.4-29.4Q1.5-19.6-9.6-29.4Z',
        '#47546f',
        () => stroke(c, 'M-8-31Q1.5-21.8 11.4-31', 0.8, GLOW),
        1.3,
      );
    },
    mouth: (c) => {
      stroke(c, 'M-2-39Q4-35.8 9.4-40', 1.5);
      stroke(c, 'M9-41.2q1.4.4 1.6 1.8', 1);
      stroke(c, 'M2-36.4h4', 0.8, SHADE);
    },
    stressed: ['frown', 'teeth'],
    face: (c) => {
      /* smudge of oil on the cheek */
      stroke(c, 'M-11.4-43.4l4.4-1.4M-10.6-41.6l3.2-1', 1.4, 'rgba(42,22,40,.5)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-46Q-20-64-8-64L11-64Q21-63 18-47Q17-53 13-57Q1-61-10-56.6Q-15-53-17-46Z',
        '#2a2030',
        'M-15-52Q-13-58-8-60M16-52Q15-57 11-60',
        'M-16-54Q-15-58-12-60',
      ),
    hat: (c) => {
      form(c, 'M-18-58Q-19-79 1-79Q21-79 20-58Q1-62-18-58Z', '#f4f6fa', () => {
        patch(c, 'M10-80Q18-70 15-57H24V-80Z', SHADE);
        stroke(c, 'M-10-60Q-11-71-7-77M12-60Q13-71 9-77', 1, SHADE);
        stroke(c, 'M-14.6-65Q-14-73-9-75.6', 2, '#fff');
      });
      form(c, 'M-3-80.6H5Q6.4-80.6 6.4-79V-60H-4.4V-79Q-4.4-80.6-3-80.6Z', '#dfe5f0', null, 1.3);
      form(
        c,
        'M-20-60Q1-65 22-60Q27-58.4 26-55.4Q2-60.6-20-55.6Q-22-58-20-60Z',
        '#ffd94a',
        () => stroke(c, 'M-18-59.4Q1-63.4 21-59.4', 1, 'rgba(255,255,255,.7)'),
        1.4,
      );
    },
  }),

  /* stubble and circles under the eyes from the night shift, large headphones, laptop light on the hoodie */
  developer: bust({
    tuft: '#6b4226',
    skin: '#e8b48c',
    body: '#3d4a6b',
    iris: '#4a7fb0',
    lid: 0.36,
    brows: 'M-9.4-55.4Q-5-57.4-.4-55.8M5-56Q9-57.6 13.8-54.8',
    browColor: '#4d2f1b',
    browWidth: 2.4,
    behind: (c) =>
      form(c, 'M-15-38Q-25-36-26-26L29-26Q28-36 18-38Z', '#2f3a55', () =>
        stroke(c, 'M-20-32Q1-22 24-32', 1, SHADE),
      ),
    clothes: (c) => {
      stroke(c, 'M-17-7Q1.5-3 20-7', 1, SHADE);
      stroke(c, 'M-2.6-19l-6 4.6l6 4.6M6-19l6 4.6l-6 4.6M3.4-20l-3.6 11', 1.9, '#ffd94a');
      stroke(c, 'M-16-24l4 5M19-24l-4 5', 0.9, SHADE);
    },
    front: (c) => {
      form(
        c,
        'M-8-33.6Q1.5-22 11-33.6Q19-32 20-28Q12-19 1.5-18.4Q-10-19-17-28Q-16-32-8-33.6Z',
        '#4a587d',
        () => {
          stroke(c, 'M-14-28Q-8-21.6 1.5-21Q12-21.6 17-28', 0.9, GLOW);
          patch(c, 'M10-34Q17-28 12-18H24V-36Z', SHADE);
        },
        1.3,
      );
      band(c, 'M-4.6-22.4Q-5.6-17-4.8-12.6', 1.2, '#fff', 1.4);
      band(c, 'M7.4-22.4Q8.8-18 7.8-14', 1.2, '#fff', 1.4);
    },
    mouth: (c) => {
      stroke(c, 'M-2-38.4Q3-36.4 8.6-39.6', 1.4);
      stroke(c, 'M8.4-40.6q1.2.4 1.4 1.6', 0.9);
    },
    stressed: ['wavy', 'grin'],
    face: (c) => {
      for (let i = 0; i < 40; i++)
        dot(c, -9 + ((i * 7.3) % 22), -40.4 + ((i * 2.7) % 5.2), 0.36, 'rgba(77,47,27,.6)');
      for (const x of [-4, 8.5])
        stroke(c, `M${x - 3.8}-42.4Q${x}-40.4 ${x + 3.8}-42.4`, 0.9, 'rgba(110,50,90,.6)');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-47Q-21-60-16-65L-20-71L-11-69L-9-77L-2-71L4-78L7-71L16-74L15-66Q21-59 18.6-47Q17-54 13.6-57L9-54L5-59L-1-54.6L-5-59L-10-55L-13-57.6Q-16-53-17-47Z',
        '#6b4226',
        'M-10-68Q-13-63-13-58M-3-70Q-6-65-5-60M6-70Q4-65 5-60M13-67Q15-62 14-57',
        'M-14-65Q-11-67-9-71M-1-70L3-74M9-70L13-71.4',
      ),
    top: (c) => {
      band(c, 'M-18.6-52Q-19-74.6 1-74.6Q21-74.6 20.6-52', 4, '#ffd94a', 2.6);
      stroke(c, 'M-17.4-60Q-14-73 1-73.4', 1, 'rgba(255,255,255,.8)');
      for (const [x, s] of [
        [-19.4, -1],
        [21, 1],
      ] as const) {
        box(c, x - (s < 0 ? 4 : 3), -56, 7, 15, 3, '#4b4562');
        box(c, x + (s < 0 ? -6 : 1.6), -54.6, 4.4, 12, 2, '#ffd94a');
      }
    },
  }),

  /* knowing smile, beret, dungarees with paint on them and a pen behind the ear */
  designer: bust({
    tuft: '#1f2a3f',
    skin: '#8d5a3b',
    body: '#f6f8ff',
    jaw: 'narrow',
    iris: '#4a2d1d',
    lid: 0.18,
    lashes: true,
    brows: 'M-9.2-55.6Q-5-58.6-.6-56.2M5.2-57.6Q9-60.4 13.6-57',
    browColor: '#1f2a3f',
    browWidth: 2,
    behind: (c) =>
      hair(
        c,
        'M-16-60Q-25-46-22.6-35Q-16-30.6-9-34L12-34Q19-30.6 25.6-35Q28-46 19-60Z',
        '#1f2a3f',
        'M-18-52Q-21-43-18-34M21-52Q24-43 21-34',
        'M-20-47Q-21.6-42-20.4-37',
      ),
    clothes: (c) => {
      for (const y of [-29, -24.4, -19.8, -15.2, -10.6])
        stroke(c, `M-32 ${y}Q1.5 ${y + 3.4} 35 ${y}`, 1.7, '#3b3a55');
      form(
        c,
        'M-11-21H14L16-3H-13Z',
        '#ff7a5c',
        () => {
          stroke(c, 'M-10-18.6H13', 0.8, 'rgba(255,255,255,.6)');
          patch(c, 'M10-22H18V-3H11Z', SHADE);
        },
        1.3,
      );
      box(c, -4, -14.6, 11, 9, 1.4, '#ff9378');
      for (const [x, y, r, q] of [
        [-8, -13, 1.9, '#6fd0ff'],
        [-6, -10.4, 0.9, '#6fd0ff'],
        [10.6, -16, 1.5, '#ffd94a'],
        [9, -8, 1.8, '#9b6cf0'],
        [11.4, -6.4, 0.8, '#9b6cf0'],
      ] as const)
        dot(c, x, y, r, q);
      band(c, 'M-9-20.6L-13-31', 3.4, '#ff7a5c');
      band(c, 'M12-20.6L16-31', 3.4, '#ff7a5c');
      for (const x of [-9, 12]) dot(c, x, -19.6, 1.5, '#ffd94a', true);
    },
    mouth: (c) => {
      stroke(c, 'M-2-38.6Q4-34.6 9.6-39.8', 1.5);
      stroke(c, 'M9.2-41q1.4.4 1.6 1.8', 1);
      stroke(c, 'M2-35.8h4', 0.8, SHADE);
    },
    stressed: ['wavy', 'grin'],
    face: (c) => {
      /* dab of paint on the cheek */
      stroke(c, 'M-11.6-43.6l4-1.2M-11-41.4l3.4-1', 1.6, '#6fd0ff');
    },
    hair: (c) =>
      hair(
        c,
        'M-17-44Q-22-68 1-68Q23-68 19.4-44Q19-53 14.6-57.4Q4-60-5-57.6Q-13-56-14-51Q-15.6-48-17-44Z',
        '#1f2a3f',
        'M-6-64Q-13-60-15-51M2-65Q-2-61-3-58M9-65Q9-61 10-58.6',
        'M-13-60Q-10-64-5-65',
      ),
    hat: (c) => {
      stroke(c, 'M5-79l2-5', 4);
      stroke(c, 'M5-79l2-5', 1.8, '#7a4fd0');
      form(c, 'M-21-61Q-27-79-2-80Q26-81 22-61Q1-68-21-61Z', '#9b6cf0', () => {
        patch(c, 'M12-82Q20-74 15-62H28V-82Z', SHADE);
        stroke(c, 'M-17-67Q-17-75-7-77', 2, GLOW);
        stroke(c, 'M-20-62.6Q1-69.6 21-62.6', 0.9, 'rgba(30,8,60,.45)');
      });
    },
    top: (c) => {
      c.save();
      c.translate(18.6, -53);
      c.rotate(0.45);
      box(c, -2, -13, 4, 17, 1.4, '#fff');
      box(c, -2, -13, 4, 4, 1.4, '#ffd94a');
      form(c, 'M-2 4H2L0 9Z', '#4b4562', null, 1.1);
      c.restore();
    },
  }),

  /* friendly wrinkles, dotted headscarf over grey curls, spray bottle in the apron */
  cleaner: bust({
    tuft: '#b9b4c0',
    skin: '#e0a37c',
    body: '#2fa39a',
    jaw: 'round',
    iris: '#4a7a54',
    lid: 0.24,
    brows: 'M-9-55.4Q-5-58-1-56M5.4-56Q9-58 13.2-55',
    browColor: '#8c8494',
    browWidth: 2,
    clothes: (c) => {
      patch(c, 'M-9-34L-13-4H16L12-34L9-34L10-25H-6L-6-34Z', '#f4f6fa');
      stroke(c, 'M-9-34L-13-4M12-34L16-4M-6-34V-25H10L9-34', 1.2);
      form(c, 'M-6-17H9V-3H-6Z', '#dfe5f0', null, 1.1);
      /* spray bottle */
      form(c, 'M-2-20H4V-10H-2Z', '#6fd0ff', () => patch(c, 'M-2-20H-.4V-10H-2Z', GLOW), 1.1);
      form(c, 'M-3.4-24H4.4V-20.6H-3.4Z', '#dc3a35', null, 1.1);
      form(c, 'M-6-13H9V-2H-6Z', '#dfe5f0', null, 1.1);
      stroke(c, 'M-4-11h11', 0.8, SHADE);
    },
    front: (c) => {
      form(
        c,
        'M-8-33.6L-12-29L-3-26L1.5-29.5L6-26L15-29L11-33.6Q1.5-26-8-33.6Z',
        '#227a74',
        null,
        1.3,
      );
    },
    mouth: (c) => {
      smile(
        c,
        'M-3-39.6Q3.2-37.8 9.8-40Q8.8-34.4 3.4-34.4Q-1.8-34.6-3-39.6Z',
        'M-4-41H11V-37.6Q3-36.4-4-37.6Z',
      );
    },
    stressed: ['teeth', 'scream'],
    face: (c) => {
      /* laughter lines */
      stroke(c, 'M-10.4-46.6l-2.4-.8M-10.4-45l-2.4.6M14.6-46.6l2-.8M14.6-45l2 .6', 0.8, SHADE);
      stroke(c, 'M-5.4-41.6Q-4.8-39.6-5.4-37.8M12-41.8Q11.4-39.8 12-38', 0.8, SHADE);
    },
    hair: (c) => {
      for (const d of [
        'M-14-60Q-21-58-19-52Q-22-49-18-45Q-15-44-14.6-48Q-12-53-13-58Z',
        'M17-60Q23-57 20.6-52Q23-48 19-45Q16-44 16-48Q14-53 15.6-58Z',
        'M-13-60Q-11-54-6-56.6Q-3-53 1-56.6Q5-53 9-56.8Q14-54 16-60L10-65H-8Z',
      ])
        hair(c, d, '#b9b4c0');
      stroke(c, 'M-18.4-52Q-16-52-15.4-49.6M19.8-52Q17.4-52 17-49.6', 0.9, SHADE);
      stroke(c, 'M-8-59.6Q-6-57.6-4-59.4M0-59.6Q2-57.6 4-59.4M8-59.6Q10-57.6 12-59.6', 1, '#fff');
    },
    hat: (c) => {
      form(c, 'M-17-62Q-27-66-26-58Q-24-54-18-58Q-26-51-21-48Q-15-49-15-59Z', '#c9322d', null, 1.4);
      form(c, 'M-18.4-57Q-20-75 1-76Q22-75 20.4-57Q1-65.6-18.4-57Z', '#dc3a35', () => {
        for (const [x, y] of [
          [-14, -62],
          [-9.6, -69],
          [-5, -64],
          [-1, -72],
          [2.4, -66],
          [8, -71],
          [10, -64],
          [15.6, -67],
          [17, -60.6],
        ] as const)
          dot(c, x, y, 1.4, '#fff');
        patch(c, 'M12-77Q18-68 16-56H24V-77Z', SHADE);
        stroke(c, 'M-14.6-65Q-13-71-8-73', 1.8, GLOW);
      });
    },
  }),

  /* polite smile that lets nobody pass, headset, neck scarf and name tag */
  receptionist: bust({
    tuft: '#7a2f2a',
    skin: '#f7d3b8',
    body: '#e0705c',
    jaw: 'narrow',
    iris: '#3d7fa8',
    lid: 0.22,
    lashes: true,
    brows: 'M-9.2-55Q-5.4-58.2-1-56.2M5.2-57.4Q9-60 13.4-56.6',
    browColor: '#5c211d',
    browWidth: 1.7,
    behind: (c) =>
      hair(
        c,
        'M-16-60Q-26-46-22-34Q-15-28-8-33H12Q18-28 23-34Q27-46 18-60Z',
        '#7a2f2a',
        'M-20-48Q-21-40-18-34M21-48Q22-40 19-34',
      ),
    clothes: (c) => {
      patch(c, 'M-8-34L1.5-14L11-34Z', '#fff');
      stroke(c, 'M-8-34L1.5-14L11-34M1.5-14V-4', 1.3);
      stroke(c, 'M-9-33L-13-26L-8-24.6L1.5-12M12-33L16-26L11-24.6L1.5-12', 1.1);
      dot(c, 4.4, -9, 1.1, '#ffd94a');
      /* name tag */
      form(c, 'M-18-23H-8V-17H-18Z', '#ffd94a', null, 1.1);
      stroke(c, 'M-16-20.8h6M-16-19h3.6', 0.8, 'rgba(42,22,74,.65)');
    },
    front: (c) => {
      form(
        c,
        'M6-29L15-17.4L8-16.6L3-27Z',
        '#3576a8',
        () => stroke(c, 'M8-26L11-18', 0.9, GLOW),
        1.2,
      );
      form(
        c,
        'M-8.4-35Q1.5-27 11.4-35L12-29.6Q1.5-22.6-9-29.6Z',
        '#3d8ac4',
        () => {
          for (const [x, y] of [
            [-5.6, -30.4],
            [-1.4, -28],
            [3.6, -28],
            [8, -30.6],
          ] as const)
            dot(c, x, y, 0.9, '#fff');
        },
        1.3,
      );
    },
    mouth: (c) => {
      patch(c, 'M-1-39.4Q1.6-41 3.4-40Q5.4-41 8.4-39.6Q4-36-1-39.4Z', lips);
      stroke(c, 'M-2.4-39.8Q3.6-37.6 9.6-40.2', 1.3);
    },
    stressed: ['frown', 'scream'],
    face: (c) => {
      /* beauty spot */
      dot(c, 11, -37.8, 0.6, INK);
    },
    hair: (c) =>
      hair(
        c,
        'M-17-42Q-24-73 1-73Q25-73 19-42Q15.6-47 16-56Q9-55 3-61Q-4-55-14-56Q-13.6-47-17-42Z',
        '#7a2f2a',
        'M2-72Q3-66 3-61M8-71Q14-66 16-57M-6-71Q-13-66-14-57',
        'M-15-60Q-13-67-8-69.6M7-69.4Q13-67.6 16-61',
      ),
    top: (c) => {
      stroke(c, 'M-13-66Q1-78 17-66', 3.6);
      stroke(c, 'M-13-66Q1-78 17-66', 1.4, '#8c86a0');
      stroke(c, 'M19-46Q18-38 9.6-37', 2.4);
      stroke(c, 'M19-46Q18-38 9.6-37', 0.9, '#8c86a0');
      dot(c, 9.4, -37, 1.7, INK);
      form(
        c,
        'M16-54H21.6Q23-54 23-52.4V-45.6Q23-44 21.6-44H16Q14.6-44 14.6-45.6V-52.4Q14.6-54 16-54Z',
        '#4b4562',
        () => patch(c, 'M15-54H17.4V-44H15Z', GLOW),
        1.3,
      );
    },
  }),

  /* calm look over round glasses, head mirror, stethoscope around the neck, thermometer in the pocket */
  doctor: bust({
    tuft: '#aab0bd',
    glasses: true,
    skin: '#c98f68',
    body: '#f4f6fa',
    jaw: 'narrow',
    iris: '#4a6b8a',
    lid: 0.26,
    brows: 'M-9.4-56.4Q-5-59-.8-57M5-57Q9.4-59.4 13.8-56.4',
    browColor: '#8a909e',
    browWidth: 2.2,
    clothes: (c) => {
      patch(c, 'M-8-34L1.5-12L11-34Z', '#6fc7c0');
      stroke(c, 'M-3-33L1.5-24L6-33', 1.1, SHADE);
      patch(c, 'M-9-34L-14-24L-8.6-21L1.5-6L-8-34ZM12-34L17-24L11.6-21L1.5-6L11-34Z', '#fff');
      stroke(c, 'M-9-33L-14-24L-8.6-21.6L1.5-7M12-33L17-24L11.6-21.6L1.5-7M1.5-7V-4', 1.2);
      /* breast pocket with a thermometer */
      box(c, 16.4, -20, 2.2, 7, 1, '#dc3a35', false);
      form(c, 'M12-16H22V-8H12Z', '#e6ebf4', null, 1.1);
      stroke(c, 'M17-14.4v5M14.5-11.9h5', 1.4, '#dc3a35');
    },
    front: (c) => {
      band(c, 'M-8-34Q-12-22-6-17M11.4-34Q14-24 8-20Q3-17 1-12', 1.8, '#4b4562', 2);
      dot(c, -5.6, -15.6, 3.6, INK);
      dot(c, -5.6, -15.6, 2.6, '#c9c4cf');
      dot(c, -6.4, -16.4, 0.9, '#fff');
    },
    mouth: (c) => {
      stroke(c, 'M-2-39.2Q3.4-36.8 8.8-39.8', 1.4);
      stroke(c, 'M1.6-36.2h4', 0.8, SHADE);
    },
    stressed: ['frown', 'grin'],
    face: (c) => {
      stroke(c, 'M-6-42Q-6.4-40-5.4-38.4M12.4-42.4Q13-40.4 12-38.8', 0.8, SHADE);
      stroke(c, 'M-7-60.6Q1-62 9-60.8', 0.7, SHADE);
    },
    hair: (c) =>
      hair(
        c,
        'M-15.6-44Q-22-52-17-62Q-10-72 3-71Q20-71 20-56Q20.6-48 16.4-44Q17-53 13.6-59Q1-64.6-11.6-58Q-15-52-15.6-44Z',
        '#aab0bd',
        'M-14-60Q-6-68 6-67M-10-61Q0-66 12-63M17-60Q19-54 17.6-48M-17-56Q-18-51-16.6-47',
        'M-13-64Q-6-69.6 3-69.4',
      ),
    top: (c) => {
      for (const x of [-4.2, 8.2]) {
        dot(c, x, -48.2, 6.6, 'rgba(255,255,255,.16)');
        stroke(c, `M${x - 6.6}-48.2a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0-13.2 0Z`, 1.3);
        stroke(c, `M${x - 3.6}-51.8l2.4-1.6`, 1, '#fff');
      }
      stroke(c, 'M1.4-48.8Q2-49.8 2.6-48.8M-10.8-49L-16-50M14.8-49L18.6-49.6', 1.3);
      band(c, 'M-17.6-60.4Q1-66.4 19.4-60.4', 2, '#4b4562', 2);
      dot(c, 1.6, -65.6, 6.6, INK);
      dot(c, 1.6, -65.6, 5.5, '#dff3ff');
      patch(c, 'M-2.4-64Q-2-69.6 3-70.2Q0-67.6-.2-63Z', '#fff');
      dot(c, 1.6, -65.6, 1.5, INK);
    },
  }),

  /* wide awake at half past three, big moustache, peaked cap, radio on the shoulder */
  guard: bust({
    tuft: '#6b4a34',
    wide: true,
    skin: '#eebd98',
    body: '#4a5a9a',
    jaw: 'broad',
    iris: '#6b4a34',
    lid: 0.3,
    brows: 'M-10-55Q-5.4-57.6-.6-54.4M5-54.6Q9.4-57.8 14.4-55',
    browColor: '#5a3d2a',
    browWidth: 2.6,
    clothes: (c) => {
      patch(c, 'M-7-34L1.5-22L10-34Z', '#dfe5f0');
      stroke(c, 'M-8-34L-10-26L1.5-20L13-26L11-34M1.5-20V-4', 1.2);
      form(
        c,
        'M-.6-29H3.6L5-13L1.5-8L-2-13Z',
        '#2a2440',
        () => stroke(c, 'M0-27L1-14', 1, GLOW),
        1.1,
      );
      form(c, 'M-1.6-31.6H4.6L3.6-27.4H-.6Z', '#3a3358', null, 1.1);
      stroke(c, 'M-24-24L-15-28M27-24L18-28', 2.2, '#ffd94a');
      /* badge and breast pocket */
      form(
        c,
        'M12-22L17-23.4L22-22V-16.6Q21-12.6 17-11Q13-12.6 12-16.6Z',
        '#ffd94a',
        () => stroke(c, 'M14-21L13.6-17', 1.2, '#fff'),
        1.1,
      );
      star(c, 17, -17.6);
      stroke(c, 'M-20-12H-9V-4', 1);
    },
    front: (c) => {
      /* radio with a spiral cord */
      stroke(c, 'M-17-14q-3 1.4 0 2.8q3 1.4 0 2.8q-3 1.4 0 2.8', 1.4);
      form(
        c,
        'M-22-28H-13V-14H-22Z',
        '#3a3550',
        () => patch(c, 'M-22-28H-19.6V-14H-22Z', GLOW),
        1.3,
      );
      stroke(c, 'M-20-28V-36', 2.4);
      stroke(c, 'M-20-25.4h5M-20-23.4h5M-20-21.4h5', 0.9, '#8c86a0');
      dot(c, -15.6, -17, 1.1, '#8ff0a8');
    },
    mouth: (c) => {
      stroke(c, 'M-1-36.6Q3-35.4 7-36.8', 1.2);
    },
    stressed: ['wavy', 'teeth'],
    face: (c) => {
      form(
        c,
        'M2.6-43.4Q-3-45.6-8-40.6Q-10-38.6-12-39Q-9-34.8-3.4-36.6Q0-37.6 2.6-39.4Q5.4-37.6 9-36.6Q14-34.8 17-39Q15-38.6 13-40.6Q8-45.6 2.6-43.4Z',
        '#6b4a34',
        () => stroke(c, 'M-1-42Q-5-41.6-7.6-38.6M6-42Q10-41.6 12.8-38.6', 0.9, SHADE),
        1.2,
      );
    },
    hair: (c) =>
      hair(
        c,
        'M-15.6-44Q-20-58-14-60H17Q22-58 18-44L14.8-49V-56H-12.6V-49Z',
        '#6b4a34',
        'M-16-54v7M17.6-54v7',
      ),
    hat: (c) => {
      form(c, 'M-18-61Q-28-71-17-76Q1-83 20-76Q31-71 21-61Z', '#4a5a9a', () => {
        patch(c, 'M16-80Q24-70 18-60H32V-80Z', SHADE);
        stroke(c, 'M-18.4-70Q-16-74.6-8-76.6', 1.8, GLOW);
        stroke(c, 'M-20-68Q1-73 24-68', 1, SHADE);
      });
      form(c, 'M-18.6-65Q1.5-69.4 21.6-65L21-57.6Q1.5-61.6-18-57.6Z', '#2a2440', () =>
        stroke(c, 'M-18-60Q1.5-64 21-60', 1, '#ffd94a'),
      );
      form(c, 'M-12-59.4Q2-64 20-59Q26-57 27-52.4Q14-57.4-2-55.6Q-10-56-12-59.4Z', '#1f1a24', () =>
        stroke(c, 'M-4-59.4Q10-61.4 22-56', 1.4, GLOW),
      );
      form(
        c,
        'M-4-76L1.5-78L7-76V-69.6Q5.4-65 1.5-63.4Q-2.4-65-4-69.6Z',
        '#ffd94a',
        () => stroke(c, 'M-2-74.6L-2.2-70', 1.3, '#fff'),
        1.2,
      );
      star(c, 1.5, -71);
    },
  }),

  /* three years into retirement: flat cap, glasses on the tip of the nose, bow tie, knitted cardigan */
  retiree: bust({
    tuft: '#d8d5cf',
    glasses: true,
    skin: '#f3cdb0',
    body: '#8a7a4e',
    iris: '#5b8bb0',
    lid: 0.32,
    brows: 'M-10-56Q-5.6-60-.6-56.6M5-56.8Q9.6-60.2 14.4-56',
    browColor: '#e6e3dd',
    browWidth: 3,
    clothes: (c) => {
      patch(c, 'M-8-34L1.5-9L11-34Z', '#fff');
      stroke(c, 'M1.5-26V-10', 0.8, SHADE);
      /* knitted pattern, then the edge with its buttons */
      for (const x of [-22, -16, 19, 25])
        for (const y of [-25, -20, -15, -10]) stroke(c, `M${x}${y}l2.4 2l2.4-2`, 0.9, SHADE);
      stroke(c, 'M-9-34L1.5-8L12-34', 4.6);
      stroke(c, 'M-9-34L1.5-8L12-34', 2.6, '#6d5f3b');
      dot(c, 1.5, -7.4, 1.3, '#ffe9b0');
      /* pen in the breast pocket */
      form(c, 'M10-17H19V-9H10Z', '#7b6c44', null, 1.1);
      stroke(c, 'M13-22V-15', 2.2);
      stroke(c, 'M13-21.6V-15', 1, '#3d8ac4');
    },
    front: (c) => {
      for (const d of [
        'M1.5-28.6Q-4-34-9-32.6Q-10.4-28-8.6-24Q-3-24 1.5-28.6Z',
        'M1.5-28.6Q7-34 12-32.6Q13.4-28 11.6-24Q6-24 1.5-28.6Z',
      ])
        form(c, d, '#a8323a', () => stroke(c, 'M-7-30l5 1.4M10-30l-5 1.4', 0.9, SHADE), 1.3);
      form(c, 'M-.8-31H3.8V-26.2H-.8Z', '#c4454d', null, 1.1);
    },
    mouth: (c) => {
      stroke(c, 'M-3-38.6Q3.4-35 9.8-39.2', 1.4);
      stroke(c, 'M1.6-35.6h4', 0.8, SHADE);
    },
    stressed: ['frown', 'grin'],
    face: (c) => {
      stroke(c, 'M-10.6-46l-2.6-.8M-10.6-44.4l-2.4.8M14.8-46l2.2-.8M14.8-44.4l2 .8', 0.8, SHADE);
      stroke(c, 'M-6-42.4Q-7-39.6-5.6-37.4M12.4-42.6Q13.6-39.8 12.4-37.6', 0.9, SHADE);
      stroke(c, 'M-7-59.4Q1-61 9-59.6', 0.7, SHADE);
    },
    hair: (c) => {
      for (const d of [
        'M-14-60Q-20-60-20-53Q-23-49-19-44.6Q-15.6-43-14.6-47Q-12.6-53-13-58Z',
        'M16-60Q22-60 21.6-53Q24.6-49 20.6-44.6Q17.2-43 16.2-47Q14.4-53 15-58Z',
      ])
        hair(c, d, '#f4f2ee');
      stroke(c, 'M-18-54Q-16.6-50-17-46.4M19.4-54Q18-50 18.4-46.4', 0.9, SHADE);
    },
    hat: (c) => {
      form(c, 'M-18.4-58Q-23-73-6-76Q15-79 22-63L21.6-58Q1.5-65-18.4-58Z', '#77808c', () => {
        stroke(c, 'M-16-62L-4-78M-7-61L5-78M2-62L13-77M11-62L20-72', 1, 'rgba(255,255,255,.35)');
        stroke(c, 'M-22-69Q2-76 22-68M-20-63Q2-70 24-62', 1, 'rgba(42,22,74,.25)');
        patch(c, 'M14-80Q22-70 18-58H30V-80Z', SHADE);
      });
      form(c, 'M0-61.4Q18-67 26.4-55.4Q14-56.6 2-56.4Q-1.6-58.6 0-61.4Z', '#5a626e', () =>
        stroke(c, 'M4-60.4Q15-62.4 22-57.4', 1.2, GLOW),
      );
    },
    top: (c) => {
      for (const x of [-4, 8.4]) {
        dot(c, x, -45, 5.6, 'rgba(255,255,255,.2)', false, 4);
        stroke(c, `M${x - 5.6}-45a5.6 4 0 1 0 11.2 0a5.6 4 0 1 0-11.2 0Z`, 1.3);
        stroke(c, `M${x - 3}-47l2-1`, 0.9, '#fff');
      }
      stroke(c, 'M1.4-45.4Q2.2-46.4 3-45.4M-9.6-45.6L-16-49.6M14-45.6L18.6-49.4', 1.2);
    },
  }),
};

/* Finer lines for bought outfits and how far up they reach. back and over replace the simple drawings behind and in front. New ones work without an entry. */
const OUTFIT_DETAILS: Partial<Record<OutfitId | '', OutfitDetails>> = {
  headband: {
    height: -78,
    detail: (c) => {
      stroke(c, 'M-17-60.6H15', 0.8, GLOW);
      stroke(c, 'M-17-56.2H15M20-54L24-40M17-56L21-43', 0.8, 'rgba(70,0,10,.45)');
    },
  },
  partyhat: {
    height: -101,
    detail: (c) => {
      stroke(c, 'M-9-67L1-89', 1.6, GLOW);
      patch(c, 'M4-65.4L2.4-91L12-66Z', SHADE);
      for (const [x, y, q] of [
        [-4, -67.6, '#ff9dae'],
        [4, -76, '#8ff0a8'],
        [0, -84.6, '#ff9dae'],
        [7, -68.6, '#8ff0a8'],
      ] as const)
        dot(c, x, y, 1.1, q);
      stroke(
        c,
        'M-2-96l-3-1.6M0-98l-1.4-3M4-98l1.4-3M6-96l3-1.6M7-93l3 .6M-3-93l-3 .6',
        1.2,
        '#ff9dae',
      );
      stroke(c, 'M-12.4-64Q-17-48-12-38', 0.7, 'rgba(255,255,255,.75)');
    },
  },
  shades: {
    detail: (c) => {
      for (const x of [-11, 2]) {
        patch(c, `M${x + 1.4}-46L${x + 5}-52H${x + 8}L${x + 3.4}-44.4Z`, 'rgba(143,199,234,.55)');
        patch(
          c,
          `M${x + 6.6}-44.4L${x + 10}-52H${x + 11.2}L${x + 8}-44.4Z`,
          'rgba(143,199,234,.35)',
        );
      }
      stroke(c, 'M-15-51.8H14', 0.7, GLOW);
    },
  },
  santahat: {
    height: -91,
    detail: (c) => {
      patch(c, 'M12-83Q23-79 25.6-67L20-66Q17-73 14-67Q15-75 12-83Z', SHADE);
      stroke(c, 'M-12-70Q-10-80 0-84', 2, GLOW);
      stroke(c, 'M13-79Q10-74 13-68M7-82Q5-76 7-69', 0.9, 'rgba(70,0,10,.4)');
      for (let x = -15; x < 17; x += 3.4) stroke(c, `M${x}-61.4q1.6-2.4 0-4`, 0.8, '#c3cbe0');
      stroke(c, 'M22-62q2 1.6 4-.4M22.4-65.6q1.4-1.6 3-1.2', 0.8, '#c3cbe0');
    },
  },
  propeller: {
    height: -92,
    detail: (c) => {
      patch(c, 'M9-74.6Q15-70 14.6-60H16.4Q16.6-71 9-74.6Z', SHADE);
      stroke(c, 'M-14-66Q-12-73-6-75', 1.8, GLOW);
      stroke(c, 'M5.4-59.6H24', 0.8, 'rgba(255,255,255,.8)');
      dot(c, 0, -85, 1.6, '#c9c4cf', false);
      stroke(c, 'M-9-85.8h5M4-85.8h5', 0.8, 'rgba(255,255,255,.8)');
    },
  },
  /* The small one would hide behind the shoulders */
  cape: {
    back: (c) =>
      form(c, 'M-9-38Q-24-40-29-33Q-35-22-34-4H37Q38-22 32-33Q27-40 12-38Z', '#dc3a35', () => {
        stroke(c, 'M-26-32Q-31-20-31-4M29-32Q34-20 34-4', 1, 'rgba(70,0,10,.45)');
        patch(c, 'M24-40Q34-28 33-4H40V-40Z', SHADE);
      }),
    over: null,
    front: (c) => {
      form(
        c,
        'M-9-34Q-20-33-27-25L-24-19Q-12-26 1.5-23.6Q15-26 26.6-19L29.6-25Q23-33 12-34Q8-27 1.5-27Q-5-27-9-34Z',
        '#dc3a35',
        () => {
          stroke(c, 'M-11-31Q-18-29-23-23M14-31Q21-29 26-23', 0.9, 'rgba(70,0,10,.45)');
          stroke(c, 'M-10-32.4Q-19-31-25-25', 1, GLOW);
        },
      );
      form(
        c,
        'M-2-25.6Q-2-29 1.5-29Q5-29 5-25.6Q5-22 1.5-22Q-2-22-2-25.6Z',
        '#ffd94a',
        () => {
          patch(c, 'M2-30H6V-21H2Z', SHADE);
          dot(c, 0, -27, 0.8, '#fff');
        },
        1.2,
      );
    },
  },
  wizardhat: {
    height: -106,
    detail: (c) => {
      patch(c, 'M8-94Q8-84 12-68H15Q11-78 9.4-86Q9-93 14-97Z', SHADE);
      stroke(c, 'M-11-70Q-6-83 0-91', 1.8, GLOW);
      stroke(c, 'M-22-61.6Q0-57.6 22-61.6', 0.8, 'rgba(255,255,255,.35)');
      box(c, -3.4, -69.4, 6.8, 6, 1, '#d9a92a');
      box(c, -1.4, -67.6, 2.8, 2.4, 0.4, '#5b3f9b', false);
      for (const [x, y, r] of [
        [-3, -76, 3.4],
        [6, -73, 2.4],
        [3, -88, 2.8],
      ] as const)
        patch(
          c,
          `M${x}${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x}${y - r}Z`,
          '#fff6c8',
        );
    },
  },
  crown: {
    height: -94,
    detail: (c) => {
      patch(c, 'M9-74L18-83L15.4-64H8Z', 'rgba(140,80,0,.28)');
      stroke(c, 'M-13.4-67L-15.6-80', 1.2, 'rgba(255,255,255,.8)');
      for (const x of [-9, 0, 9]) dot(c, x - 0.8, x ? -70.9 : -72.9, 0.8, '#fff');
      for (const [x, y] of [
        [-18, -84.4],
        [0, -90.4],
        [18, -84.4],
      ] as const) {
        dot(c, x, y, 2, '#fff3b8', true);
        dot(c, x - 0.6, y - 0.6, 0.6, '#fff');
      }
      for (let x = -11; x < 13; x += 3.6) dot(c, x, -64.4, 0.7, '#fff3b8');
    },
  },
  /* The small ones would hide behind the shoulders here too */
  mothwings: {
    height: -88,
    back: (c) => {
      for (const s of [-1, 1]) {
        const x = (n: number) => 1.5 + s * n;
        form(
          c,
          `M${x(8)}-36Q${x(20)}-66 ${x(38)}-72Q${x(43)}-62 ${x(39)}-55Q${x(41)}-42 ${x(35)}-34L${x(28)}-18L${x(8)}-20Z`,
          '#dcc391',
          () => {
            stroke(
              c,
              `M${x(12)}-36Q${x(24)}-58 ${x(37)}-66M${x(16)}-34Q${x(28)}-44 ${x(39)}-48`,
              1,
              'rgba(110,66,26,.5)',
            );
            stroke(c, `M${x(14)}-44Q${x(24)}-64 ${x(37)}-70`, 1.2, GLOW);
          },
        );
        dot(c, x(30), -54, 5.6, '#8a5a30', true);
        dot(c, x(30), -54, 3.4, '#ffb52e');
        dot(c, x(30), -54, 1.6, INK);
        dot(c, x(29), -55, 0.7, '#fff');
      }
    },
  },
  hardhat: {
    height: -93,
    detail: (c) => {
      patch(c, 'M10-83Q18-76 17-65H12Q14-76 10-83Z', SHADE);
      stroke(c, 'M-14-68Q-14-79-7-82.6M-1.6-86V-68', 1.6, GLOW);
      stroke(c, 'M-18-63.6H23', 0.8, 'rgba(255,255,255,.7)');
      stroke(c, 'M10-74h4M10-72h3', 0.8, 'rgba(40,20,60,.6)');
    },
  },
  cablescarf: {
    detail: (c) => {
      for (const y of [-33, -28]) stroke(c, `M-8${y}q2 1.4 4 1.8`, 0.8, 'rgba(255,255,255,.7)');
      stroke(c, 'M-14-11h5', 0.8, GLOW);
    },
  },
  golfcap: {
    height: -89,
    detail: (c) => {
      patch(c, 'M12-79Q21-74 21-62H15Q18-72 12-79Z', SHADE);
      stroke(c, 'M8-62.6Q18-65 25-60', 0.9, GLOW);
      dot(c, -1.4, -82.4, 1.2, 'rgba(40,60,90,.25)');
      dot(c, 1.2, -80.6, 1, 'rgba(40,60,90,.25)');
    },
  },
  peakedcap: {
    height: -87,
    detail: (c) => {
      patch(c, 'M12-79Q22-76 17-67H12Q17-73 12-79Z', SHADE);
      stroke(c, 'M-18-70Q-18-76-9-78', 1.4, GLOW);
      stroke(c, 'M-10-60Q3-58.6 16-60.2', 0.8, 'rgba(255,255,255,.55)');
      stroke(c, 'M0-75.4v3.8M-1.9-73.5h3.8', 0.9, '#a8741a');
    },
  },
  flames: {
    height: -98,
    detail: (c) => {
      stroke(
        c,
        'M-17-66Q-19-71-16-75M-9-78Q-9-86-5-90M12-80Q13-84 11-87',
        1.2,
        'rgba(255,240,170,.8)',
      );
      stroke(c, 'M-7-66Q-8-69-7-70M2-67Q0-73 2-77M10-66Q12-69 11-72', 1.1, 'rgba(255,255,255,.75)');
    },
  },
  mortarboard: {
    height: -90,
    detail: (c) => {
      patch(c, 'M6-67Q14-66 16-61Q17-69 14-72Z', SHADE);
      stroke(c, 'M-22-76L1-84.4L20-77.4', 1, GLOW);
      stroke(c, 'M19.6-58v4M21-58v4M22.4-58v4', 0.6, '#a8741a');
    },
  },
};

/* Draws the portrait of a character so that it fills a square of the given size. The bust ends at the lower
   edge. Tall hats make the figure a little smaller, so that nothing is cut off. */
export function paintPortrait(
  c: Ctx,
  k: CharacterId,
  outfit: OutfitId | '',
  size: number,
  mood: Mood = 0,
) {
  const bottom = -9,
    own = OUTFITS[outfit],
    { height = own?.hat ? -108 : -82, over = own?.top, ...finer } = OUTFIT_DETAILS[outfit] || {},
    s = size / (bottom - Math.min(height, -82));
  c.save();
  c.translate(size / 2 - 1.5 * s, size - bottom * s);
  c.scale(s, s);
  pen(c);
  PORTRAITS[k](c, own && { ...own, ...finer, top: over }, mood);
  c.restore();
}
