/* Points of the daily shift. The leaderboard (server/) calculates with the same function, so it has no imports. */

/* time: seconds played, kills: enemies dealt with, bonus: from bosses, won: did the player survive the day? */
export const dailyPoints = ({ time, kills, bonus, won }) =>
  Math.floor(Math.min(time, 480)) * 10 +
  kills +
  bonus * 10 +
  (won ? 2000 + Math.max(0, Math.floor((720 - time) * 10)) : 0);
