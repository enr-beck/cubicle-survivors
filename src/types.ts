/* Types that several modules share: names, rules and data, the save, and everything that exists during a run.
   Values belong into src/data/, their explanations are there too. */
import type { ABILITIES } from './data/abilities.ts';
import type { ACHIEVEMENTS, CHARACTERS, UPGRADES } from './data/career.ts';
import type { PLACES } from './data/days.ts';
import type { FOE, OfficeFoe } from './data/foes.ts';
import type { GOALS } from './data/goals.ts';
import type { LOOKS, MEMENTOS } from './data/looks.ts';
import type { MATERIALS } from './data/materials.ts';
import type { QUIPS } from './data/quips.ts';
import type { REQUESTS } from './data/requests.ts';
import type { StatField } from './ui/stats.ts';
import type { EXTRAS, PASS, STATUS, VARIANTS, WEAP } from './data/weapons.ts';

/* ---------- Names ---------- */

export type AchievementId = keyof typeof ACHIEVEMENTS;
export type CharacterId = keyof typeof CHARACTERS;
export type UpgradeId = keyof typeof UPGRADES;
export type PlaceId = keyof typeof PLACES;
export type StressId =
  | 'coffee'
  | 'pressure'
  | 'chair'
  | 'double'
  | 'crunch'
  | 'overachiever'
  | 'vacation'
  | 'warning'
  | 'burnout'
  | 'hectic';
export type FoeId = keyof typeof FOE;
export type GoalId = keyof typeof GOALS;
export type RequestId = keyof typeof REQUESTS;
export type MaterialId = keyof typeof MATERIALS;
export type MementoId = keyof typeof MEMENTOS;
export type WeaponId = keyof typeof WEAP;
export type GearId = keyof typeof PASS;
export type ExtraId = keyof typeof EXTRAS;
export type StatusId = keyof typeof STATUS;

export type LookKind = keyof typeof LOOKS;
export type LookId<K extends LookKind = LookKind> = K extends LookKind
  ? keyof (typeof LOOKS)[K]
  : never;
/* Every variant exists only once, no matter for which weapon */
type VariantOf<K extends WeaponId> = K extends keyof typeof VARIANTS
  ? keyof (typeof VARIANTS)[K]
  : never;
export type VariantId = VariantOf<WeaponId>;

export type EventId = 'fire' | 'dark' | 'cake';
/* The bosses of the open-plan office. On other floors others stand in for them. */
export type BossRole = 'printer' | 'meeting' | 'manager';

/* What can be played instead of a workday */
export type Mode = 'marathon' | 'week';

/* Screens, see src/ui/screens.ts */
export type Screen =
  | 'title'
  | 'changelog'
  | 'controls'
  | 'settings'
  | 'legal'
  | 'transfer'
  | 'shop'
  | 'packing'
  | 'daily'
  | 'ranking'
  | 'marathon'
  | 'week'
  | 'evening'
  | 'play'
  | 'level'
  | 'call'
  | 'pause'
  | 'credits'
  | 'end';

/* ---------- Rules and data ---------- */

/* The names of weapons and achievements depend on this table and the other way round. So its values are first checked
   with simple strings, and then with the real names. */
export interface AchievementValues {
  w?: string;
  g?: number;
  boss?: FoeId;
  after?: string;
  stress?: number;
  stat?: string;
  value?: number;
}
export interface Achievement extends AchievementValues {
  w?: WeaponId;
  stat?: StatField;
  after?: AchievementId;
}

export interface Character {
  c: string;
  w: WeaponId;
  hp: number;
  v: number;
  mag?: number;
  cd?: number;
  dmg?: number;
  xp?: number;
  crit?: number;
  critDmg?: number;
  range?: number;
  push?: number;
  pay?: number;
  regen?: number;
  rolls?: number;
  vetoes?: number;
  weapons?: number;
  gear?: number;
  unlock?: 'promote' | 'win';
}

