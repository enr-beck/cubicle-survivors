/* Zeichenfläche, ihre Größe und die Kamera. */
import { $, min, sqrt, clamp } from './util.js';
import { settings } from './settings.js';

export const cv = $('cv');
export const g = cv.getContext('2d');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Bildschirmwackeln: eigene Wahl, sonst nach dem Wunsch des Geräts */
export const shaking = () => settings.shake ?? !calm;
export let W = 0,
  H = 0,
  Z = 1,
  D = 1;

export function resize() {
  D = (min(devicePixelRatio || 1, 2) * settings.resolution) / 100;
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
