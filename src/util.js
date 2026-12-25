/* Kleine Helfer: Rechnen, Zufall und Schreibweisen. */

export const $ = (i) => document.getElementById(i);
export const TAU = Math.PI * 2;
export const { min, max, abs, sin, cos, atan2, hypot, floor, random, PI, sqrt } = Math;
export const clamp = (v, a, b) => max(a, min(b, v));
export const rnd = (a, b) => a + random() * (b - a);
export const pick = (a) => a[floor(random() * a.length)];

/* Tägliche Schicht: Zufall aus dem Datum, damit alle dieselben Bedingungen haben */
export function seededRandom(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export const euro = (n) => n.toLocaleString('de-DE') + '\u00a0€';
export const clock = (t) => {
  const m = 540 + floor(t),
    h = floor(m / 60) % 24;
  return String(h).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
export const formatNumber = (n) => n.toLocaleString('de-DE');
