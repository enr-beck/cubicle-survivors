/* Outfits, floor coverings, companions, chairs, gilding and titles from the HR office. They only change the looks.
   p: price, by: comes with this achievement instead and cannot be bought.
   Names are in src/lang/, drawing happens in src/graphics/outfits.ts, src/graphics/floors.ts and src/graphics/art.ts. */
import type { AchievementId, Look } from '../types.ts';

const looks = {
  outfit: {
    headband: { p: 100 },
    partyhat: { p: 150 },
    shades: { p: 250 },
    santahat: { p: 250 },
    propeller: { p: 350 },
    cape: { p: 500 },
    wizardhat: { p: 600 },
    crown: { p: 1500 },
    mothwings: { by: 'moth' },
    hardhat: { by: 'forklift' },
    cablescarf: { by: 'tangle' },
    golfcap: { by: 'golfcart' },
    peakedcap: { by: 'attendant' },
    flames: { by: 'burnout' },
    mortarboard: { by: 'resume' },
  },
  /* c: the two base colours. They are about as light as the floors that come with the game,
     so that cables, puddles and warning circles are just as easy to see. */
  floor: {
    parquet: { p: 250, c: ['#7f7263', '#786b5d'] },
    chess: { p: 300, c: ['#4d6f8e', '#5c7f9d'] },
    lawn: { p: 450, c: ['#4a7d49', '#437442'] },
    playrug: { p: 700, c: ['#447c66', '#666d7f'] },
    stars: { p: 900, c: ['#5f5792', '#665e9a'] },
    confetti: { by: 'quarter', c: ['#5a6f8a', '#627893'] },
    tiles: { by: 'canteen', c: ['#8a7758', '#58796c'] },
    asphalt: { by: 'carpark', c: ['#5f626c', '#656872'] },
    redcarpet: { by: 'marathon', c: ['#8a4a5c', '#746d7a'] },
  },
  /* k: drawing while walking, still: while waiting */
  companion: {
    cat: { by: 'allstaff', k: 'officecat', still: 'sittingcat' },
    pottedplant: { by: 'greenthumb', k: 'walkingplant', still: 'walkingplant' },
    ghost: { by: 'everyone', k: 'officeghost', still: 'officeghost' },
  },
  /* What the player sits on during the dodge roll, k: drawing. All of them are orange and upright, so that nobody takes
     them for the blue chairs of the weapon. */
  chair: {
    officestool: { by: 'noroll', k: 'rollstool' },
    executivechair: { by: 'overtime', k: 'rollexecutive' },
    shoppingcart: { by: 'ambitious', k: 'rollcart' },
    flamechair: { by: 'tinkerer', k: 'rollflames' },
  },
  /* Only shows on the starting weapon at the highest tier, see isGolden in src/game/looks.ts.
     shots: also what the weapon shoots or leaves behind */
  gilding: {
    goldweapon: { by: 'masterpiece' },
    goldshots: { by: 'armoury', shots: true },
  },
  /* on the staff badge below the name */
  title: {
    healthy: { by: 'fit' },
    fireproof: { by: 'smokebreak' },
    teamplayer: { by: 'team' },
    onfumes: { by: 'closecall' },
    selfmade: { by: 'ownsteam' },
    frugal: { by: 'minimalist' },
    unshaken: { by: 'resilient' },
    fixture: { by: 'dailyregular' },
    versatile: { by: 'allrounder' },
  },
} satisfies Record<string, Record<string, Look>>;
export const LOOKS: { [K in keyof typeof looks]: Record<keyof (typeof looks)[K], Look> } = looks;

/* Mementos of bosses for the shelf on the start screen, with the achievement they come with. There is nothing
   to choose, whoever has the achievement sees them. The order here is the order on the shelf, floor by floor.
   Drawings are in src/graphics/mementos.ts. */
const mementos = {
  paperball: 'paperjam',
  coffeepot: 'coffeemaker',
  topmarks: 'appraisal',
  plug: 'cabinet',
  can: 'vending',
  capsule: 'tube',
  handwheel: 'rollshelf',
  padlock: 'privacy',
  shreds: 'shredder',
  flipchart: 'consultancy',
  coinstack: 'paystation',
  towhook: 'wrecker',
} satisfies Record<string, AchievementId>;
export const MEMENTOS: Record<keyof typeof mementos, AchievementId> = mementos;

/* tint: gives a drawing a coat of gold instead of a plain colour, see src/graphics/sprites.ts, color: for lines and areas */
export const GOLD = { tint: 'gilded', color: '#ffc629' };
