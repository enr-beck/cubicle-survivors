/* Weapons and gear. Names and descriptions are in src/lang/.
   requires: achievement needed to unlock it.
   s: values per level, the sixth is the promotion. fields: what each position means. The details of what changes
   when levelling up are made from this, so everything that depends on the level belongs here.
   cd: pause in seconds, reach: radius or range, size: radius of the projectile, spin: rotation per second,
   targets: enemies per bite. The projector has no duration because it never goes out.
   pause: seconds between two uses that are the same at every level, for the laser from going out to coming on.
   pauseShare: the same as a share of the duration.
   perSecond: the damage applies per second instead of per hit. */
import type { Gear, Status, Variant, Weapon, WeaponId } from '../types.ts';

const weapons = {
  stapler: {
    i: 'stapler',
    mate: 'caffeine',
    fields: ['count', 'dmg', 'cd', 'pierce'],
    s: [
      [1, 10, 0.68, 0],
      [2, 10, 0.66, 0],
      [2, 14, 0.6, 1],
      [3, 15, 0.54, 1],
      [4, 17, 0.48, 2],
      [5, 22, 0.2, 4],
    ],
  },
  mugs: {
    i: 'mug',
    mate: 'thickskin',
    fields: ['count', 'dmg', 'reach', 'spin'],
    s: [
      [2, 10, 66, 2.9],
      [3, 11, 70, 2.9],
      [3, 15, 80, 2.9],
      [4, 17, 86, 2.9],
      [5, 20, 95, 2.9],
      [8, 30, 122, 3.6],
    ],
  },
  punch: {
    i: 'punch',
    mate: 'tiepin',
    fields: ['count', 'dmg', 'cd', 'pierce'],
    s: [
      [7, 10, 1.1, 1],
      [9, 11, 1.05, 1],
      [11, 13, 1, 1],
      [13, 16, 0.95, 1],
      [15, 20, 0.9, 1],
      [32, 25, 0.65, 2],
    ],
  },
  spill: {
    i: 'spill',
    perSecond: true,
    pause: 3,
    mate: 'fruit',
    fields: ['count', 'reach', 'dmg', 'duration'],
    s: [
      [1, 48, 18, 3.2],
      [1, 58, 20, 3.2],
      [2, 58, 22, 3.2],
      [2, 66, 30, 3.2],
      [3, 68, 36, 3.2],
      [4, 90, 52, 4],
    ],
  },
  chair: {
    i: 'chair',
    pause: 2.9,
    mate: 'sneakers',
    requires: 'crowd',
    fields: ['count', 'dmg', 'bounces', 'size'],
    s: [
      [1, 24, 1, 22],
      [1, 34, 1, 22],
      [2, 34, 2, 22],
      [2, 44, 3, 22],
      [3, 50, 3, 22],
      [3, 90, 5, 38],
    ],
  },
  mail: {
    i: 'cc',
    mate: 'magnet',
    requires: 'meeting',
    fields: ['reach', 'dmg', 'cd'],
    s: [
      [125, 14, 3.8],
      [148, 18, 3.7],
      [165, 23, 3.2],
      [188, 31, 3.1],
      [212, 38, 2.7],
      [310, 62, 1.9],
    ],
  },
  laser: {
    i: 'laser',
    pause: 2.4,
    mate: 'battery',
    requires: 'noon',
    fields: ['count', 'dmg', 'reach', 'duration'],
    s: [
      [1, 11, 190, 2.4],
      [1, 15, 210, 2.6],
      [2, 14, 210, 2.6],
      [2, 18, 235, 2.9],
      [3, 19, 255, 3.2],
      [4, 20, 330],
    ],
  },
  rubberband: {
    i: 'rubberband',
    mate: 'clipchain',
    requires: 'promoted',
    fields: ['count', 'dmg', 'jumps', 'cd'],
    s: [
      [1, 17, 3, 1.1],
      [1, 21, 4, 1.1],
      [2, 20, 4, 1.1],
      [2, 25, 5, 1],
      [3, 27, 6, 0.95],
      [4, 30, 7, 0.55],
    ],
  },
  plant: {
    i: 'snap',
    pauseShare: 0.75,
    mate: 'wateringcan',
    requires: 'manager',
    fields: ['count', 'dmg', 'reach', 'duration', 'targets'],
    s: [
      [1, 17, 100, 6, 3],
      [1, 23, 112, 7, 3],
      [2, 23, 112, 7, 3],
      [2, 31, 124, 8, 3],
      [3, 35, 134, 8, 3],
      [4, 42, 165, 10, 5],
    ],
  },
  /* count: darts per burst. The super weapon fires in all directions without bursts. */
  blaster: {
    i: 'blaster',
    mate: 'magazine',
    requires: 'rush',
    fields: ['count', 'dmg', 'cd', 'bounces'],
    s: [
      [3, 11, 1.15, 1],
      [4, 12, 1.1, 1],
      [4, 15, 1.05, 2],
      [5, 17, 1, 2],
      [6, 20, 0.95, 3],
      [5, 24, 0.2, 2],
    ],
  },
  /* The super weapon drags enemies along on the way out, see BOOMERANG. */
  briefcase: {
    i: 'salescase',
    mate: 'filecart',
    requires: 'archive',
    fields: ['count', 'dmg', 'cd', 'reach', 'size'],
    s: [
      [1, 24, 1.05, 220, 17],
      [1, 33, 1, 240, 17],
      [2, 33, 0.95, 240, 17],
      [2, 44, 0.9, 265, 17],
      [3, 48, 0.85, 280, 17],
      [4, 58, 0.65, 340, 26],
    ],
  },
  /* reach: radius of the burst. The notes of the super weapon spread, see STICKY. */
  sticky: {
    i: 'stickypad',
    mate: 'highlighter',
    requires: 'geared',
    fields: ['count', 'dmg', 'cd', 'reach'],
    s: [
      [1, 22, 1.1, 60],
      [2, 23, 1.1, 64],
      [2, 30, 1, 70],
      [3, 36, 0.95, 76],
      [4, 42, 0.9, 82],
      [6, 50, 0.65, 96],
    ],
  },
  /* push: how far a gust shoves an enemy, in pixels. The gusts of the super weapon freeze, see FAN. */
  fan: {
    i: 'fan',
    mate: 'cord',
    requires: 'update',
    fields: ['count', 'dmg', 'cd', 'reach', 'push'],
    s: [
      [1, 13, 1.25, 165, 60],
      [1, 18, 1.2, 180, 65],
      [2, 18, 1.15, 185, 70],
      [2, 24, 1.1, 205, 75],
      [3, 28, 1, 220, 80],
      [4, 40, 0.8, 290, 95],
    ],
  },
  /* cd: seconds between two squeaks of the same duck, reach: radius of the squeak, see DUCK */
  duck: {
    i: 'duck',
    mate: 'energydrink',
    requires: 'hacker',
    fields: ['count', 'dmg', 'cd', 'reach'],
    s: [
      [1, 24, 0.8, 58],
      [1, 33, 0.75, 64],
      [2, 33, 0.72, 66],
      [2, 44, 0.7, 72],
      [3, 50, 0.66, 78],
      [8, 56, 0.6, 86],
    ],
  },
  /* cd: seconds between two hits of the whole trail, reach: half its width, duration: until the paint is dry.
     The super weapon fills closed loops, see PAINT. */
  pen: {
    i: 'pen',
    mate: 'approval',
    requires: 'executive',
    fields: ['dmg', 'cd', 'reach', 'duration'],
    s: [
      [17, 0.4, 28, 3],
      [24, 0.4, 31, 3.4],
      [32, 0.38, 34, 3.8],
      [43, 0.36, 38, 4.2],
      [55, 0.34, 42, 4.6],
      [68, 0.3, 48, 6],
    ],
  },
  /* A swing in a half circle, the super weapon goes all the way round and leaves a wet floor, see MOP. */
  mop: {
    i: 'mop',
    mate: 'wetsign',
    requires: 'dishwasher',
    fields: ['dmg', 'cd', 'reach', 'push'],
    s: [
      [21, 1, 108, 40],
      [28, 0.96, 114, 43],
      [36, 0.92, 120, 46],
      [47, 0.86, 128, 50],
      [58, 0.8, 137, 55],
      [66, 0.53, 170, 60],
    ],
  },
  /* reach: radius of the burst, it is heard further away. The super weapon rings several times, see BELL. */
  bell: {
    i: 'bell',
    mate: 'badge',
    requires: 'mailroom',
    fields: ['count', 'dmg', 'cd', 'reach'],
    s: [
      [1, 28, 2.4, 85],
      [1, 38, 2.3, 92],
      [2, 36, 2.2, 95],
      [2, 48, 2, 104],
      [3, 52, 1.9, 112],
      [3, 46, 1.6, 140],
    ],
  },
  /* heal: health for every syringe that hits. The vaccine of the super weapon splashes, see SYRINGE. */
  syringe: {
    i: 'syringe',
    mate: 'firstaid',
    requires: 'queue',
    fields: ['count', 'dmg', 'cd', 'pierce', 'heal'],
    s: [
      [1, 24, 0.9, 1, 0.2],
      [1, 32, 0.86, 1, 0.25],
      [2, 31, 0.84, 1, 0.25],
      [2, 41, 0.78, 2, 0.3],
      [3, 45, 0.72, 2, 0.3],
      [4, 50, 0.4, 2, 0.3],
    ],
  },
  /* cd: seconds between two hits of the light, width: angle of the cone in degrees. The super weapon has a second
     cone behind you, see LIGHT. */
  flashlight: {
    i: 'flashlight',
    mate: 'camera',
    requires: 'dog',
    fields: ['count', 'dmg', 'cd', 'reach', 'width'],
    s: [
      [1, 15, 0.4, 165, 64],
      [1, 20, 0.4, 180, 69],
      [1, 26, 0.38, 195, 75],
      [1, 34, 0.36, 212, 82],
      [1, 43, 0.34, 232, 90],
      [2, 48, 0.3, 280, 100],
    ],
  },
  /* cd: seconds between two letters of the same machine, reach: radius of the carriage at the end of a line.
     The super weapon leaves a strip of paper, see TYPE. */
  typewriter: {
    i: 'typewriter',
    mate: 'correction',
    requires: 'sealed',
    fields: ['count', 'dmg', 'cd', 'pierce', 'reach'],
    s: [
      [1, 13, 0.42, 0, 85],
      [1, 17, 0.4, 0, 90],
      [1, 22, 0.36, 1, 96],
      [2, 22, 0.36, 1, 102],
      [2, 28, 0.32, 1, 110],
      [2, 34, 0.13, 2, 140],
    ],
  },
} satisfies Record<string, Weapon>;
export const WEAP: Record<keyof typeof weapons, Weapon> = weapons;
export const EI: Partial<Record<WeaponId, string>> = {
  mugs: 'thermo',
  chair: 'throne',
  laser: 'beamer',
  blaster: 'minigun',
  briefcase: 'trolley',
  sticky: 'paperchaos',
  fan: 'aircon',
  duck: 'duckswarm',
  pen: 'filltool',
  mop: 'polisher',
  bell: 'gong',
  syringe: 'jetinjector',
  flashlight: 'floodlight',
  typewriter: 'teleprinter',
};
/* Flight of the briefcase: out seconds to the turning point, on the way back it gets faster by pull per second, at most speed.
   drag: share of its speed at which the wheeled suitcase drags enemies along. */