/* What a special ability can do, see ABILITIES */
export interface Ability {
  i: string;
  every: number;
  last: number;
  sound: string;
  speed?: number;
  back?: number;
  inv?: number;
  n?: number;
  ring?: number;
  dm?: number;
  boss?: number;
  reach?: number;
  seat?: number;
  slowBoss?: number;
  xp?: number;
  load?: number;
  bite?: number;
  pause?: number;
  hops?: number;
  mark?: number;
  push?: number;
  way?: number;
  wide?: number;
  slide?: number;
  heal?: number;
  least?: number;
}
export type AbilityId = keyof typeof ABILITIES;
export type QuipId = keyof typeof QUIPS;

export interface Upgrade {
  i: string;
  p: number[];
  n?: number;
  roll?: number;
}

export type WeaponField =
  | 'count'
  | 'dmg'
  | 'cd'
  | 'pierce'
  | 'reach'
  | 'spin'
  | 'duration'
  | 'bounces'
  | 'size'
  | 'jumps'
  | 'targets'
  | 'push'
  | 'heal'
  | 'width';

/* The values of a weapon at one level, in the order of its fields. Weapons with fewer fields have fewer values, so read
   only those that the weapon has. */
export type WeaponValues = [number, number, number, number, number];

export interface Weapon {
  i: string;
  mate: GearId;
  fields: WeaponField[];
  s: number[][];
  requires?: AchievementId;
  pause?: number;
  pauseShare?: number;
  perSecond?: boolean;
}

export interface Variant {
  c?: string;
  shot?: string;
  times?: Partial<Record<WeaponField, number>>;
  plus?: Partial<Record<WeaponField, number>>;
  size?: number;
  spread?: number;
  flight?: number;
  circle?: boolean;
  speed?: number;
  aims?: boolean;
  fuse?: number;
  fast?: number;
}

/* What gear changes, in percent or as a number */
export type GearField =
  | 'armor'
  | 'blasterShots'
  | 'bossDmg'
  | 'cd'
  | 'crit'
  | 'critDmg'
  | 'dmg'
  | 'duration'
  | 'foeSlow'
  | 'fresh'
  | 'hitPause'
  | 'hp'
  | 'levelHeal'
  | 'mag'
  | 'pierce'
  | 'push'
  | 'range'
  | 'regen'
  | 'roll'
  | 'shots'
  | 'size'
  | 'v'
  | 'wounded'
  | 'xp';

export interface Gear {
  i: string;
  gives?: Partial<Record<GearField, number>>;
  top?: Partial<Record<GearField, number>>;
  requires?: AchievementId;
}

/* What enemies like the calendar fall apart into */
export type FoePart = 'mini' | 'miniad' | 'slice' | 'orgbox' | 'letter' | 'leaf' | 'tyre';

export interface FoeValues {
  hp: number;
  v: number;
  dm: number;
  r: number;
  xp: number;
  fly?: boolean | number;
  cap?: number;
  pause?: number;
  shot?: string;
  parts?: FoePart;
  spill?: number;
  boss?: boolean;
  part?: boolean;
}
export interface FoeKind extends FoeValues {
  /* whose values and behaviour it has */
  like?: OfficeFoe;
}

export interface Place {
  money: number;
  material: MaterialId;
  dm: number;
  count: number;
  achievement: AchievementId;
  requires?: AchievementId;
  bosses?: Partial<Record<BossRole, FoeId>>;
  alternates?: Partial<Record<BossRole, FoeId>>;
  foes?: Partial<Record<FoeId, Partial<Record<FoeId, number>>>>;
}

export interface DayType {
  hp: number;
  dm: number;
  count: number;
  v: number;
  money: number;
  weapons?: number;
  crowd?: number;
  xp?: number;
  requires?: AchievementId;
}

export interface StressLevel {
  k: StressId;
  extra?: Record<number, BossRole>;
  elite?: number;
  ring?: number;
  rush?: number;
}

/* A status effect of the enemies, see STATUS in src/data/weapons.ts */
export interface Status {
  by: WeaponId;
  weapons: WeaponId[];
  last: number;
  burn?: number;
  every?: number;
  slow?: number;
  slide?: number;
  immune?: number;
  crit?: number;
  dm?: number;
}

export interface Tier {
  price: number[];
  dmg: number;
  cd?: number;
  spin?: number;
}

/* What an enemy breaks into: its own drawing and particles in these colours */
export type DebrisMaterial = 'paper' | 'shard' | 'spark' | 'drop' | 'crumb';
export interface Debris extends Partial<Record<DebrisMaterial, string[]>> {
  cut?: boolean;
}

