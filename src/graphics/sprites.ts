/* Pre-drawn images of the figures and icons for the interface. */
import { ceil, clamp, cos, max, min, sin } from '../util.ts';
import { g, calm, D, Z } from '../canvas.ts';
import { pen, dot, findEyes } from './primitives.ts';
import { framePose, posed } from './motion.ts';
import { ART } from './art.ts';
import { GOLD } from '../data/looks.ts';
import { OUTFITS } from './outfits.ts';
import { paintBoss } from './boss-portraits.ts';
import { BADGES, BADGE_SIZE, SIGNS } from './badges.ts';
import { MEMENTO_SIZE, PAINT_MEMENTO } from './mementos.ts';
import { moodOf, paintPortrait } from './portraits.ts';
import { SCENE_SIZE, SCENE_STEPS, paintAir, paintScene } from './stress-scene.ts';
import type { AchievementId, Bit, CharacterId, EventId, FoeId, MementoId } from '../types.ts';
import type { Ctx, OutfitId } from './types.ts';

/* A finished picture and where it belongs, with its shadow and other versions, each only drawn when needed */
interface Sprite extends Record<'x' | 'y' | 'w' | 'h', number> {
  a: HTMLCanvasElement;
  eyes: ReturnType<typeof findEyes>;
  shadow?: HTMLCanvasElement;
  white?: HTMLCanvasElement;
  gold?: HTMLCanvasElement;
  marked?: HTMLCanvasElement;
  gray?: HTMLCanvasElement;
  tint?: string;
  tinted?: HTMLCanvasElement;
}

/* Sprites are drawn once per figure, frame and outfit, the first time they are needed */
let sprites: Record<string, Sprite> = {},
  scale = 0;

export const clearSprites = () => {
  sprites = {};
};

/* Pixels per unit: as sharp as this screen shows. A phone needs less than half the memory of 3,
   only the near camera on a sharp screen needs more. */
const sharpness = () => clamp(ceil(D * Z * 2) / 2, 2, 4);

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = ceil(w);
  c.height = ceil(h);
  return [c, c.getContext('2d')!];
}

/* Light over the whole figure: a little brighter at the top left, darker towards the floor */
function overall(c: Ctx, w: number, h: number) {
  const lean = min(w * 0.3, (h * h) / w / 4),
    fade = c.createLinearGradient(-lean, -h, lean, 0);
  fade.addColorStop(0, 'rgba(255,246,224,.12)');
  fade.addColorStop(0.45, 'rgba(255,246,224,0)');
  fade.addColorStop(0.45, 'rgba(36,18,72,0)');
  fade.addColorStop(1, 'rgba(36,18,72,.26)');
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = fade;
  c.fillRect(-w, -h * 2, w * 2, h * 3);
  c.restore();
}

/* frame: see frameAt in motion.ts */
function sprite(k: string, frame = 0, outfit: OutfitId | '' = ''): Sprite {
  if (scale !== sharpness()) {
    scale = sharpness();
    clearSprites();
  }
  const id = k + '/' + frame + '/' + outfit;
  if (sprites[id]) return sprites[id];
  const [w, h, fn] = ART[k]!,
    /* Hats extend beyond the figure */
    P = outfit ? 34 : 6,
    [a, c] = canvas((w + P * 2) * scale, (h + P * 2) * scale);
  c.scale(scale, scale);
  c.translate(w / 2 + P, h + P);
  pen(c);
  const eyes = findEyes(() => posed(framePose(frame, !calm), (f) => fn(c, f, OUTFITS[outfit])));
  if (fn.lit) overall(c, w, h);
  return (sprites[id] = {
    a,
    eyes,
    x: -w / 2 - P,
    y: -h - P,
    /* the canvas has whole pixels, so its size can differ a little */
    w: a.width / scale,
    h: a.height / scale,
  });
}

/* The shadow a figure casts: its silhouette in the colour of a shadow, blurred and fading towards the head.
   Coarse, because it is blurred anyway, and the same for every step. */
