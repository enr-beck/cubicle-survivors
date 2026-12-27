/* Materials that strengthen the starting weapons, see planning/phase-008-materials.md. Names are in src/lang/.
   Which floor has which one is in PLACES in days.js. The value is the colour of its find spots.
   Only final bosses with enough stress drop the stamp, on every floor. */
export const MATERIALS = {
  clips: '#6fd0ff',
  cable: '#ffb27a',
  steel: '#e3edf3',
  tape: '#e6b277',
  wax: '#ff8d80',
  goldleaf: '#ffe27a',
  oil: '#b7a6e8',
  goldstamp: '#ffd94a',
};
/* Find spots: at t seconds of the day one appears with n pieces. Later ones bring more, so that quitting early
   is not the fastest way. */
export const FINDS = [
  { t: 90, n: 1 },
  { t: 270, n: 2 },
  { t: 450, n: 3 },
];
/* r: radius of a find spot, hold: seconds you have to spend in it altogether, last: seconds until it disappears,
   end: second of the day at which it is gone at the latest, near and far: distance from the player */
export const FIND = { r: 75, hold: 2.5, last: 45, end: 480, near: 400, far: 700 };
/* What the first boss of 12:00, 15:00 and 17:00 brings, by the boss of the office they stand in for */
export const BOSS_FINDS = { printer: 1, meeting: 1, manager: 2 };
/* Golden stamps from the final boss: one from this stress level on */
export const STAMP_STRESS = 3;