export const BOOMERANG = { out: 0.55, pull: 1500, speed: 640, drag: 0.85 };
/* Sticky notes: range in which they look for enemies, flying speed, seconds until a stuck note bursts.
   When a note of the super weapon bursts, spread new ones fly on to neighbours up to far away, but those don't
   spread again. limit: at most this many at the same time. */
export const STICKY = { range: 460, speed: 520, fuse: 1.2, spread: 2, far: 170, limit: 90 };
/* Gusts of the fan: how fast they blow outwards and half the angle of the cone in radians. The air conditioning
   freezes for freeze seconds, after thawing an enemy cannot be frozen again for immune seconds. */
export const FAN = { speed: 620, half: 0.5, freeze: 1, immune: 2 };
/* Rubber ducks: they hunt within range of the player at speed, those of the swarm faster by the factor hurry.
   r: their radius, home: distance from the player at which they wait, lost: from here on they are brought back,
   quack: seconds for which the squeak is visible */
export const DUCK = {
  range: 330,
  speed: 270,
  hurry: 1.35,
  r: 12,
  home: 46,
  lost: 750,
  quack: 0.25,
};
/* Trail of the graphics pen: a dab every step pixels, a jump starts a new trail. Fill tool: a loop of at least so many
   dabs is closed when both ends are closer than snap and it encloses at least area square pixels. Everyone inside takes
   fill times the damage, show: seconds for which the filled area is visible. slow: seconds for which a hit slows down. */