const BLUR = 5;
function castShadow(k: string, outfit: OutfitId | '') {
  const s = sprite(k, 0, outfit);
  if (s.shadow) return s.shadow;
  const [shape, d] = canvas(s.w, s.h),
    [a, c] = canvas(s.w + BLUR * 2, s.h + BLUR * 2);
  d.drawImage(s.a, 0, 0, s.w, s.h);
  d.globalCompositeOperation = 'source-in';
  const fade = d.createLinearGradient(0, 0, 0, s.h);
  fade.addColorStop(0, 'rgba(12,20,40,.3)');
  fade.addColorStop(1, 'rgba(12,20,40,1)');
  d.fillStyle = fade;
  d.fillRect(0, 0, shape.width, shape.height);
  /* average of copies all around, Safari has no blur filter for the canvas */
  for (let i = 0; i < 16; i++) {
    const r = BLUR * (i % 2 ? 0.95 : 0.5);
    c.globalAlpha = 1 / 9;
    c.drawImage(shape, BLUR + r * cos(i * 0.785), BLUR + r * sin(i * 0.785));
  }
  return (s.shadow = a);
}

/* On the floor from the feet at x, y to the bottom right, because the light comes from the top left */
export function putShadow(
  k: string,
  x: number,
  y: number,
  sx = 1,
  sy = 1,
  outfit: OutfitId | '' = '',
) {
  const a = castShadow(k, outfit),
    s = sprite(k, 0, outfit);
  g.save();
  g.translate(x, y);
  g.transform(1, 0, -0.5, -0.3, 0, 0);
  g.scale(sx, sy);
  g.globalAlpha = 0.42;
  g.drawImage(a, s.x - BLUR, s.y - BLUR);
  g.restore();
}

/* Shape in one colour: white for the moment of a hit, gold for the rim of elite enemies, the paint of the graphics pen for marked ones. A coarse one is enough. */
const LOOK_COLORS = { white: '#fff', gold: '#ffc629', marked: '#9b6cf0' };
function silhouette(s: Sprite, look: keyof typeof LOOK_COLORS = 'white') {
  if (s[look]) return s[look];
  const [b, d] = canvas(s.w, s.h);
  d.drawImage(s.a, 0, 0, b.width, b.height);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = LOOK_COLORS[look];
  d.fillRect(0, 0, b.width, b.height);
  return (s[look] = b);
}

/* Black and white version for the copies made by the copier, only drawn when needed */
function grayscale(s: Sprite) {
  if (s.gray) return s.gray;
  const [c, x] = canvas(s.a.width, s.a.height);
  x.drawImage(s.a, 0, 0);
  x.globalCompositeOperation = 'saturation';
  x.fillStyle = '#808080';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(s.a, 0, 0);
  return (s.gray = c);
}

/* look: 'white' when hit, 'gold' for a rim, 'gray' for copies, or the colour of a variant from the workshop */
export function put(
  k: string,
  f: number,
  x: number,
  y: number,
  rot = 0,
  sx = 1,
  sy = 1,
  look = '',
  outfit: OutfitId | '' = '',
) {
  const s = sprite(k, f, outfit);
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  g.drawImage(
    look in LOOK_COLORS
      ? silhouette(s, look as 'white')
      : look === 'gray'
        ? grayscale(s)
        : look
          ? tinted(s, look)
          : s.a,
    s.x,
    s.y,
    s.w,
    s.h,
  );
  g.restore();
}

/* A particle that is a piece of a drawing */
export type Piece = Bit & Required<Pick<Bit, 'of' | 'i' | 'j' | 'cells' | 'face'>>;

/* Piece of the drawing of a defeated enemy: one of cells × cells cells that flies away */
export function putPiece({ of, gray, i, j, cells, x, y, r, t, face }: Piece) {
  const s = sprite(of),
    img = gray ? grayscale(s) : s.a,
    w = s.w / cells,
    h = s.h / cells,
    q = 0.55 + min(0.45, t);
  g.save();
  g.translate(x, y);
  g.scale(face, 1);
  /* takes off from its place in the drawing */
  g.translate(s.x + (i + 0.5) * w, s.y + (j + 0.5) * h);
  g.rotate(r);
  g.scale(q, q);
  const u = img.width / cells,
    v = img.height / cells;
  g.drawImage(img, i * u, j * v, u, v, -w / 2, -h / 2, w, h);
  g.restore();
}

