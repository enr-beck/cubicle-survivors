import type { MinMax, PlaceId } from '../src/types.ts';

/* Share of runs the smart bot should win on each floor in percent, from and to: office clerk, all weapons, with the special ability.
   options are passed on to tests/simulation.ts. Decided by Enrico, see "Difficulty" and "Stress levels"
   in planning/decisions.md: stress 5 with all upgrades like a normal day without purchases, stress 8 half of that. Stress 10 half of
   stress 8 is an assumption by Claude. As the easiest floor, the open-plan office may stay easier at stress 8 and 10 (2027-01-01). */
export const TARGETS: {
  stress: number;
  about: string;
  options: string;
  places: Record<PlaceId, MinMax>;
}[] = [
  {
    stress: 0,
    about: 'Normal day, without shop purchases',
    options: '',
    places: {
      office: [50, 50],
      server: [40, 40],
      canteen: [30, 30],
      mailroom: [25, 25],
      archive: [24, 24],
      executive: [20, 25],
      carpark: [18, 18],
    },
  },
  {
    stress: 5,
    about: 'Stress 5, end of quarter, all upgrades',
    options: '--stress 5 --day 2 --upgrades all',
    places: {
      office: [50, 50],
      server: [40, 40],
      canteen: [30, 30],
      mailroom: [25, 25],
      archive: [24, 24],
      executive: [20, 25],
      carpark: [18, 18],
    },
  },
  {
    stress: 8,
    about: 'Stress 8, end of quarter, all upgrades, starting weapon at tier III',
    options: '--stress 8 --day 2 --upgrades all --tier 3',
    places: {
      office: [33, 33],
      server: [20, 20],
      canteen: [15, 15],
      mailroom: [12, 13],
      archive: [12, 12],
      executive: [10, 13],
      carpark: [9, 9],
    },
  },
  {
    stress: 10,
    about: 'Stress 10, end of quarter, all upgrades, starting weapon at tier III',
    options: '--stress 10 --day 2 --upgrades all --tier 3',
    places: {
      office: [20, 20],
      server: [10, 10],
      canteen: [7, 8],
      mailroom: [6, 7],
      archive: [6, 6],
      executive: [5, 7],
      carpark: [4, 5],
    },
  },
];
