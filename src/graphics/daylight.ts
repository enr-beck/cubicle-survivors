/* Light of the day: how the clock colours the picture and where the sun falls through the windows.
   It only depends on the time of the run and the floor, and never on the camera. */
import { abs, clamp, floor, max } from '../util.ts';
import type { PlaceId } from '../types.ts';
import type { Ctx } from './types.ts';

/* Tint of the picture in the morning, at noon, at sunset and at dusk. The picture is multiplied by it. */
const TINTS: Record<PlaceId, number[][]> = {
  office: [
    [216, 222, 246],
    [247, 246, 243],
    [255, 208, 190],
    [166, 134, 178],
  ],
  canteen: [
    [222, 222, 242],
    [248, 246, 240],
    [255, 212, 178],
    [178, 138, 168],
  ],
  mailroom: [
    [214, 222, 244],
    [246, 246, 242],
    [250, 212, 190],
    [158, 142, 188],
  ],
  executive: [
    [222, 220, 244],
    [248, 246, 242],
    [255, 210, 182],
    [172, 138, 182],
  ],
  /* Floors without windows: no sun, the ceiling lights start cool and are turned down in the evening */
  server: [
    [222, 232, 255],
    [255, 255, 255],
    [214, 218, 250],
    [150, 146, 200],
  ],
  archive: [
    [236, 240, 255],
    [255, 255, 255],
    [240, 226, 220],
    [196, 180, 208],
  ],
  carpark: [
    [226, 234, 250],
    [255, 255, 255],
    [232, 226, 236],
    [176, 168, 204],
  ],
};
/* Times in the seconds of a run, one is a minute on the clock: 9:00, 12:30, 15:15, 18:00 */
const TIMES = [0, 210, 375, 540];
export const WINDOWLESS: PlaceId[] = ['server', 'archive', 'carpark'];

/* The sun: time, strength, slant and length of its patches on the floor, colour.
   It comes from the left in the morning, is short at noon and comes from the right in the evening. */
type RGB = [number, number, number];
const SUN: [number, number, number, number, RGB][] = [
  [0, 0.75, 0.95, 560, [255, 166, 104]],
  [90, 0.9, 0.6, 430, [255, 196, 136]],
  [210, 0.6, 0, 250, [255, 244, 214]],
  [300, 0.8, -0.4, 380, [255, 190, 124]],
  [390, 1, -0.75, 520, [255, 132, 58]],
  [480, 0.65, -0.95, 600, [255, 112, 64]],
  [540, 0, -1.05, 640, [255, 96, 80]],
];

/* The sun at one moment */
interface Sun {
  strength: number;
  slant: number;
  length: number;
  color: number[];
}

const mix = (a: number, b: number, q: number) => a + (b - a) * q;
const mixAll = (a: number[], b: number[], q: number) => a.map((v, i) => mix(v, b[i]!, q));
/* Index of the section that t is in, and how far into it, from 0 to 1 */
function section(times: number[], t: number): [number, number] {
  const at = clamp(t, times[0]!, times.at(-1)!),
    i = max(0, times.findIndex((v) => v >= at) - 1);
  return [i, (at - times[i]!) / (times[i + 1]! - times[i]!)];
}

/* tint: colour to multiply with, evening: from 0 at 13:00 to 1 at 18:00,
   dim: how much lamps and screens stand out, sun: null without windows or after sunset */
export function daylight(place: PlaceId, t: number) {
  const [i, q] = section(TIMES, t),
    evening = clamp((t - 240) / 300, 0, 1),
    dim = max(evening, 0.4 * clamp(1 - t / 180, 0, 1)),
    tint = mixAll(TINTS[place][i]!, TINTS[place][i + 1]!, q);
  let sun: Sun | null = null;
  if (!WINDOWLESS.includes(place) && t < 540) {
    const [k, p] = section(
        SUN.map(([at]) => at),
        t,
      ),
      [, ...from] = SUN[k]!,
      [, ...to] = SUN[k + 1]!;
    sun = {
      strength: mix(from[0], to[0], p),
      slant: mix(from[1], to[1], p),
      length: mix(from[2], to[2], p),
      color: mixAll(from[3], to[3], p).map(floor),
    };
  }
  return { tint: tint.map(floor), evening, dim, sun };
}

/* One window has four panes. The windows are fixed in the room, only their light moves on. */
const WINDOW = { x: 640, y: 700, panes: 4, pane: 40, gap: 62 };

/* Draws the light of the windows into the section of the map x that starts at left and top */
export function drawSun(
  x: Ctx,
  left: number,
  top: number,
  w: number,
  h: number,
  { slant, length, color }: Sun,
  strength: number,
) {
  const reach = abs(slant) * length + WINDOW.panes * WINDOW.gap,
    light = x.createLinearGradient(0, 0, 0, length);
  for (const [at, a] of [
    [0, 0],
    [0.12, 1],
    [0.55, 0.75],
    [1, 0],
  ] as const)
    light.addColorStop(at, `rgba(${color},${a * strength})`);
  x.fillStyle = light;
  for (let j = floor((top - length) / WINDOW.y); j <= (top + h) / WINDOW.y; j++)
    for (let i = floor((left - reach) / WINDOW.x) - 1; i <= (left + w + reach) / WINDOW.x; i++) {
      x.save();
      /* every second row is shifted, otherwise the light looks like a grid */
      x.translate((i + (j & 1) / 2) * WINDOW.x, j * WINDOW.y);
      x.beginPath();
      for (let k = 0; k < WINDOW.panes; k++) {
        const u = k * WINDOW.gap;
        x.moveTo(u, 0);
        x.lineTo(u + WINDOW.pane, 0);
        x.lineTo(u + WINDOW.pane + slant * length, length);
        x.lineTo(u + slant * length, length);
      }
      x.fill();
      x.restore();
    }
}

/* Colour that lies over the whole picture when there is no light map: cool in the morning, dusk in the evening */
export function simpleTint(t: number) {
  const evening = clamp((t - 240) / 300, 0, 1),
    morning = clamp(1 - t / 180, 0, 1);
  if (evening) return `rgba(52,18,74,${evening * 0.3})`;
  return morning ? `rgba(40,62,130,${morning * 0.12})` : null;
}
