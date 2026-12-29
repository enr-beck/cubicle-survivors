/* Statistics in the HR office. */

/* This many runs stay stored, after that the oldest ones are dropped */
export const ROUND_LIMIT = 500;
/* Quitting earlier than this does not count as a run (seconds, one minute is one hour in the game) */
export const MIN_TIME = 60;
/* Groups by levels bought in the office shop, each starting at this number */
export const UPGRADE_GROUPS = [0, 1, 31, 61];