/* Voices of a track, see src/data/music.ts */
export interface Voice {
  v: number;
  d: number;
  type?: OscillatorType;
  soft?: number;
}
export interface Track {
  id: string;
  volume?: number;
  step: number;
  bar?: number;
  swing?: number;
  chords: string[];
  bass?: Voice & { at: Record<number, number> };
  hits?: Voice & { at: number[] };
  arp?: Voice & { at: number[]; odd?: boolean; up?: number };
  lines?: (Omit<Voice, 'd'> & { notes: string[] })[];
  drums?: { v: number; kick?: number[]; snare?: number[]; hat?: number[]; bell?: number[] };
}

export interface Look {
  p?: number;
  by?: AchievementId;
  c?: string[];
  k?: string;
  still?: string;
  shots?: boolean;
}

/* ---------- Settings and save ---------- */

export type Camera = 'far' | 'medium' | 'near';
export type EffectLevel = 'off' | 'low' | 'full';

export interface Settings {
  music: number;
  sounds: number;
  /* music goes on while the game is in the background */
  background: boolean;
  resolution: number;
  camera: Camera;
  /* null until someone chooses, see src/settings.ts */
  shake: boolean | null;
  /* funny lines of the characters */
  quips: boolean;
  /* on-screen D-pad, only on devices with touch */
  dpad: boolean;
  effects: EffectLevel | null;
  seenVersion: string;
}

export interface Goal {
  k: GoalId;
  stake: number;
}

/* A run that was played, for the statistics */
export interface Round {
  character: CharacterId;
  place: PlaceId;
  day: number;
  stress: number;
  upgrades: number;
  won: boolean;
  daily: boolean;
}

/* The best result of a daily shift: date, points, number of attempts and the run it comes from */
export interface ShiftResult {
  d: string;
  p: number;
  n: number;
  run: { t: number; k: number; won: boolean; n: number };
}

/* What a character has won outside the daily shift: highest stress level and the different workdays */
export interface Wins {
  stress: number;
  days: number[];
}

/* The save, see loadCareer in src/save.ts */
export interface Career {
  money: number;
  upgrades: Partial<Record<UpgradeId, number>>;
  owned: CharacterId[];
  character: CharacterId;
  day: number;
  maxDay: number;
  achievements: AchievementId[];
  winners: CharacterId[];
  wins: Partial<Record<CharacterId, Wins>>;
  place: PlaceId;
  stress: number;
  maxStress: Partial<Record<PlaceId, number>>;
  looks: {
    owned: LookId[];
    outfit: LookId<'outfit'> | '';
    floors: Partial<Record<PlaceId, LookId<'floor'>>>;
    companion: LookId<'companion'> | '';
    chair: LookId<'chair'> | '';
    gilding: LookId<'gilding'> | '';
    title: LookId<'title'> | '';
  };
  variants: { owned: VariantId[]; chosen: Partial<Record<WeaponId, VariantId>> };
  leftAtHome: WeaponId[];
  materials: Partial<Record<MaterialId, number>>;
  /* pieces bought from the trader that still raise the price */
  trader: Partial<Record<MaterialId, number>>;
  tiers: Partial<Record<WeaponId, number>>;
  /* seminars booked per character */
  seminars: Partial<Record<CharacterId, number>>;
  goal: Goal | null;
  rounds: Round[];
  promoted: WeaponId[];
  variantWins: VariantId[];
  shifts: string[];
  defeated: Record<PlaceId, Partial<Record<FoeId, number>>>;
  shift: ShiftResult | null;
  /* chosen stress level, highest one unlocked by a win, and the best marathon per level */
  marathon: {
    stress: number;
    unlocked: number;
    best: Partial<Record<number, { beaten: number; t: number }>>;
  };
  week: { days: number; pay: number } | null;
  alternate: Partial<Record<FoeId, boolean>>;
}

/* ---------- Everything that exists during a run ---------- */

/* From and to, for random values and distances */
export type MinMax = [number, number];
/* Direction and speed that an enemy moves with */
export type Course = [number, number];

