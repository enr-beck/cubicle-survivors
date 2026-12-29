/* Types that several drawings share. */
import type { LookId } from '../types.ts';

export type Ctx = CanvasRenderingContext2D;
/* A point as [x, y] */
export type XY = readonly [number, number];

export type OutfitId = LookId<'outfit'>;
/* hat: replaces the character's own headgear, back: behind the figure, top: in front of it */
export interface Outfit {
  hat?: boolean;
  back?: (c: Ctx, f: number) => void;
  top?: (c: Ctx, f: number) => void;
}

/* Draws a figure or an object. f: swing of a step from -1 to 1, lit: with light from the top left, see lit() */
export interface Paint {
  (c: Ctx, f: number, outfit?: Outfit): void;
  lit?: boolean;
}
/* Width, height and drawing */
export type Figure = [number, number, Paint];
