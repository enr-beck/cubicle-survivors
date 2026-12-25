/* Zeichenfläche, ihre Größe und die Kamera. */
import { $, min, sqrt, clamp } from './util.js';

export const cv = $('cv');
export const g = cv.getContext('2d');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export let W = 0,
  H = 0,
  Z = 1,
  D = 1;

function resize() {
  D = min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * D;
  cv.height = H * D;
  Z = clamp(sqrt((W * H) / 680000), 0.62, 1.5);
}
addEventListener('resize', resize);
resize();
export const cam = { x: 0, y: 0 };
export const vis = () => [W / 2 / Z, H / 2 / Z];