/* only the eyes, glowing and in the same place as with put */
export function putEyes(k: string, f: number, x: number, y: number, rot = 0, sx = 1, sy = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(sx, sy);
  for (const q of sprite(k, f).eyes) {
    if (q.shut) continue;
    dot(g, q.x, q.y, max(q.r, 3.6), '#fff');
    dot(g, q.px, q.py, max(q.pr, 1.7), '#dc3a35');
  }
  g.restore();
}

/* In the colour of a variant from the workshop, only drawn when needed */
function tinted(s: Sprite, tint: string) {
  if (s.tint === tint) return s.tinted!;
  const [a, c] = canvas(s.a.width, s.a.height);
  c.drawImage(s.a, 0, 0);
  recolor(c, tint);
  s.tint = tint;
  return (s.tinted = a);
}

/* rotated around the centre, for projectiles and icons */
export function putMid(k: string, x: number, y: number, rot: number, s = 1, tint?: string) {
  const h = ART[k]![1];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  const q = sprite(k);
  g.drawImage(tint ? tinted(q, tint) : q.a, q.x, q.y + h / 2, q.w, q.h);
  g.restore();
}
const icons: Record<string, string> = {};

/* Square image for the interface, drawn once and then remembered */
function picture(id: string, w: number, h: number, paint: (c: Ctx, f: number) => void) {
  if (icons[id]) return icons[id];
  const c = document.createElement('canvas');
  c.width = c.height = 152;
  const x = c.getContext('2d')!,
    s = 138 / max(w, h);
  x.translate(76, 76 + (h * s) / 2);
  x.scale(s, s);
  pen(x);
  paint(x, 0);
  return (icons[id] = c.toDataURL());
}

/* With outfit there is room above the head for a hat, even if it is empty. sparkling: with stars around it */
export function icon(k: string, outfit?: OutfitId | '', tint?: string, sparkling = false) {
  const [w, h, fn] = ART[k]!;
  return picture(
    k + '/' + outfit + '/' + tint + '/' + sparkling,
    w,
    h + (outfit === undefined ? 0 : 28),
    (c: Ctx) => {
      fn(c, 0, OUTFITS[outfit || '']);
      if (tint) recolor(c, tint);
      if (sparkling) sparkles(c);
    },
  );
}

/* Gives a finished picture another colour: strong colours change completely, white parts a little, outlines stay */
function recolor(c: Ctx, tint: string) {
  if (tint === GOLD.tint) return gild(c);
  const { canvas } = c,
    shape = document.createElement('canvas');
  shape.width = canvas.width;
  shape.height = canvas.height;
  shape.getContext('2d')!.drawImage(canvas, 0, 0);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = tint;
  for (const [mode, alpha] of [
    ['color', 1],
    ['multiply', 0.45],
  ] as const) {
    c.globalCompositeOperation = mode;
    c.globalAlpha = alpha;
    c.fillRect(0, 0, canvas.width, canvas.height);
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(shape, 0, 0);
  c.restore();
}

/* Coat of gold over a finished picture: brightness stays, so outlines and details do too, plus a shine across it */
function gild(c: Ctx) {
  const { canvas } = c,
    { width: w, height: h } = canvas,
    shape = document.createElement('canvas');
  shape.width = w;
  shape.height = h;
  shape.getContext('2d')!.drawImage(canvas, 0, 0);
  const metal = c.createLinearGradient(0, 0, w * 0.35, h);
  metal.addColorStop(0, '#fff3a6');
  metal.addColorStop(0.45, '#ffcb2e');
  metal.addColorStop(1, '#e89a12');
  const shine = c.createLinearGradient(0, 0, w, h);
  for (const [at, a] of [
    [0.3, 0],
    [0.38, 0.65],
    [0.46, 0.65],
    [0.48, 0],
    [0.52, 0],
    [0.54, 0.45],
    [0.57, 0.45],
    [0.6, 0],
  ] as const)
    shine.addColorStop(at, `rgba(255,255,255,${a})`);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const [mode, fill] of [
    ['saturation', '#808080'],
    /* strong colours would turn into a dull brown otherwise */
    ['color-dodge', '#8a8a8a'],
    ['multiply', metal],
    ['overlay', shine],
    ['destination-in', null],
  ] as const) {
    c.globalCompositeOperation = mode;
    if (fill) {
      c.fillStyle = fill;
      c.fillRect(0, 0, w, h);
    } else c.drawImage(shape, 0, 0);
  }
  c.restore();
}