export const PAINT = {
  step: 12,
  jump: 130,
  least: 14,
  snap: 30,
  area: 9000,
  fill: 4,
  show: 0.7,
  slow: 0.45,
};
/* Swing of the mop: seconds it takes and half its angle in radians. The floor polisher leaves a wet spot with this share
   of its reach as radius for wet seconds, whoever walks through it is slower. */
export const MOP = { sweep: 0.2, half: 1.6, wetSize: 0.8, wet: 2.2 };
/* Desk bells: they land up to throw pixels away after fly seconds, ring for last seconds and burst. Enemies within
   lure times their reach walk to them, bosses don't. The gong bursts rings times, again seconds apart. */
export const BELL = { throw: 150, fly: 0.3, last: 1.5, lure: 2.2, rings: 3, again: 0.45 };
/* Syringes: range in which they look for enemies, flying speed and radius. The vaccine of the jet injector hits everyone
   within splash pixels of whoever is hit with this share of the damage. shown: health that has to add up for a number. */
export const SYRINGE = { range: 480, speed: 520, r: 9, splash: 62, share: 0.5, shown: 2 };
/* Flashlight: turn: how fast it follows the way you walk, in radians per second, push: knockback of a hit.
   Everyone it hits is dazzled, see STATUS. */
export const LIGHT = { turn: 9, push: 25 };
/* Typewriter: range around it in which it looks for enemies, speed, flight in seconds and radius of a letter.
   line: letters until the carriage returns with carriage times the damage of a letter and push as knockback, tape: the
   same for the teleprinter. set: seconds until it is ready after being put down, apart: distance from the player with
   several of them. The player takes it along from lost pixels away on, from near on if there is nobody left to hit.
   Strip of paper: pieces of this length in a spiral that starts at inner pixels and winds outwards by wind per letter.
   It lies for lies seconds, wide: half its width, limit: at most this many pieces. */
