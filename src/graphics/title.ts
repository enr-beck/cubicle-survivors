/* Who and what stands in the title picture, and the same as a small picture for the start screen. */
import { TAU, min } from '../util.ts';
import { LOOKS } from '../data/looks.ts';
import { S } from '../save.ts';
import { bossIn, foeIn } from '../game/schedule.ts';
import { ART } from './art.ts';
import { floorPattern } from './floors.ts';
import { ground } from './ground.ts';
import { pen } from './primitives.ts';
import type { BossRole, FoeId, PlaceId, Point } from '../types.ts';

/* Furniture in the title picture: image, x, y, size */
type Extra = [string, number, number, number];
const TITLE_FURNITURE: Record<PlaceId, Extra[]> = {
  office: [
    ['desk', -118, -88, 1.15],
    ['plant', 148, -92, 1.3],
  ],
  server: [
    ['rack', -108, -96, 0.7],
    ['rack', 108, -96, 0.7],
  ],
  canteen: [
    ['table', -118, -84, 1.1],
    ['traycart', 158, -88, 1.2],
  ],
  mailroom: [
    ['pigeonholes', -112, -92, 0.95],
    ['parcels', 158, -88, 1.2],
  ],
  archive: [
    ['shelf', -108, -96, 0.95],
    ['cardcabinet', 158, -88, 1.2],
  ],
  carpark: [
    ['parkedcar', -176, -92, 1.15],
    ['pillar', 176, -84, 1.05],
  ],
  /* the two other board members stand next to the chairwoman */
  executive: [
    ['goldplant', -176, -96, 1.1],
    ['column', 190, -84, 1.1],
    ['cfo', -72, -66, 1.05],
    ['chro', 118, -66, 1.05],
  ],
};
/* Figures in the title picture as they stand in the open-plan office */
const TITLE_CAST: Extra[] = [
  ['manager', 28, -52, 1.2],
  ['cal', -140, -18, 1.35],
  ['mail', 152, -6, 1.4],
  ['hero', 4, 84, 2.1],
  ['phone', 138, 104, 1.4],
  ['binder', -128, 122, 1.45],
  ['note', -48, 146, 1.25],
  ['note', 74, 152, 1.35],
];
/* Title picture for a floor. The boss and enemies are the counterparts from PLACES, at most as tall
   as the one they stand in for (role). New counterparts therefore appear by themselves. */
export const titleCast = (place: PlaceId): (Point & { k: string; role: string; q: number })[] => [
  ...[...TITLE_FURNITURE[place], ...TITLE_CAST].map(([role, x, y, q]) => {
    const k =
      role === 'hero' ? S.character : bossIn(foeIn(role as FoeId, place) as BossRole, place);
    return { k, role, x, y, q: role === 'hero' ? q : q * min(1, ART[role]![1] / ART[k]![1]) };
  }),
  ...(S.looks.companion
    ? [{ k: LOOKS.companion[S.looks.companion].still!, role: 'companion', x: -70, y: 78, q: 1.6 }]
    : []),
];

/* The same without the character as a small picture for the start screen. It only changes with the floor covering. */
const scenes: Record<string, string> = {};
export function placeScene(place: PlaceId) {
  const bought = S.looks.floors[place],
    id = place + '/' + (bought || '');
  if (scenes[id]) return scenes[id];
  const c = document.createElement('canvas'),
    w = (c.width = 560),
    h = (c.height = 380),
    x = c.getContext('2d')!;
  x.scale(0.8, 0.8);
  x.fillStyle = bought ? floorPattern(bought) : ground(place);
  x.fillRect(0, 0, w / 0.8, h / 0.8);
  x.setTransform(1, 0, 0, 1, 0, 0);
  const glow = x.createRadialGradient(w / 2, h * 0.35, 20, w / 2, h * 0.4, w * 0.6);
  glow.addColorStop(0, 'rgba(230,255,235,.35)');
  glow.addColorStop(1, 'rgba(20,10,30,.3)');
  x.fillStyle = glow;
  x.fillRect(0, 0, w, h);
  x.translate(w / 2 - 8, h * 0.88);
  x.scale(1.4, 1.4);
  pen(x);
  /* only what stands in the back, otherwise it gets too full */
  for (const { k, x: left, y, q } of titleCast(place).filter((o) => o.y < 0)) {
    const [width, , paint] = ART[k]!;
    x.save();
    x.translate(left, y + 50);
    x.scale(q, q);
    x.fillStyle = 'rgba(12,26,36,.33)';
    x.beginPath();
    x.ellipse(0, 0, width * 0.38, width * 0.14, 0, 0, TAU);
    x.fill();
    paint(x, 0);
    x.restore();
  }
  return (scenes[id] = c.toDataURL());
}
