/* Canvas, its size and the camera. */
import { $, min, sqrt, clamp } from './util.ts';
import { settings } from './settings.ts';

export const cv = $<HTMLCanvasElement>('cv');
export const g = cv.getContext('2d')!;
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Screen shake: explicit choice, otherwise whatever the device prefers */
export const shaking = () => settings.shake ?? !calm;
export let W = 0,
  H = 0,
  Z = 1,
  D = 1;
/* Scale of the standard view. The rules use it, whatever the camera shows. */
let standard = 1;
/* On phones, meaning screens that are narrower than below pixels in one direction, the standard view shows view towards
   the narrow sides, about as much as on a desktop. */
export const PHONE = { below: 500, view: 320 };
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
  if (min(W, H) < PHONE.below) standard = min(standard, min(W, H) / 2 / PHONE.view);
  /* The other cameras only ever enlarge. Whoever saw more than the standard view would see enemies pop up. */
  const near = clamp(min(W, H) / 2 / NEAR.view, standard, standard * NEAR.zoom);
  Z = { far: standard, medium: sqrt(standard * near), near }[settings.camera];
}
addEventListener('resize', resize);
resize();
export const cam = { x: 0, y: 0 };
/* Half the width and height of what is visible, for drawing only */
export const vis = (): [number, number] => [W / 2 / Z, H / 2 / Z];
/* The same for the standard view, for all rules: where foes appear, where chairs bounce, how far thieves run.
   So the camera changes what you see, but never what happens. */
export const field = (): [number, number] => [W / 2 / standard, H / 2 / standard];
