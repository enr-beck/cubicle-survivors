/* Background of the large portraits in the HR office: the higher the stress level won with a character, the worse the
   office behind it looks. The same for everyone, over the colour of the card.
   The left and the right half stick to their side of the picture, however wide it is.
   400 × 400, the figure covers the middle up to about y = 60, so everything happens at the sides and on top. */
import { INK, dot, box, pen } from './primitives.ts';
import { form, patch, stroke, SHADE, SOFT } from './portraits.ts';
import { STRESS } from '../data/days.ts';
import type { Ctx } from './types.ts';

export const SCENE_SIZE = 400;
/* A new step every so many levels */
const STEP = 2;
export const sceneStep = (stress: number) => Math.floor(stress / STEP);
export const SCENE_STEPS = sceneStep(STRESS.length);

function note(c: Ctx, x: number, y: number, turn: number, color: string) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  form(c, 'M-19-19H19V9L9 19H-19Z', color, () => patch(c, 'M-19-19H19V-10H-19Z', SOFT), 3.5);
  patch(c, 'M19 9H9V19Z', SHADE);
  stroke(c, 'M-11-3H10M-11 6H3', 3, 'rgba(31,26,36,.6)');
  c.restore();
}

/* Sheets and folders from the bottom edge up to top */
const FOLDERS = ['#fff', '#e0705c', '#fff', '#5a8bd0', '#ffd94a', '#fff', '#8fd9c4'];
function pile(c: Ctx, x: number, wide: number, top: number, seed: number) {
  let i = seed;
  for (let y = SCENE_SIZE; y > top; i++) {
    const h = i % 3 ? 13 : 20,
      shift = Math.sin(i * 2.4) * 7;
    y -= h;
    box(c, x - wide / 2 + shift, y, wide, h, 3, FOLDERS[i % FOLDERS.length]!);
    stroke(c, `M${x - wide / 2 + shift + 8} ${y + h / 2}h${wide * 0.4}`, 2, SHADE);
  }
}

function sheet(c: Ctx, x: number, y: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  form(c, 'M-15-20Q0-15 15-20L17 19Q2 24-13 19Z', '#fff', null, 3);
  stroke(c, 'M-8-9L9-9M-8 0L10 0M-7 9L4 9', 2.4, '#a9a3b0');
  c.restore();
}

/* One minute to twelve, in red */
function clock(c: Ctx, x: number, y: number) {
  dot(c, x, y, 40, '#dc3a35');
  dot(c, x, y, 30, '#fff');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    dot(c, x + Math.sin(a) * 24, y - Math.cos(a) * 24, i % 3 ? 1.5 : 3, INK, false);
  }
  stroke(c, `M${x} ${y}L${x - 5} ${y - 14}`, 5);
  stroke(c, `M${x} ${y}L${x - 2} ${y - 22}`, 3.5, '#dc3a35');
  dot(c, x, y, 3.5, INK, false);
  /* it rings */
  stroke(c, `M${x - 47} ${y - 22}q-7 12-4 25M${x + 47} ${y - 22}q7 12 4 25`, 4);
}

function smoke(c: Ctx) {
  for (const [lift, share, color] of [
    [0, 1, 'rgba(62,52,72,.55)'],
    [-12, 0.62, 'rgba(150,138,160,.3)'],
  ] as const) {
    /* one path, so that the clouds do not add up where they overlap */
    const cloud = new Path2D();
    for (const [x, y, r] of [
      [10, 70, 54],
      [84, 26, 48],
      [160, 6, 46],
      [236, 10, 48],
      [318, 24, 50],
      [392, 74, 52],
      [2, 150, 34],
      [400, 158, 34],
    ] as const) {
      cloud.moveTo(x + r * share, y + lift);
      cloud.arc(x, y + lift, r * share, 0, Math.PI * 2);
    }
    c.fillStyle = color;
    c.fill(cloud);
  }
}

/* A row of flames along the bottom, higher at the sides where the figure leaves room */
function flames(c: Ctx) {
  for (const [grow, color, line] of [
    [1, '#dc3a35', 4],
    [0.72, '#ff8a3c', 0],
    [0.42, '#ffd94a', 0],
  ] as const)
    for (const [x, high, wide] of [
      [74, 190, 74],
      [330, 200, 74],
      [22, 290, 84],
      [380, 270, 84],
    ] as const) {
      const h = high * grow,
        w = (wide * (grow + 0.5)) / 1.5,
        y = SCENE_SIZE + 10;
      form(
        c,
        `M${x - w / 2} ${y}Q${x - w * 0.72} ${y - h * 0.42} ${x - w * 0.2} ${y - h * 0.66}Q${x - w * 0.14} ${y - h * 0.84} ${x + w * 0.06} ${y - h}Q${x + w * 0.04} ${y - h * 0.8} ${x + w * 0.3} ${y - h * 0.62}Q${x + w * 0.72} ${y - h * 0.36} ${x + w / 2} ${y}Z`,
        color,
        null,
        line,
      );
    }
  /* sparks */
  for (const [x, y, r] of [
    [62, 96, 5],
    [30, 66, 3.5],
    [104, 60, 3.5],
    [346, 108, 5],
    [376, 70, 4],
    [300, 48, 3.5],
  ] as const)
    dot(c, x, y, r, '#ffd94a', false);
}

/* What lies behind everything and may be stretched */
export function paintAir(c: Ctx, step: number, size: number) {
  if (step < 4) return;
  c.save();
  c.scale(size / SCENE_SIZE, size / SCENE_SIZE);
  patch(c, 'M0 0H400V400H0Z', step >= 5 ? 'rgba(120,20,30,.5)' : 'rgba(70,40,70,.3)');
  smoke(c);
  c.restore();
}

/* step: see sceneStep, everything from the steps before stays */
export function paintScene(c: Ctx, step: number, size: number) {
  c.save();
  c.scale(size / SCENE_SIZE, size / SCENE_SIZE);
  pen(c);
  if (step >= 3) clock(c, 338, 62);
  note(c, 44, 62, -0.14, '#ffd94a');
  note(c, 82, 118, 0.1, '#ff9dae');
  if (step < 3) note(c, 350, 74, 0.12, '#8fd8ff');
  if (step >= 2) {
    note(c, 34, 140, 0.16, '#a8e07a');
    note(c, 366, step >= 3 ? 140 : 132, -0.12, '#ffd94a');
    pile(c, 26, 80, step >= 3 ? 170 : 250, 0);
    pile(c, 376, 78, step >= 3 ? 190 : 270, 3);
  }
  if (step >= 3) {
    sheet(c, 112, 40, 0.5);
    sheet(c, 268, 34, -0.4);
  }
  if (step >= 5) flames(c);
  c.restore();
}
