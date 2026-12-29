/* Types for points.js, which stays JavaScript because the leaderboard (server/) loads it directly with Node. */

export const CLOSING: number;

export function dailyPoints(run: {
  time: number;
  kills: number;
  bonus: number;
  won: boolean;
}): number;