export const TYPE = {
  range: 360,
  speed: 520,
  flight: 0.85,
  r: 9,
  line: 14,
  carriage: 2.5,
  push: 260,
  tape: 40,
  set: 0.3,
  apart: 48,
  lost: 380,
  near: 130,
  piece: 22,
  inner: 30,
  wind: 2.4,
  lies: 4,
  wide: 9,
  limit: 160,
};
/* Status effects: by causes the status for last seconds, weapons then deal WEAK_POINT times the damage.
   Bosses take the extra damage too, but apart from burning and critical hits the status does nothing to them.
   burn: share of the puddle's damage that keeps burning, a hit every so many seconds.
   slow: factor for the speed, attacks don't get any closer either. slide: factor for every knockback except that of
   the weapon that causes the status, so that its card stays true. immune: seconds after the status in which it cannot
   start again, otherwise nobody would ever move. crit: percentage points more chance of a critical hit.
   dm: factor for the damage the enemy does to the player. */
export const WEAK_POINT = 1.25;
const statuses = {
  stuck: { by: 'sticky', weapons: ['stapler', 'punch'], last: 0.1 },
  scalded: { by: 'spill', weapons: ['plant', 'laser'], last: 2, burn: 0.3, every: 0.5 },
  confused: { by: 'mail', weapons: ['rubberband', 'chair'], last: 1 },
  dazzled: { by: 'flashlight', weapons: ['mugs'], last: 0.6, slow: 0.55 },
  wet: { by: 'mop', weapons: ['fan'], last: 2.5, slide: 2 },
  stunned: { by: 'bell', weapons: ['briefcase'], last: 0.5, immune: 1 },
  marked: { by: 'pen', weapons: ['blaster', 'typewriter'], last: 2, crit: 15 },
  drowsy: { by: 'syringe', weapons: ['duck'], last: 3, dm: 0.7 },
} satisfies Record<string, Status>;
export const STATUS: Record<keyof typeof statuses, Status> = statuses;
/* Packing list: at most max weapons stay at home, and at least keep unlocked ones come along, see src/game/packing.ts */
export const PACKING = { max: 3, keep: 6 };
/* Workshop: variants of the starting weapons, see src/game/variants.ts. They play differently but are meant to be
   as strong as the original. Every id exists only once.
   Each has a drawing of its own under its id in src/graphics/variant-art.ts, shot: drawing of what it shoots.
   c: colour of the super weapon, which has only one drawing, and of beams, trails and waves. times: factors for the fields of the weapon, plus: what is added to them.
   The rest is independent of the level. size: factor for how big the weapon is drawn and how far it hits,
   spread and flight: factors for the angle and the range of the confetti, circle: confetti in all directions,
   speed: factor for how fast the chair rolls, aims: the bursts go to the nearest enemy instead of the way you walk,
   fuse: factor for the seconds until a note bursts, fast: factor for the speed of the ducks. */
