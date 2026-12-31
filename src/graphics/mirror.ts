/* Preview in the HR office: the selected character in the chosen outfit, with companion and seat, all of them as large
   compared to each other as during a run. */
import { S } from '../save.ts';
import { LOOKS } from '../data/looks.ts';
import { rollingChair } from '../game/looks.ts';
import { ART } from './art.ts';
import { OUTFITS } from './outfits.ts';
import { INK, box, dot, pen } from './primitives.ts';
import { COMPANION } from './render.ts';
import type { Ctx } from './types.ts';
import type { LookId } from '../types.ts';

/* Width of the picture in units of the drawings, floor: where the wall ends, ground: where the figure stands */
const VIEW = 196,
  FLOOR = 112,
  GROUND = 134;

function room(c: Ctx, h: number) {
  c.fillStyle = '#cfe3e2';
  c.fillRect(0, 0, VIEW, FLOOR);
  /* the mirror, with light across it */
  box(c, 60, 8, 76, FLOOR - 8, 6, '#b98a5a');
  c.save();
  c.beginPath();
  c.roundRect(65, 13, 66, FLOOR - 13, 3);
  c.clip();
  c.fillStyle = '#e8f4f4';
  c.fillRect(65, 13, 66, FLOOR);
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, w] of [
    [73, 14],
    [93, 6],
  ] as const) {
    c.beginPath();
    c.moveTo(x + 34, 0);
    c.lineTo(x + 34 + w, 0);
    c.lineTo(x - 10 + w, FLOOR);
    c.lineTo(x - 10, FLOOR);
    c.fill();
  }
  c.restore();
  c.fillStyle = '#b7a58c';
  c.fillRect(0, FLOOR, VIEW, h - FLOOR);
  c.fillStyle = INK;
  c.fillRect(0, FLOOR - 1, VIEW, 2);
  /* rug below all three */
  dot(c, VIEW / 2, GROUND - 1, 86, '#c9503f', true, 12);
  dot(c, VIEW / 2, GROUND - 1, 78, '#dd6a55', false, 9);
}

export function paintMirror(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!,
    scale = canvas.width / VIEW,
    { still } = LOOKS.companion[S.looks.companion as LookId<'companion'>] || {},
    place = (k: string, x: number, size: number, look?: LookId<'outfit'> | '') => {
      dot(c, x, GROUND, ART[k]![0] * 0.36 * size, 'rgba(42,22,74,.24)', false, 5 * size);
      c.save();
      c.translate(x, GROUND);
      c.scale(size, size);
      ART[k]![2](c, 0, OUTFITS[look || '']);
      c.restore();
    };
  c.setTransform(scale, 0, 0, scale, 0, 0);
  pen(c);
  room(c, canvas.height / scale);
  if (still) place(still, 34, COMPANION);
  place(rollingChair(), 152, 1);
  place(S.character, VIEW / 2, 1.2, S.looks.outfit);
}