export interface Point {
  x: number;
  y: number;
}
/* Something round that takes up space */
export interface Body extends Point {
  r: number;
}
/* Something on the floor or in the air for a while. t: seconds left, for some below zero while they take effect */
interface Timed extends Point {
  t: number;
}
interface Moving extends Timed {
  vx: number;
  vy: number;
}

/* Conditions of the daily shift, see src/game/shift.ts */
export interface Shift {
  d: string;
  character: CharacterId;
  place: PlaceId;
  day: number;
}

/* What stands and lies around on a floor, see src/game/map.ts: furniture, and on some floors other things too.
   ph: shift of their rhythm */
export interface Furniture extends Block {
  k: string;
  wide?: boolean;
  narrow?: boolean;
}
export interface Cable {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  ph: number;
  own?: boolean;
}
export interface Tray {
  x1: number;
  x2: number;
  y: number;
  ph: number;
}
export interface Chute extends Point {
  ph: number;
}
export interface RevolvingDoor extends Point {
  dir: number;
}
export type Chunk = Furniture[] & {
  cables?: Cable[];
  soup?: Body[];
  trays?: Tray[];
  chutes?: Chute[];
  doors?: RevolvingDoor[];
};

/* Someone in a revolving door, see src/game/executive.ts */
export interface InDoor {
  q: RevolvingDoor;
  a: number;
  t: number;
}

export interface Player extends Body {
  k: CharacterId;
  /* sick notes left */
  rev: number;
  hp: number;
  mh: number;
  v: number;
  lv: number;
  xp: number;
  need: number;
  /* which way the figure looks and the last walking direction */
  fx: number;
  dx: number;
  dy: number;
  inv: number;
  walk: number;
  slow: number;
  clamped: number;
  tied: number;
  hooked: Foe | null;
  door: InDoor | null;
  doorUntil?: number;
  watched: number;
  roll: Timed | null;
  rollStart: boolean;
  rollWait: number;
  /* special ability: seconds until it is ready again, seconds it still works, pressed? */
  ability: { wait: number; left: number; start: boolean };
  /* dodge rolls of the apprentice that still follow by themselves, weapon from the sample case of the sales rep */
  hops: number;
  sample: { k: WeaponId; level: number } | null;
  /* surplus healing of the company doctor, it is used up before health */
  reserve: number;
  hits: number;
  rolled: number;
  las: number;
  lasT: number;
  /* levels of weapons, gear and small bonuses, and seconds until a weapon is ready again */
  w: Partial<Record<WeaponId, number>>;
  p: Partial<Record<GearId, number>>;
  extras: Partial<Record<ExtraId, number>>;
  cd: Partial<Record<WeaponId, number>>;
  spin: number;
  salvo: number;
  dosed: number;
  hurt: number;
  /* sliding on soup */
  glide?: Point | null;
  /* direction of the flashlight and seconds left of its high beam */
  beam?: number;
  highBeam?: number;
  mopSide?: number;
  dabs?: number;
  /* the last tray and car that hit or honked, so that it only happens once each */
  tray?: string;
  honk?: string;
  car?: string;
}

/* Attacks and states of single bosses */
export interface Hook {
  a: number;
  len: number;
  stuck: boolean;
  t: number;
  d: number;
  wait: number;
  back: boolean;
  held?: number;
  hits: Set<Foe>;
}
export interface Jet {
  from: number;
  dir: number;
  t: number;
  hits: Set<Foe>;
}
export interface Leap {
  a: number | null;
  warn: number;
  t: number;
  left: number;
}
export interface Skid {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
}
export interface Board {
  members: Foe[];
  speaker: Foe | null;
  t: number;
  swap: { t: number; spots: (Point & { e: Foe })[] } | null;
}
export interface Firm {
  members: Foe[];
  link: { t: number; tick: number } | null;
  t: number;
}
/* Belt and scanner beam of the parcel sorting machine, motorcade of the company car */
export interface Lane extends Timed {
  by: Foe;
  a: number;
  next: number;
}
export interface Scan extends Timed {
  by: Foe;
  from: number;
  dir: number;
  hit?: boolean;
}
export interface Convoy extends Timed {
  by: Foe;
  dir: number;
  free: number;
  hit?: boolean;
}
/* Marks of the appraisal */
export interface Marks {
  n: number;
  spread?: number;
  count: number;
  every: number;
  v: number;
  dm: number;
  rest: number;
}