export const VARIANT_PRICE = 300;
const variants = {
  stapler: {
    heavyduty: { shot: 'heavystaple', times: { dmg: 2.2, cd: 2 }, plus: { pierce: 2 }, size: 1.5 },
    plier: { shot: 'lightstaple', times: { dmg: 0.58, cd: 0.6 }, size: 0.8 },
  },
  mugs: {
    espresso: {
      c: '#b9825a',
      times: { reach: 0.85, spin: 1.5 },
      plus: { count: 1 },
      size: 0.8,
    },
    jumbo: {
      c: '#7fb8e8',
      times: { reach: 1.25, spin: 0.6, dmg: 1.2 },
      plus: { count: -1 },
      size: 1.15,
    },
  },
  punch: {
    singlehole: { times: { count: 0.6, dmg: 1.5 }, spread: 0.3, flight: 1.5 },
    confetti: { times: { count: 1.2, cd: 1.5 }, circle: true },
  },
  spill: {
    ristretto: { times: { reach: 0.8, dmg: 2.6 } },
    filter: { times: { reach: 1.35, dmg: 0.65, duration: 1.2 } },
  },
  chair: {
    stool: {
      c: '#5fb573',
      times: { dmg: 0.85, size: 0.7 },
      plus: { bounces: 2 },
      speed: 1.4,
    },
    wing: {
      c: '#a06ac8',
      times: { dmg: 1.2, size: 1.5 },
      plus: { bounces: -1 },
      speed: 0.65,
    },
  },
  mail: {
    urgent: { c: '#e0604a', times: { reach: 0.8, dmg: 0.85, cd: 0.55 } },
    newsletter: { c: '#5b8bd0', times: { reach: 1.3, dmg: 1.4, cd: 1.7 } },
  },
  laser: {
    pointer: { c: '#d9a04a', times: { reach: 0.65, dmg: 1.7 } },
    crossline: { c: '#4fc06a', times: { count: 2, dmg: 0.48 } },
  },
  rubberband: {
    canning: { c: '#d0584a', times: { dmg: 1.45, cd: 1.2 }, plus: { jumps: -1 } },
    hairtie: { c: '#a06ac8', times: { dmg: 0.7 }, plus: { jumps: 3 } },
  },
  plant: {
    cactus: { c: '#fff0b8', times: { reach: 0.75, dmg: 0.8 }, plus: { targets: 3 } },
    ivy: { c: '#3f8f4f', times: { reach: 1.3, dmg: 1.1 }, plus: { targets: -1 } },
  },
  blaster: {
    precision: { c: '#5b8bd0', shot: 'slimdart', times: { count: 0.6, dmg: 1.15 }, aims: true },
    bouncy: { c: '#e58ac0', shot: 'balldart', times: { dmg: 0.7 }, plus: { bounces: 2 } },
  },
  briefcase: {
    hardshell: { c: '#5b8bd0', times: { size: 1.3, reach: 0.7, dmg: 1.5, cd: 1.2 } },
    laptop: { c: '#8a8fa0', times: { size: 0.85, reach: 1.3, dmg: 0.57, cd: 0.7 } },
  },
  sticky: {
    flipchart: { c: '#6fb0e8', shot: 'flipsheet', times: { reach: 1.4, dmg: 1.25, cd: 1.7 } },
    flags: {
      c: '#f0a040',
      shot: 'pageflag',
      times: { count: 1.5, reach: 0.75, dmg: 0.7 },
      fuse: 0.6,
    },
  },
  fan: {
    handheld: { c: '#e58ac0', times: { cd: 0.5, dmg: 0.48, reach: 0.8, push: 0.5 } },
    windmachine: { c: '#d9a04a', times: { cd: 1.6, dmg: 1.1, reach: 1.15, push: 1.6 } },
  },
  duck: {
    ducklings: { times: { count: 2, dmg: 0.55, reach: 0.8 }, size: 0.7 },
    giantduck: { times: { dmg: 1.4, cd: 1.5, reach: 1.3 }, size: 1.45 },
  },
  pen: {
    fineliner: { c: '#3d8ac4', times: { dmg: 1.6, reach: 0.75 } },
    broadbrush: { c: '#e0604a', times: { dmg: 0.86, reach: 1.45, duration: 0.85 } },
  },
  mop: {
    broom: { c: '#d9a04a', times: { reach: 1.25, push: 1.8, dmg: 0.85, cd: 1.15 } },
    duster: { c: '#a06ac8', times: { cd: 0.5, dmg: 0.56, reach: 0.9, push: 0.5 } },
  },
  bell: {
    cowbell: { c: '#b9825a', times: { reach: 1.3, dmg: 1.3, cd: 1.6 } },
    bikebell: { c: '#6fb0e8', times: { cd: 0.7, dmg: 0.85, reach: 0.8 }, fuse: 0.6 },
  },
  syringe: {
    insulinpen: {
      c: '#5b8bd0',
      shot: 'insulinpen',
      times: { cd: 0.5, dmg: 0.52, heal: 0.6 },
      size: 0.8,
    },
    horsesyringe: {
      shot: 'horsesyringe',
      c: '#d9a04a',
      times: { dmg: 1.7, cd: 1.8, heal: 2 },
      plus: { pierce: 2 },
      size: 1.6,
    },
  },
  flashlight: {
    headlamp: { c: '#5fb573', times: { width: 1.7, reach: 0.8, dmg: 0.85 } },
    longtorch: { c: '#d0584a', times: { reach: 1.35, width: 0.6, dmg: 1.35 } },
  },
  typewriter: {
    portable: { c: '#5fb573', times: { cd: 0.55, dmg: 0.56, reach: 0.8 }, size: 0.8 },
    golfball: {
      c: '#d0584a',
      times: { dmg: 1.8, cd: 1.6, reach: 1.15 },
      plus: { pierce: 1 },
      size: 1.25,
    },
  },
} satisfies Partial<Record<WeaponId, Record<string, Variant>>>;
export const VARIANTS: {
  [K in keyof typeof variants]: Record<keyof (typeof variants)[K], Variant>;
} = variants;
/* gives: effect per level, in percent for cd, dmg, v, armor (damage taken), mag, xp, duration, range, size (projectiles),
   push (knockback of all weapons), roll (recharging the dodge roll), bossDmg (damage to bosses), crit (chance),
   critDmg (damage of critical hits)
   foeSlow (speed of enemies within NEARBY) and fresh (damage to enemies with full health), wounded (damage to enemies below WOUNDED), hitPause in seconds,
   levelHeal as health for every level reached,
   otherwise as a count or health. blasterShots applies to the blaster, shots to the stapler and rubber band.
   top: effect that only comes with the last level, GEAR_TOP, on top of gives */
