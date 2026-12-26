/* What the leaderboard accepts. Everything from outside goes through here. */
import { CLOSING, dailyPoints } from '../src/game/points.js';

/* An error the player may see as an answer */
export class Refusal extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}
const refuse = (code, status = 400) => {
  throw new Refusal(status, code);
};

/* Letters of all languages. After NFKC, accents are part of their letter, so stacked marks don't get through. */
const NAME = /^[\p{L}\p{N}._\- ]{2,16}$/u;
export function checkName(value) {
  if (typeof value !== 'string' || value.length > 100) refuse('name');
  const name = value.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (!NAME.test(name) || !/\p{L}/u.test(name)) refuse('name');
  return name;
}

/* Random key from the browser of the player */
export const checkKey = (value) =>
  typeof value === 'string' && /^[\w-]{32,64}$/.test(value) ? value : refuse('key', 401);

/* The conditions as the game names them: character/floor/workday */
export const checkConditions = (value) =>
  typeof value === 'string' && /^[a-z]{1,20}\/[a-z]{1,20}\/[0-2]$/.test(value)
    ? value
    : refuse('conditions');

export function checkDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) refuse('date');
  const time = Date.parse(value + 'T00:00:00Z');
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) refuse('date');
  return value;
}

/* The shift belongs to the local date of the player, somewhere on earth it must be that day right now */
const HOUR = 60 * 60 * 1000;
export function checkToday(value, now) {
  const date = checkDate(value),
    day = (offset) => new Date(now + offset * HOUR).toISOString().slice(0, 10);
  if (date < day(-12) || date > day(14)) refuse('date');
  return date;
}

/* Highest bonus possible after a time: a boss at 12:00, 15:00 and 17:00, in overtime one every two minutes */
export const maxBonus = (time) =>
  (time >= 180 ? 40 : 0) +
  (time >= 360 ? 80 : 0) +
  (time >= 480 ? 120 : 0) +
  Math.max(0, Math.floor((time - 480) / 120)) * 120;

/* Ever more enemies come during the day, those after 17:00 don't count. The bot gets to about 1,000 after 4 minutes
   and 6,000 after 8. This is more than twice as much, so that no good player is rejected. */
export const maxKills = (time) => {
  const t = Math.min(time, CLOSING);
  return 100 + t * 2 + t ** 2 / 12;
};

/* The start is only registered once the request arrives, so the server may have seen a bit less time */
const LATE = 15;

const isCount = (n) => Number.isSafeInteger(n) && n >= 0;

/* Result of a run with the points calculated here. elapsed: seconds since the start on the server */
export function checkResult({ time, kills, bonus, won }, elapsed) {
  if (typeof time !== 'number' || !Number.isFinite(time) || time < 0) refuse('result');
  if (!isCount(kills) || !isCount(bonus) || typeof won !== 'boolean') refuse('result');
  if (time > elapsed + LATE) refuse('result');
  if (kills > maxKills(time) || bonus > maxBonus(time)) refuse('result');
  /* The day is only won after 17:00 and with the last boss */
  if (won && (time < 480 || bonus < 120)) refuse('result');
  return { time, kills, bonus, won, points: dailyPoints({ time, kills, bonus, won }) };
}