/* Stars around the picture of an icon, which has 152 pixels */
function sparkles(c: Ctx) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const [x, y, r] of [
    [24, 30, 19],
    [130, 48, 14],
    [122, 126, 20],
    [28, 118, 12],
  ] as const)
    glint(c, x, y, r);
  c.restore();
}

/* Star with four points, for gold */
export function glint(c: Ctx, x: number, y: number, r: number) {
  for (const [q, color] of [
    [r * 1.35, '#a86a08'],
    [r, '#fff6c4'],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - q);
    c.quadraticCurveTo(x, y, x + q, y);
    c.quadraticCurveTo(x, y, x, y + q);
    c.quadraticCurveTo(x, y, x - q, y);
    c.quadraticCurveTo(x, y, x, y - q);
    c.fill();
  }
}

/* Large picture of a character for the HR office. Only those with the current outfit are kept,
   otherwise trying on every outfit would pile up pictures. */
const portraits: Partial<Record<CharacterId, { look: string; url: string }>> = {};
/* stress: highest level won with the character, it shows in the face */
export function portrait(k: CharacterId, outfit: OutfitId | '' = '', stress = 0) {
  const mood = moodOf(stress),
    look = outfit + '/' + mood;
  if (portraits[k]?.look === look) return portraits[k]!.url;
  const c = document.createElement('canvas');
  c.width = c.height = 400;
  paintPortrait(c.getContext('2d')!, k, outfit, 400, mood);
  return (portraits[k] = { look, url: c.toDataURL() }).url;
}

/* Backgrounds of the large portraits for CSS, one per step: left half, right half and the air behind them */
export function stressScenes() {
  const half = (paint: (c: Ctx) => void, w: number) => {
    const [a, c] = canvas(w, SCENE_SIZE);
    paint(c);
    return `url(${a.toDataURL()})`;
  };
  return Array.from({ length: SCENE_STEPS }, (_, i) =>
    [
      half((c) => paintScene(c, i + 1, SCENE_SIZE), SCENE_SIZE / 2),
      half((c) => {
        c.translate(-SCENE_SIZE / 2, 0);
        paintScene(c, i + 1, SCENE_SIZE);
      }, SCENE_SIZE / 2),
      half((c) => paintAir(c, i + 1, SCENE_SIZE), SCENE_SIZE),
    ].join(','),
  );
}

/* Picture of an achievement with a reward */
const bossPortraits: Partial<Record<FoeId, string>> = {};
export function bossPortrait(k: FoeId) {
  if (bossPortraits[k]) return bossPortraits[k];
  const c = document.createElement('canvas');
  c.width = c.height = 144;
  paintBoss(c.getContext('2d')!, k, 144);
  return (bossPortraits[k] = c.toDataURL());
}

export const badge = (k: AchievementId) =>
  picture('badge/' + k, BADGE_SIZE, BADGE_SIZE, BADGES[k]!);
export const memento = (k: MementoId) =>
  picture('memento/' + k, MEMENTO_SIZE, MEMENTO_SIZE, PAINT_MEMENTO[k]!);
export const eventSign = (k: EventId | 'call') =>
  picture('sign/' + k, BADGE_SIZE, BADGE_SIZE, SIGNS[k as EventId] || BADGES[k as 'cake']!);
