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
/* Scale of the standard view. The rules use it, whatever the camera shows. */
let standard = 1;
/* The near camera enlarges by zoom, but always shows at least view in every direction from the character.
   Some foes stop up to 230 away and attack from there, they must stay visible on phones. */
export const NEAR = { zoom: 1.3, view: 235 };

export function resize() {
  D = (min(devicePixelRatio || 1, 2) * settings.resolution) / 100;
  W = innerWidth;
  H = innerHeight;
  cv.width = W * D;
  cv.height = H * D;
  standard = clamp(sqrt((W * H) / 680000), 0.62, 1.5);
  Z =
    settings.camera === 'near'
      ? clamp(min(W, H) / 2 / NEAR.view, standard, standard * NEAR.zoom)
      : standard;
}
addEventListener('resize', resize);
resize();
export const cam = { x: 0, y: 0 };
/* Half the width and height of what is visible, for drawing only */
export const vis = () => [W / 2 / Z, H / 2 / Z];
/* The same for the standard view, for all rules: where foes appear, where chairs bounce, how far thieves run.
   So the camera changes what you see, but never what happens. */
export const field = () => [W / 2 / standard, H / 2 / standard];
