/* Special abilities of the characters, one each on a button of its own.
   Texts are in src/lang/, the rules in src/game/ability.ts. Seminars improve them, so read them during a run through
   skill() in src/game/seminars.ts. */
import type { Ability, CharacterId } from '../types.ts';

/* i: picture, every: recharge time in seconds from the start on, last: how many seconds it works, sound: see src/sound.ts.
   speed: factor for how fast the player walks meanwhile.
   back: goes back so many seconds, inv: seconds without damage afterwards.
   n: puddles in a ring of radius ring, dm: factor for the damage of the current puddles, boss: the same for bosses.
   reach: how far it works in pixels, seat: this close to the waiting area enemies stand still,
   slowBoss: bosses only get slower for so many seconds,
   xp: factor for the experience of enemies or, for the intern, of the clips, load: factor for how fast weapons reload,
   bite: share of its health an enemy loses each time another one hits it, pause: seconds in between,
   hops: dodge rolls one after the other, mark: factor for the damage to the marked enemy,
   push: how far enemies are shoved in pixels, way and wide: length and half the width of the path,
   slide: how fast enemies slide in pixels per second, heal: share of the health,
   least: level of the weapon from the sample case, at least that */
export const ABILITIES = {
  hero: { i: 'rulebook', every: 50, last: 5, sound: 'gavel', speed: 0.7 },
  barista: {
    i: 'spill',
    every: 40,
    last: 4,
    sound: 'steam',
    speed: 1.3,
    n: 7,
    ring: 105,
    dm: 1.2,
    boss: 0.5,
  },
  janitor: { i: 'padlock', every: 60, last: 6, sound: 'block', reach: 260, slowBoss: 3 },
  developer: { i: 'undo', every: 45, last: 0, sound: 'scan', back: 4, inv: 0.8 },
  receptionist: { i: 'armchair', every: 45, last: 6, sound: 'gong', reach: 650, seat: 60 },
  retiree: { i: 'pocketwatch', every: 55, last: 5, sound: 'rewind' },
  intern: { i: 'raisedhand', every: 40, last: 0, sound: 'lvl', xp: 1 },
  accountant: { i: 'calculator', every: 45, last: 8, sound: 'coin', reach: 280, xp: 2 },
  it: { i: 'restart', every: 40, last: 0, sound: 'power', load: 2 },
  lead: { i: 'delegation', every: 55, last: 5, sound: 'chart', reach: 170, bite: 0.06, pause: 0.5 },
  apprentice: { i: 'chevrons', every: 30, last: 0, sound: 'whoosh', hops: 3 },
  gardener: { i: 'vine', every: 45, last: 5, sound: 'creak', reach: 300, slowBoss: 3 },
  student: { i: 'caffeine', every: 45, last: 5, sound: 'whoosh', load: 3 },
  projectlead: { i: 'bullseye', every: 45, last: 8, sound: 'stamp', mark: 2.5, reach: 700 },
  technician: {
    i: 'snowflake',
    every: 45,
    last: 4,
    sound: 'gust',
    reach: 280,
    push: 60,
    n: 7,
    slowBoss: 3,
  },
  designer: { i: 'eraser', every: 45, last: 0.4, sound: 'swish', way: 460, wide: 62, dm: 5 },
  cleaner: { i: 'bucket', every: 45, last: 6, sound: 'splash', reach: 160, slide: 260 },
  doctor: { i: 'doctorsbag', every: 60, last: 8, sound: 'munch', reach: 320, heal: 0.3 },
  guard: { i: 'handbag', every: 45, last: 5, sound: 'flash' },
  salesrep: { i: 'samplecase', every: 45, last: 10, sound: 'cards', least: 3 },
} satisfies Record<CharacterId, Ability>;

export const abilityOf = (k: CharacterId): Ability => ABILITIES[k];

/* The number that the description mentions, if it mentions one */
export const abilityNumber = (o: Ability) =>
  o.back || o.hops || (o.heal && Math.round(o.heal * 100)) || o.last;
