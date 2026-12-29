/* Portrait of a boss while it makes its entrance. It only follows the light effect 'boss' from update.ts,
   so it stops during a pause and never holds up the clock or the controls. */
import { $, hypot } from '../util.ts';
import { Z, cam } from '../canvas.ts';
import { game } from '../state.ts';
import { someEffects } from '../graphics/level.ts';
import { paintBoss } from '../graphics/boss-portraits.ts';
import type { Foe, Game, Point } from '../types.ts';

const box = $('entrance'),
  picture = box.firstElementChild as HTMLCanvasElement;
/* The effect the portrait belongs to, and whether it had to make way already */
let current: Game['flares'][number] | null = null,
  gone = false;

const show = (on: boolean) => box.classList.toggle('on', on);

/* Is something of radius q behind the portrait? The place in the layout counts, not the one while sliding in. */
function covers({ x, y }: Point, q: number) {
  const u = innerWidth / 2 + (x - cam.x) * Z,
    v = innerHeight / 2 + (y - cam.y) * Z,
    r = q * Z * 1.6 + 12,
    { offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h } = box;
  /* figures stand on their point and rise above it */
  return u > left - r && u < left + w + r && v > top - r * 0.5 && v < top + h + r * 2.5;
}

/* The boss must always be visible, other enemies and shots as soon as they get close to the player */
const NEAR = 220;
const hidesDanger = (boss: Foe) =>
  covers(boss, boss.f.r) ||
  game.foes.some((e) => close(e) && covers(e, e.f.r)) ||
  game.bad.some((o) => close(o) && covers(o, 8));
const close = (o: Point) => hypot(o.x - game.p.x, o.y - game.p.y) < NEAR;

export function showEntrance() {
  const flare = game.flares.findLast((o) => o.k === 'boss'),
    boss = game.boss;
  if (!flare || !boss || game.state !== 'play' || !someEffects()) {
    show(false);
    if (!flare) current = null;
    return;
  }
  if (flare !== current) {
    current = flare;
    gone = false;
    paintBoss(picture.getContext('2d')!, boss.k, picture.width);
    /* On touch screens the button for the dodge roll is on the right, so the portrait stays on the left */
    box.classList.toggle('right', boss.x < cam.x && !matchMedia('(pointer: coarse)').matches);
  }
  /* once out of the way it does not come back */
  gone ||= hidesDanger(boss);
  show(!gone);
}
