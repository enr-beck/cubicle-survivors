/* Points of the daily shift. The leaderboard (server/) calculates with the same function, so it has no imports. */

/* 17:00 in seconds of play. Enemies dealt with later bring no points, otherwise it would pay to let the last boss live. */
export const CLOSING = 480;

/* time: seconds played, kills: enemies dealt with until 17:00, bonus: from bosses, won: did the player survive the day? */
export const dailyPoints = ({ time, kills, bonus, won }) =>
  Math.floor(Math.min(time, CLOSING)) * 10 +
  kills +
  bonus * 10 +
  (won ? 2000 + Math.max(0, Math.floor((720 - time) * 10)) : 0);