export interface Foe extends Body {
  /* k: what it looks like, role: whose behaviour it has */
  k: FoeId;
  role: FoeId;
  f: FoeKind;
  hp: number;
  mh: number;
  v: number;
  /* knockback */
  kx: number;
  ky: number;
  fl: number;
  cup: number;
  side: number;
  turn: number;
  t: number;
  /* seconds until the next attack and how many there have been */
  act: number;
  n: number;
  slow: number;
  dash: number;
  tele: number;
  /* hits, dodge rolls and time when it appeared, for achievements */
  hits: number;
  rolled: number;
  born: number;
  calm: number;
  lure: boolean;
  pan: number;
  pt: number;
  /* the copier it comes from */
  by: Foe | null;
  loot: number[];
  flee: number;
  aim: Gem | Foe | null;
  dead?: boolean | number;

  /* what it says and for how long */
  say?: string;
  sayT?: number;

  /* way and obstacles */
  detour?: number | null;
  way?: number;
  slip?: { a: number; t: number } | null;
  door?: InDoor | null;
  size?: number;
  haste?: number;
  heading?: number;
  ang?: number;
  chase?: number;
  skip?: Gem;

  /* nothing happens again before these points in time of the run */
  shockedUntil?: number;
  trayUntil?: number;
  coughUntil?: number;
  doorUntil?: number;
  alertUntil?: number;
  carUntil?: number;
  warmUntil?: number;
  ranOver?: number;
  past?: number;

  /* status effects, see STATUS */
  stuck?: number;
  scalded?: number;
  confused?: number;
  dazzled?: number;
  wet?: number;
  stunned?: number;
  marked?: number;
  drowsy?: number;
  burn?: number;
  burnT?: number;
  stray?: number;
  frozen?: number;
  pinned?: boolean;
  /* locked in by the janitor */
  locked?: boolean;
  /* held by the vines of the gardener */
  vines?: boolean;
  /* number of the dodge roll that has already shoved it, and when furniture can hurt it again */
  shoved?: number;
  slamAt?: number;
  /* when it may hit another enemy again while the department head delegates */
  biteAt?: number;
  las?: number;

  /* colleagues with a behaviour of their own */
  elite?: boolean;
  inhale?: boolean;
  windup?: number;
  race?: number | Race | null;
  dizzy?: number;
  gaze?: number;
  sees?: boolean;
  shield?: number;
  talk?: number;
  blocked?: number;
  covered?: number;
  spared?: boolean;
  fuse?: number;

  /* bosses */
  look?: string;
  next?: number;
  rest?: number;
  ring?: { t: number; turn: number; warned: boolean };
  whips?: number;
  stars?: number;
  puff?: number;
  steam?: number;
  pour?: number;
  jet?: Jet | null;
  asked?: number;
  marks?: Marks;
  volleys?: number;
  tired?: number;
  drops?: number;
  fall?: number;
  trail?: Point[];
  guests?: Foe[];
  head?: Foe;
  place?: number;
  dir?: number;
  serve?: number;
  under?: number;
  up?: number;
  holes?: Point[] | null;
  port?: (Timed & { n: number }) | null;
  load?: number;
  rams?: number;
  leap?: Leap | null;
  leaps?: number;
  bark?: number;
  walls?: number;
  from?: number;
  bars?: number;
  dusk?: number;
  swoops?: number;
  flaps?: number;
  rings?: number;
  shelves?: number;
  hide?: number;
  belly?: Gem[];
  suck?: number;
  firm?: Firm;
  full?: number;
  tee?: number;
  board?: Board;
  guarded?: boolean;
  pen?: number;
  hooks?: number;
  hook?: Hook | null;
  slam?: number;
  tows?: number;
  beams?: Headlights | null;
  foot?: boolean;
}

/* The boss's company car: a run in a straight line and the flashing headlights */
export interface Race {
  runs: number;
  a: number;
  t: number;
  left: number;
  skid?: Skid;
}
export interface Headlights {
  n: number;
  a: number;
  t: number;
  side: number;
  lit?: boolean;
}