export const GEAR_TOP = 5;
const gear = {
  caffeine: { i: 'pills', gives: { cd: -8 } },
  tiepin: { i: 'pin', gives: { dmg: 12 } },
  sneakers: { i: 'shoe', gives: { v: 8 } },
  thickskin: { i: 'skin', gives: { hp: 20, armor: -7 } },
  fruit: { i: 'fruit', gives: { regen: 0.5 } },
  magnet: { i: 'magnet', gives: { mag: 30, xp: 6 } },
  battery: {
    i: 'battery',
    gives: { duration: 12 },
    requires: 'noon',
  },
  clipchain: {
    i: 'clipchain',
    gives: { pierce: 1 },
    requires: 'promoted',
  },
  wateringcan: {
    i: 'wateringcan',
    gives: { range: 8 },
    requires: 'manager',
  },
  magazine: {
    i: 'magazine',
    gives: { blasterShots: 1, shots: 0.5 },
    requires: 'rush',
  },
  filecart: {
    i: 'filecart',
    gives: { size: 10 },
    requires: 'archive',
  },
  highlighter: {
    i: 'highlighter',
    gives: { crit: 6 },
    top: { critDmg: 25 },
    requires: 'geared',
  },
  cord: {
    i: 'cord',
    gives: { push: 15 },
    requires: 'update',
  },
  energydrink: {
    i: 'energydrink',
    gives: { roll: -7 },
    requires: 'hacker',
  },
  approval: {
    i: 'approval',
    gives: { bossDmg: 9 },
    requires: 'executive',
  },
  wetsign: {
    i: 'wetsign',
    gives: { foeSlow: -5 },
    requires: 'dishwasher',
  },
  badge: {
    i: 'badge',
    gives: { hitPause: 0.05 },
    requires: 'mailroom',
  },
  firstaid: {
    i: 'firstaid',
    gives: { levelHeal: 3 },
    requires: 'queue',
  },
  camera: {
    i: 'camera',
    gives: { fresh: 20 },
    requires: 'dog',
  },
  correction: {
    i: 'correction',
    gives: { wounded: 16 },
    requires: 'sealed',
  },
} satisfies Record<string, Gear>;
export const PASS: Record<keyof typeof gear, Gear> = gear;
/* Wet floor sign: enemies this close to the player are slower, bosses are not */
export const NEARBY = 170;
/* Correction fluid: enemies with less than this share of their health take more damage */
export const WOUNDED = 0.5;

/* Small bonuses without a limit for when weapons and gear have nothing left to offer.
   n: effect of each one, in percent or as health */
const extras = {
  praise: { i: 'star', n: 2 },
  shortcut: { i: 'shortcut', n: 1 },
  cookie: { i: 'cookie', n: 5 },
  powerbar: { i: 'powerbar', n: 2 },
  clover: { i: 'clover', n: 2 },
  breeze: { i: 'breeze', n: 0.1 },
  priority: { i: 'priority', n: 3 },
} satisfies Record<string, { i: string; n: number }>;
export const EXTRAS: Record<keyof typeof extras, { i: string; n: number }> = extras;
