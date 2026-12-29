/* Small helpers: maths, randomness and formatting. */

/* The element with this ID. All of them are in index.html, T says what kind it is. */
export const $ = <T extends HTMLElement = HTMLElement>(i: string) =>
  document.getElementById(i) as T;
export const TAU = Math.PI * 2;
export const {
  min,
  max,
  abs,
  sin,
  cos,
  asin,
  atan2,
  hypot,
  floor,
  ceil,
  round,
  random,
  PI,
  sqrt,
  exp,
} = Math;
export const clamp = (v: number, a: number, b: number) => max(a, min(b, v));
export const rnd = (a: number, b: number) => a + random() * (b - a);
export const pick = <T>(a: readonly T[]) => a[floor(random() * a.length)] as T;

/* Daily shift: randomness from the date, so that everyone has the same conditions */
export function seededRandom(t: string) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/* Minutes and seconds, for the marathon */
export const duration = (t: number) => floor(t / 60) + ':' + String(floor(t % 60)).padStart(2, '0');
export const clock = (t: number) => {
  const m = 540 + floor(t),
    h = floor(m / 60) % 24;
  return String(h).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
