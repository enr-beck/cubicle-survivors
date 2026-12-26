/* Movement of all figures. A drawing gets f, the swing of a step from -1 to 1. Everything else that moves
   (lifted feet, bags, hair, eyelids) reads the current pose from here, so new figures built from person(),
   legs() and eyes() move without extra work. */
import { TAU, sin, cos, max, round } from '../util.js';

/* Drawings per walking cycle of two steps. More look smoother but cost memory. */
export const STEPS = 12;
const STILL = { f: 0, lift: 0, sway: 0, bounce: 0, shut: false };
let now = STILL;

/* phase: angle within the walking cycle, null when standing. loose: whether hair and bags swing. */
export function poseAt(phase, { shut = false, loose = true, size = 1 } = {}) {
  if (phase === null) return { ...STILL, shut };
  const swing = loose ? size : 0;
  return {
    f: sin(phase) * size,
    lift: cos(phase) * size,
    /* hair and bags follow a little late */
    sway: sin(phase - 0.9) * swing,
    bounce: sin(phase * 2 - 0.6) * swing,
    shut,
  };
}

/* Runs a drawing in this pose */
export function posed(pose, paint) {
  now = pose;
  const result = paint(pose.f);
  now = STILL;
  return result;
}

/* Frames are numbers: 0 stands, 1 to STEPS walk, the same again with closed eyes from SHUT on.
   Nobody notices half the steps during a blink, so only every other one is drawn. */
const SHUT = STEPS + 1;
export function frameAt(phase, shut = false) {
  const turn = phase === null ? 0 : round((phase / TAU) * STEPS) % STEPS,
    step = phase === null ? 0 : 1 + ((turn + STEPS) % STEPS);
  return shut ? SHUT + (step && step - ((step + 1) % 2)) : step;
}
export function framePose(frame, loose) {
  const step = frame % SHUT;
  return poseAt(step ? ((step - 1) / STEPS) * TAU : null, { shut: frame >= SHUT, loose });
}

/* Eyes close briefly every few seconds, now and then twice in a row */
export const blinks = (t) => t % 3.7 < 0.13 || (t % 11.1 > 0.28 && t % 11.1 < 0.4);

/* Offset of a foot: side -1 or 1, the one moving forward is lifted */
export const stride = (side, f, reach, lift) => [side * f * reach, -max(0, side * now.lift) * lift];
export const sway = () => now.sway;
export const bounce = () => now.bounce;
export const eyesShut = () => now.shut;