/* Paper clips (k: clip1 to clip3) and other things to pick up. Only clips have a value v. */
export interface Gem extends Timed {
  k: string;
  v?: number;
  go: number;
  safe?: boolean;
  /* already attracted by the intern */
  gathered?: boolean;
  dead?: boolean | number;
  /* flying out of the paper shredder */
  fly?: number;
  vx?: number;
  vy?: number;
}

/* What the player shoots. d: damage, pc: how many more enemies it goes through, h: who was already hit */
export interface Shot extends Moving {
  k: 'staple' | 'dot' | 'dart' | 'syringe' | 'letter';
  src: WeaponId;
  d: number;
  pc: number;
  r: number;
  size: number;
  rot: number;
  h: Foe[];
  c?: string;
  pins?: boolean;
  bounce?: number;
  litter?: boolean;
  heal?: number;
  splash?: boolean;
  booster?: boolean;
  /* which letter of the typewriter it is */
  n?: number;
}

/* What enemies shoot */
export interface BadShot extends Moving {
  k: string;
  dm: number;
  rot: number;
  bounce?: number;
  /* index cards of the archivist: they stop and return to him */
  due?: { by: Foe; t: number; to?: Point };
  /* who shot it, only known if the IT colleague needs it */
  by?: Foe;
}

export interface Pool extends Timed {
  r: number;
  R: number;
  d: number;
  n: number;
  tick: number;
  slow: boolean;
  a: number;
  small?: boolean;
  /* factor for the damage to bosses */
  boss?: number;
}

/* A piece of something broken, only for looks */
export interface Bit extends Moving {
  k?: string;
  c: string;
  g: number;
  drag: number;
  s: number;
  r: number;
  spin: number;
  of?: string;
  gray?: boolean;
  i?: number;
  j?: number;
  cells?: number;
  face?: number;
}

export interface Chair extends Moving {
  d: number;
  b: number;
  gain: number;
  evo: boolean;
  r: number;
  size: number;
  rot: number;
  h: Map<Foe, number>;
}
export interface Briefcase extends Timed {
  a: number;
  d: number;
  reach: number;
  r: number;
  size: number;
  evo: boolean;
  back: boolean;
  caught?: boolean;
  rot: number;
  h: Map<Foe, number>;
}
export interface Gust extends Point {
  a: number;
  d: number;
  R: number;
  push: number;
  evo: boolean;
  freeze: number;
  r: number;
  h: Set<Foe>;
  first: boolean;
}
export interface Duck extends Point {
  cd: number;
  look: number;
  quack: number;
  walk: number;
  fx: number;
  e: Foe | null;
  R?: number;
}
export interface Companion extends Point {
  path: Point[];
  walk: number;
  idle: number;
  fx: number;
}
export interface Swing extends Timed {
  a: number;
  d: number;
  R: number;
  push: number;
  evo: boolean;
  half: number;
  dir: number;
  h: Set<Foe>;
}
export interface Bell extends Timed {
  r: number;
  from: Point;
  d: number;
  R: number;
  evo: boolean;
  fly: number;
  left: number;
  pop: number;
}
/* typed: letters in the current line, n: letters so far, wait: seconds until it is ready after being put down,
   turn: direction of the end of the paper strip, copy: every letter flies twice in this line */
export interface Typewriter extends Body {
  cd: number;
  wait: number;
  typed: number;
  n: number;
  turn: number;
  copy: boolean;
}
export interface Note extends Moving {
  k: string;
  d: number;
  R: number;
  spread: boolean;
  last: boolean;
  fuse: number;
  from: Foe | null;
  rot: number;
  /* whom it sticks to and where */
  e: Foe | null;
  u?: number;
  v?: number;
  pop: number;
  gone?: boolean;
}
export interface RubberBand extends Timed {
  /* null once there is nobody left to jump to */
  e: Foe | null;
  d: number;
  j: number;
  h: Foe[];
  px: number;
  py: number;
  rot: number;
}
export interface Plant extends Timed {
  r: number;
  R: number;
  d: number;
  tick: number;
  targets: number;
  evo: boolean;
  bite: number;
  born: number;
  b?: [number, number][];
}
export interface Wave extends Body {
  R: number;
  d: number;
  h: Set<Foe>;
  wait?: number;
}

/* Something to walk around. x is its middle, y the bottom edge, w half the width, h the depth. */
export interface Block extends Point {
  w: number;
  h: number;
  gate?: boolean;
  upright?: boolean;
}

export interface OfficeEvent {
  k: EventId;
  t: number;
  /* its whole duration */
  n: number;
  beep: number;
  hits: number;
}

/* What the boss wants and what it brings, see src/data/requests.ts */
export interface RequestValues {
  t: number;
  reward: 'note' | 'lunch' | 'pay' | 'shuffles';
  crowd?: number;
  speed?: number;
  load?: number;
  noRoll?: boolean;
  strict?: boolean;
  dm?: number;
  elite?: boolean;
}

/* A request from the first ring until it is over. t: seconds left of the ringing or the task, n: all of them */
export interface CurrentRequest {
  k: RequestId;
  status: 'ringing' | 'asking' | 'running';
  t: number;
  n: number;
  /* hits taken before it started */
  hits: number;
  foe?: Foe;
}

export interface CurrentGoal extends Goal {
  status: 'open' | 'done' | 'failed';
  settled: boolean;
}

export interface Marathon {
  beaten: number;
  wait: number;
  moved: boolean;
  ride?: boolean;
}

export interface Week {
  /* 0 is Monday */
  day: number;
  /* game.T at which the day began */
  from: number;
  /* floors and bosses of all days so far, including today */
  places: PlaceId[];
  bosses: FoeId[];
  /* Has the boss of today come? */
  arrived: boolean;
  /* seconds until the choice of the next floor, null while the day is still going */
  wait: number | null;
  /* pay for the days before and the work it was for, see src/game/pay.ts */
  pay: number;
  settled: number;
  calls: Game['calls'];
}

/* State of the current run, its values are explained in src/state.ts */
export interface Game {
  state: Screen;
  settingsFrom: Screen;
  rankingFrom: Screen;
  legalFrom: Screen;
  outdated: boolean;
  credits: { t: number; star: CharacterId; then: () => void } | null;
  T: number;
  p: Player;
  foes: Foe[];
  shots: Shot[];
  bad: BadShot[];
  pools: Pool[];
  gems: Gem[];
  bits: Bit[];
  flares: (Timed & { k: string; n: number; weapon?: WeaponId; stamped?: boolean })[];
  muzzles: { k: WeaponId; angles: number[]; t: number; n: number }[];
  texts: (Timed & { s: number | string; c: string; z: number })[];
  waves: Wave[];
  chairs: Chair[];
  cases: Briefcase[];
  gusts: Gust[];
  ducks: Duck[];
  companion: Companion | null;
  ink: (Timed & { r: number; n: number; used: boolean })[];
  fills: { points: Point[]; t: number }[];
  swings: Swing[];
  wet: (Timed & { r: number; n: number })[];
  bells: Bell[];
  typewriters: Typewriter[];
  /* strip of the teleprinter and carriages that just returned */
  paper: (Timed & { a: number })[];
  plings: (Timed & { R: number })[];
  /* waiting area of the receptionist, and where the developer has been lately, see src/game/ability.ts */
  lounge: Point | null;
  past: (Point & { hp: number; T: number })[];
  /* marked by the project manager, path of the eraser with everyone already hit, wet floor of the cleaner */
  priority: Foe | null;
  eraser: (Point & { a: number; h: Set<Foe> }) | null;
  slick: Point | null;
  /* what the last seminars leave behind: path of the eraser, copy of the developer, weapons to choose from */
  strip: (Point & { a: number; t: number }) | null;
  decoy: Point | null;
  samples: { list: WeaponId[]; level: number } | null;
  /* draws the weapon from the sample case */
  sampleRandom: () => number;
  splashes: Timed[];
  beams: { a: number; d: number; R: number; width: number }[];
  notes: Note[];
  boss: Foe | null;
  surge: {
    by: Foe;
    from: number;
    cables: Cable[];
  } | null;
  swap: { by: Foe; warn: number; t: number } | null;
  clouds: (Timed & { by: Foe })[];
  treats: (Timed & { r: number })[];
  tapes: (Timed & { w: number; h: number; upright: boolean; warn: number })[];
  soup: (Timed & { r: number; n: number; water: boolean })[];
  ladles: Timed[];
  surf: (Body & { a: number; spilt?: boolean; hit?: boolean })[];
  brews: (Timed & { from: Point })[];
  question:
    (Timed & { by: Foe; i: number; fields: Point[]; right: number; passed?: boolean }) | null;
  arms: (Timed & { a: number; ph: number; hit?: boolean })[];
  cans: (Moving & { bounces: number; look: number; hits: Set<Foe> })[];
  crates: Timed[];
  charts: (Timed & { r: number; i: number; n: number })[];
  towed: (Timed & { look: number })[];
  strikes: { k: 'pen' | 'course'; points: [number, number][]; t: number; hit?: boolean }[];
  lanes: Lane[];
  fragile: (Timed & { a: number })[];
  scan: Scan | null;
  walls: (Timed & { side: number; gap: number; left: number; hits: Set<Foe> })[];
  bars: Timed[];
  deadline: Timed | null;
  topples: (Timed & { a: number })[];
  lanterns: (Timed & { by: Foe; a: number })[];
  lamps: (Timed & { on: number })[];
  blocks: Block[];
  wreck: (Point & { dir: number }) | null;
  gate: (Timed & { by: Foe; open: number | null; coin: number; n: number }) | null;
  coins: Timed[];
  clamps: (Timed & { from: Point })[];
  tows: (Timed & { dir: number; hit?: boolean })[];
  noStopping: { t: number; still: number } | null;
  skids: Skid[];
  convoy: Convoy | null;
  strays: (Timed & { dir: number })[];
  kills: number;
  audited: number;
  extended: number;
  pulse: number;
  countedKills: number;
  /* damage dealt by weapons, bosses and floors */
  dealt: Record<string, number>;
  hour: number;
  spawnT: number;
  rushT: number;
  shake: number;
  slowT: number;
  won: boolean;
  wonAt: number | null;
  winT: number;
  bands: RubberBand[];
  plants: Plant[];
  litter: (Timed & { rot: number })[];
  killTimes: number[];
  newAchievements: AchievementId[];
  newCharacters: CharacterId[];
  seen: Partial<Record<FoeId, number>>;
  lastSpawn: Partial<Record<FoeId, number>>;
  msgQ: string[];
  ev: OfficeEvent | null;
  cake:
    (Timed & { hp: number; foe?: number; eaten?: number; heal?: number; found?: boolean }) | null;
  /* what the character is saying, n: which of the lines. Negative times are the wait before it. */
  quip: { k: QuipId; n: number; t: number } | null;
  quipLast: Partial<Record<QuipId | 'win', number>>;
  quipNext: number;
  quipLow: boolean;
  find: (Timed & { k: MaterialId; n: number; held: number; inside?: boolean }) | null;
  findCount: number;
  fallen: (Point & { role: FoeId | 'elite' })[];
  bossFinds: BossRole[];
  collected: Partial<Record<MaterialId, number>>;
  evT: number;
  bag: EventId[];
  calls: { k: RequestId; t: number; last: number }[];
  request: CurrentRequest | null;
  tips: number;
  /* requests of the boss accepted in this run */
  accepted: number;
  bonus: number;
  paid: number;
  saved: number;
  recorded: boolean;
  character: Character;
  characterId: CharacterId;
  day: DayType;
  place: PlaceId;
  variant: VariantId | '';
  tier: number;
  seminar: number;
  special: Partial<Record<WeaponId | 'flash', number>>;
  alternate: Partial<Record<FoeId, boolean>>;
  stress: number;
  /* seconds until the next elite enemy, set when a run starts */
  eliteT?: number;
  dailyRun: Shift | null;
  marathon: Marathon | null;
  week: Week | null;
  goal: CurrentGoal | null;
  offerCount: number;
  rerollCount: number;
  eventRandom: () => number;
  rolls: number;
  vetoes: number;
  banned: (WeaponId | GearId)[];
  lockT: number;
  /* finger that steers. dpad: on the on-screen D-pad instead of dragging anywhere */
  stick: { id: number; x: number; y: number; dx: number; dy: number; dpad: boolean } | null;
  rollPress: number;
  /* steers instead of a player in the tests */
  bot: ((() => [number, number]) & { manual?: boolean }) | null;
  hudT: number;
}
