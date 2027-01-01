/* Fast checks of the game rules: node tests/check.ts */
import assert from 'node:assert';
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import load from './environment.ts';
import type { OfferId } from '../src/ui/offers.ts';
import type { StatField } from '../src/ui/stats.ts';
import type {
  AchievementId,
  BossRole,
  Camera,
  Career,
  CharacterId,
  Firm,
  Foe,
  FoeId,
  Game,
  GearId,
  Goal,
  GoalId,
  Hook,
  PlaceId,
  Look,
  LookId,
  Player,
  Race,
  RequestId,
  Shift,
  Variant,
  VariantId,
  WeaponField,
  WeaponId,
} from '../src/types.ts';
import { judge } from './difficulty.ts';
import { TARGETS } from './targets.ts';

/* Whole workdays take the longest. They therefore run at the same time in processes of their own,
   while the other checks run here. */
const days = [
  ['office', 'de'],
  ['server', 'en'],
  ['canteen', 'es'],
  ['mailroom', 'fr'],
  ['archive', 'en'],
  ['executive', 'en'],
  ['carpark', 'de'],
].map(
  (options) =>
    new Promise<{ error: string | null }>((ok) =>
      execFile(
        process.execPath,
        [path.join(import.meta.dirname, 'day.ts'), ...options],
        (e, _, output) => ok({ error: e && `${options.join(', ')}: ${output || e.message}` }),
      ),
    ),
);

type Direction = [number, number];
/* for pictures that need nothing but the canvas */
type Drawing = (c: CanvasRenderingContext2D | null) => void;
type Soup = Game['soup'][number];
type Clamp = Game['clamps'][number];
type Pool = Game['pools'][number];
type Stick = NonNullable<Game['stick']>;

/* A complete save */
const SAVE: Career = {
  money: 321,
  defeated: {
    office: { note: 120, printer: 2 },
    server: { error: 7 },
    canteen: {},
    mailroom: {},
    archive: {},
    executive: {},
    carpark: {},
  },
  upgrades: {
    cushion: 4,
    insoles: 3,
    glasses: 6,
    council: 1,
    raise: 4,
    sicknote: 1,
    veto: 0,
    thermos: 0,
    nametag: 0,
    regular: 0,
    flextime: 0,
    course: 0,
    protection: 0,
    vouchers: 0,
    penny: 0,
    emphasis: 0,
    rhetoric: 0,
    extension: 0,
    requisition: 0,
    elbows: 0,
    floorplan: 0,
    binder: 0,
  },
  owned: ['hero', 'intern', 'janitor', 'it'],
  character: 'janitor',
  day: 1,
  maxDay: 2,
  stress: 3,
  maxStress: { office: 4 },
  achievements: [
    'noon',
    'crowd',
    'promoted',
    'meeting',
    'manager',
    'paperjam',
    'greenthumb',
    'smokebreak',
    'cake',
    'paperless',
    'triple',
    'worktorule',
    'quarter',
    'team',
  ],
  winners: ['hero', 'intern'],
  wins: { hero: { stress: 2, days: [0, 1] } },
  place: 'server',
  looks: { owned: [], outfit: '', floors: {}, companion: '', chair: '', gilding: '', title: '' },
  variants: { owned: ['plier'], chosen: { stapler: 'plier' } },
  materials: { clips: 12, goldstamp: 1 },
  trader: { clips: 2 },
  tiers: { stapler: 2 },
  seminars: { hero: 3, barista: 1 },
  leftAtHome: ['mugs', 'spill'],
  goal: null,
  rounds: [],
  shift: { d: '2026-12-25', p: 1234, n: 2, run: { t: 200, k: 321, won: false, n: 1 } },
  marathon: {
    stress: 2,
    unlocked: 3,
    best: { 0: { beaten: 7, t: 187.5 }, 2: { beaten: 1, t: 9 } },
  },
  week: { days: 3, pay: 640 },
  alternate: { coffeemaker: true },
  promoted: ['stapler', 'mugs'],
  variantWins: ['plier'],
  shifts: ['2026-12-24', '2026-12-25'],
};
const SAVE_KEY = 'cubicle-survivors-career';

const storage: Record<string, string> = {};
const test = await load(undefined, storage);
const { NEAR, PHONE, field, resize, vis } = await import('../src/canvas.ts');
const { isUnlocked, loadCareer } = await import('../src/save.ts');
const { LANGUAGES, preferredLanguage, setLanguage, shortNumber, texts } =
  await import('../src/i18n.ts');
const { dpadDirection } = await import('../src/input.ts');
const { loadSettings, settings, EFFECT_LEVELS } = await import('../src/settings.ts');
const { nextLine, quip, updateQuips } = await import('../src/game/quips.ts');
const { QUIP, QUIPS } = await import('../src/data/quips.ts');
const { conditions } = await import('../src/leaderboard.ts');
const { checkConditions, checkName } = await import('../server/rules.js');
const { CLOSING, dailyPoints } = await import('../src/game/points.js');
const { HIGHLIGHT, KINDS, entryHtml, highlights, newer, parseChangelog } =
  await import('../src/changelog.ts');
const { TEXTS, hasReason, newEntries, reminder } =
  await import('../scripts/check-website-texts.ts');
const {
  BASE,
  clockTime,
  dayTime,
  demand,
  bossFactor,
  critChance,
  critDamage,
  durationFactor,
  game,
  stressFactor,
  healing,
  mulC,
  mulD,
  pushFactor,
  rangeFactor,
  workTime,
  clearRoom,
} = await import('../src/state.ts');
const { rollPause } = await import('../src/game/roll.ts');
const { traits } = await import('../src/ui/traits.ts');
const { explain, promotionHint, slots } = await import('../src/ui/equipment.ts');
const { weaponValues, weaponRows } = await import('../src/ui/weapon-stats.ts');
const { STATS, currentBonuses, explainStat, sources, statTable, valueOf } =
  await import('../src/ui/stats.ts');
const { weaponChanges, variantChanges, tierBonuses } = await import('../src/ui/traits.ts');
const { MATCHING_GEAR, MAXED_GEAR } = await import('../src/ui/offers.ts');
const { shareText } = await import('../src/ui/result.ts');
const WEAPONS = await import('../src/data/weapons.ts');
const CAREER = await import('../src/data/career.ts');
const DAYS = await import('../src/data/days.ts');
const { clock } = await import('../src/util.ts');
const { MARATHON, WEEK } = DAYS;
const {
  enterBoss,
  gem: dropGem,
  spawn,
  hit: hitWith,
  hurt,
  rim,
  shielded,
  target,
  RUSH_KILLS,
  shoot,
} = await import('../src/game/combat.ts');
/* most checks do not care which weapon hits */
const hit = hitWith as (e: Foe, d: number, src?: string, kx?: number, ky?: number) => void;
const { heard } = await import('../src/game/bell.ts');
const { MARATHON_BOSSES, bossAt, bossRole, daySection } = await import('../src/game/schedule.ts');
const { liftDoors } = await import('../src/game/marathon.ts');
const { wage } = await import('../src/game/pay.ts');
const {
  chosenDrawing,
  chosenVariant,
  pickVariant,
  variantId,
  variantOf,
  weaponDrawing,
  weaponLevel,
  weaponPause,
} = await import('../src/game/variants.ts');
const { homeLimit, leftAtHome, togglePacked } = await import('../src/game/packing.ts');
const { afflict } = await import('../src/game/status.ts');
const { fire } = await import('../src/game/attacks.ts');
const { PROMOTION, SLOW, promote, shatter, slowed, updateBits } =
  await import('../src/game/debris.ts');
const { daylight, WINDOWLESS } = await import('../src/graphics/daylight.ts');
const { DEBRIS } = await import('../src/data/debris.ts');
const { SURGE } = await import('../src/game/map.ts');
const { TRAY, LADLE, SURF, trayAt, inGap } = await import('../src/game/canteen.ts');
const { maxStress, maxMarathonStress, currentStress, drawback, stressStatus } =
  await import('../src/game/stress.ts');
const { ask, inCoffee, inField, jetAngle } = await import('../src/game/office-bosses.ts');
const { STEAM, underMachine } = await import('../src/game/canteen-bosses.ts');
const { props, onMarble, MARBLE, CS, BELT, beltAt, LAMPS, SHELF, readingRoom, solid } =
  await import('../src/game/map.ts');
const { furnitureAt, laneRow, onLane, LANE, BAY } = await import('../src/game/map.ts');
const { DOOR } = await import('../src/game/executive.ts');
const { underShelf } = await import('../src/game/archive.ts');
const { startDeadline, startWall } = await import('../src/game/archive-bosses.ts');
const { CHUTE, STRAY, chuteWait } = await import('../src/game/mailroom.ts');
const { TRAFFIC, barrierState, barrierX, carsAround, carsOn, convoyLanes, flashCones, inCone } =
  await import('../src/game/carpark.ts');
const { gateArms, hookTip, SIDES } = await import('../src/game/carpark-bosses.ts');
const { inSoup } = await import('../src/game/canteen.ts');
const { SWAP, underArm } = await import('../src/game/server-bosses.ts');
const {
  FOE,
  THEFT,
  COPY,
  SNEEZE,
  GAZE,
  REPORT,
  RACE,
  COUNCIL,
  TREAT,
  TAPE,
  JUMP,
  VIRUS,
  QUEUE,
  BOARD,
  GOLF,
  SHRED,
  COFFEE,
  APPRAISAL,
  MOTH,
  TANGLE,
  VENDING,
  FORKLIFT,
  CONSULTANCY,
  WRECKER,
  ARCHIVIST,
  PRIVACY,
  ROLLSHELF,
  COMPANY_CAR,
  PAYSTATION,
  ATTENDANT,
  SORTER,
  TUBE,
  DOG,
} = await import('../src/data/foes.ts');
const { earn } = await import('../src/game/messages.ts');
const { GOLD, LOOKS, MEMENTOS } = await import('../src/data/looks.ts');
const {
  pickLook,
  currentLook,
  ownsLook,
  lookFrom,
  ownsMemento,
  rollingChair,
  isGolden,
  hasGoldenShots,
  weaponTint,
  shotTint,
  shotDrawing,
  shotColor,
} = await import('../src/game/looks.ts');
const { FOLLOW, companionWaits, updateCompanion } = await import('../src/game/companion.ts');
const { MATERIALS, FIND, FINDS, SPECIALS, TIERS, TIER_MATERIALS, TRADER } =
  await import('../src/data/materials.ts');
const { isDazzling, mugReach, special } = await import('../src/game/specials.ts');
const { RING_HALF, ringAngles, ringGaps, spawnElite, updateOverload } =
  await import('../src/game/overload.ts');
const { boughtTier, buyTier, tierPrice } = await import('../src/game/tiers.ts');
const { findPlace } = await import('../src/game/materials.ts');
const { buyMaterial, materialPrice } = await import('../src/game/trader.ts');
const { GOALS, STAKES } = await import('../src/data/goals.ts');
const { musicPlays, silenced } = await import('../src/sound.ts');
const { CREDITS_TRACK, MUSIC } = await import('../src/data/music.ts');
const { CREDITED, CREDITS, runCredits } = await import('../src/ui/credits.ts');
const { carAt, gateAt, GATE_AT } = await import('../src/graphics/drive.ts');
const { notesAt, playlist, readBar, shuffle, trackLength } = await import('../src/music.ts');
const { recordWeek, statistics } = await import('../src/game/statistics.ts');
const { checkValues, progress } = await import('../src/game/milestones.ts');
const { foesOf } = await import('../src/game/defeated.ts');
const { foeName, foeText } = await import('../src/ui/foes.ts');
const { ROUND_LIMIT, MIN_TIME } = await import('../src/data/statistics.ts');
const { CALLS, REQUESTS, REWARD, RINGING } = await import('../src/data/requests.ts');
const { answerRequest } = await import('../src/game/requests.ts');
const { requestPay } = await import('../src/game/request-texts.ts');
const { goalLimit, goalText } = await import('../src/game/goals.ts');
const { earned: earnedText } = await import('../src/game/messages.ts');
const { PAINT_MEMENTO } = await import('../src/graphics/mementos.ts');
const { OUTFITS } = await import('../src/graphics/outfits.ts');
const { BADGES, SIGNS } = await import('../src/graphics/badges.ts');
const { STRESS_CARDS } = await import('../src/graphics/stress-cards.ts');
const { GOAL_ICONS } = await import('../src/ui/tiles.ts');
const { ABILITIES, abilityNumber, abilityOf } = await import('../src/data/abilities.ts');
const { BETTER, SEMINARS, SPECIAL } = await import('../src/data/seminars.ts');
const { abilityAt, buySeminar, improvement, mastered } = await import('../src/game/seminars.ts');
const { slammed } = await import('../src/game/ability.ts');
const { work } = await import('../src/game/pay.ts');
const { ART } = await import('../src/graphics/art.ts');
const { PORTRAITS, moodOf, paintPortrait } = await import('../src/graphics/portraits.ts');
const { sceneStep } = await import('../src/graphics/stress-scene.ts');
const { characterPicture } = await import('../src/ui/character-picture.ts');
const { hasPortrait, paintBoss } = await import('../src/graphics/boss-portraits.ts');
const { draw } = await import('../src/graphics/render.ts');
const { FAST, arrows, setDisplays } = await import('../src/graphics/arrows.ts');
const { titleCast } = await import('../src/graphics/title.ts');
const { findEyes } = await import('../src/graphics/primitives.ts');
const { STEPS, blinks, frameAt, framePose, posed } = await import('../src/graphics/motion.ts');

/* Loads the save as if only these entries were in browser storage. */
const loadSave = (entries: Record<string, string>) => {
  for (const k in storage) delete storage[k];
  Object.assign(storage, entries);
  return loadCareer();
};

/* Structure of a text tree: all paths with the type of entry, for functions with the number of values */
const outline = (o: unknown, path = ''): string[] =>
  typeof o === 'object'
    ? Object.keys(o!).flatMap((k) => outline((o as Record<string, unknown>)[k], path + '/' + k))
    : [path + ' ' + typeof o + (typeof o === 'function' ? o.length : o === '' ? ' empty' : '')];

const day = (j: number, m: number, t: number) => test.dailyShift(new Date(j, m - 1, t));
const offersFor = (shift?: Shift | null) => {
  const idle = (): Direction => [0, 0];
  idle.manual = true;
  test.bot(idle);
  test.reset(shift);
  const p = test.s.p,
    list = [];
  p.hp = p.mh = 1e6;
  for (let i = 0; i < 6; i++) {
    p.xp = p.need;
    test.update(1 / 30);
    assert.strictEqual(test.s.state, 'level');
    list.push(test.deal.map((o) => o.k).join('/'));
    test.choose(0);
  }
  return list.join(' | ');
};
const maxHealth = (upgrades: Career['upgrades'], shift?: Shift | null) => {
  Object.assign(test.S, { character: 'hero', day: 0, place: 'office', achievements: [], upgrades });
  test.reset(shift);
  return test.s.p.mh;
};

const step = () => test.update(1 / 30);
/* A single boss next to the player, without weapons, reinforcements and events */
const fight = (k: FoeId, place = 'server') => {
  Object.assign(test.S, { character: 'hero', day: 0, place, upgrades: {} });
  test.bot(null);
  test.reset();
  Object.assign(game, { hour: 0, spawnT: 1e6, rushT: 1e6, evT: 1e6, calls: [] });
  const { p } = game;
  p.hp = p.mh = 1e6;
  p.w = {};
  return { p, boss: (game.boss = spawn(k, 200, 0)) };
};
/* As if it were the turn of the second one of every two bosses that alternate */
const SECOND = Object.fromEntries(
  Object.values(DAYS.PLACES).flatMap(({ alternates = {} }) =>
    Object.values(alternates).map((k) => [k, true]),
  ),
);
/* A run with this character and their starting weapon, without reinforcements and events. options changes the save. */
const startAs = (character: CharacterId, options?: Partial<Career>, shift?: Shift | null) => {
  const idle = (): Direction => [0, 0];
  idle.manual = true;
  test.bot(idle);
  Object.assign(test.S, {
    character,
    day: 0,
    place: 'office',
    upgrades: {},
    achievements: [],
    seminars: {},
  });
  Object.assign(test.S, options);
  test.reset(shift);
  game.spawnT = game.rushT = game.evT = 1e9;
  game.calls = [];
  game.hour = 0;
  return game.p;
};
/* A run in which nothing happens by itself: no weapons either. */
const startIdle = () => {
  startAs('hero');
  game.p.w = {};
  game.p.hp = game.p.mh = 1e9;
  game.p.need = 1e9;
  return game.p;
};
const run = (seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) {
    /* the time stays in the first hour, so that no boss appears */
    game.T = Math.min(game.T, 50);
    test.update(1 / 30);
  }
};

/* For the effects of the highest tier: starts with the character of a weapon, which only shoots when told to */
const mastery = () => ({
  master(weapon: WeaponId) {
    const [character] = Object.entries(CAREER.CHARACTERS).find(([, o]) => o.w === weapon)!;
    test.S.tiers = { [weapon]: TIERS.length };
    const p = startAs(character);
    Object.assign(p, { inv: 1e9, need: 1e9 });
    p.cd[weapon] = ['briefcase', 'rubberband'].includes(weapon) ? 0 : 1e6;
    return p;
  },
  foe: (k: FoeId, x: number, y = 0) =>
    Object.assign(spawn(k, x, y), { hp: 1e6, mh: 1e6, act: 1e6, v: 0 }),
  damage(e: Foe, action: () => void) {
    const before = e.hp;
    action();
    return before - e.hp;
  },
});

/* The boss is on the phone about this, waiting for an answer. Nothing else happens. */
const callAbout = (k: RequestId) => {
  const p = startIdle();
  p.mh = 100;
  p.hp = 50;
  game.calls = [{ k, t: 0, last: 100 }];
  for (let i = 0; i < 30 * (RINGING + 1) && test.s.state === 'play'; i++) step();
  assert.strictEqual(test.s.state, 'call');
  return p;
};

/* A run with a character who has completed all seminars. Nothing else happens. */
const expert = (character: CharacterId) => {
  const p = startAs(character, { seminars: { [character]: SEMINARS.p.length } });
  return Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
};
/* An enemy that only stands there */
const dummy = (x: number, y = 0) =>
  Object.assign(spawn('binder', x, y), { hp: 1e6, mh: 1e6, act: 1e6, v: 0 });

const CHECKS = {
  'Save: a stored save is loaded unchanged'() {
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: JSON.stringify(SAVE) }), SAVE);
  },
  'Save: broken saves do not prevent the start, usable parts are kept'() {
    const fresh = loadSave({});
    for (const broken of ['', '{', 'null', '7', '[]'])
      assert.deepStrictEqual({ ...loadSave({ [SAVE_KEY]: broken }), upgrades: {} }, fresh, broken);
    const mixed = { money: 5, owned: 7, upgrades: { cushion: 99 }, shift: { d: '2026-12-25' } },
      loaded = loadSave({ [SAVE_KEY]: JSON.stringify(mixed) });
    assert.deepStrictEqual([loaded.money, loaded.upgrades.cushion, loaded.shift], [5, 10, null]);
  },
  'Weapons: office chair and mass email are only offered after their task'() {
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    /* Everything that occurs in 150 offers */
    const offered = (achievements: AchievementId[], shift?: Shift | null) => {
      const found = new Set();
      for (let i = 0; i < 150; i++) {
        test.S.achievements = [...achievements];
        test.reset(shift && { ...shift, d: shift.d + i });
        test.s.p.xp = test.s.p.need;
        test.update(1 / 30);
        for (const o of test.deal) found.add(o.k);
      }
      return ['chair', 'mail', 'sneakers', 'magnet'].filter((k) => found.has(k));
    };
    assert.deepStrictEqual(offered([]), ['sneakers', 'magnet']);
    assert.deepStrictEqual(offered(['crowd']), ['chair', 'sneakers', 'magnet']);
    assert.deepStrictEqual(offered(['meeting']), ['mail', 'sneakers', 'magnet']);
    assert.strictEqual(offered([], day(2027, 3, 3)).length, 4);
  },
  'Weapons: 300 enemies in one run and defeating the meeting unlock them'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', achievements: [] });
    test.reset();
    const defeat = (k: FoeId) => hit(spawn(k, 900, 900), 1e9);
    for (let i = 0; i < 299; i++) defeat('note');
    assert.deepStrictEqual(test.S.achievements, []);
    defeat('note');
    assert.deepStrictEqual(test.S.achievements, ['crowd']);
    defeat('meeting');
    assert.deepStrictEqual(test.S.achievements, ['crowd', 'meeting']);
  },
  'Achievements: every boss has exactly one of its own, on every floor and in the marathon'() {
    const own = (k: FoeId) =>
      Object.keys(CAREER.ACHIEVEMENTS).filter((id) => CAREER.ACHIEVEMENTS[id].boss === k);
    const floors = Object.values(DAYS.PLACES),
      final = floors.map((o) => o.bosses?.manager || 'manager');
    for (const { k, place } of MARATHON_BOSSES) {
      assert.strictEqual(own(k).length, final.includes(k) ? 0 : 1, k);
      if (final.includes(k)) continue;
      const { boss } = fight(k, place);
      test.S.achievements = [];
      game.p.hits++;
      const { money } = test.S,
        [id] = own(k);
      hit(boss, 1e9);
      /* the consultants part first, and one of them alone does not count */
      if (k === 'consultancy') {
        step();
        assert.deepStrictEqual(test.S.achievements, []);
        hit(boss.firm!.members[0]!, 1e9);
        assert.deepStrictEqual(test.S.achievements, []);
        hit(boss.firm!.members[1]!, 1e9);
      }
      assert.deepStrictEqual(test.S.achievements, [id]);
      assert.strictEqual(test.S.money - money, CAREER.ACHIEVEMENTS[id!].g || 0);
    }
    assert.strictEqual(new Set(floors.map((o) => o.achievement)).size, floors.length);
  },
  'Bosses: whoever comes at 12:00 counts for getting past them without a hit'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'server', achievements: [] });
    test.reset();
    const cabinet = spawn('cabinet', 900, 900);
    test.s.p.hits++;
    hit(cabinet, 1e9);
    assert.deepStrictEqual(test.S.achievements, ['cabinet']);
    hit(spawn('cabinet', 900, 900), 1e9);
    assert.deepStrictEqual(test.S.achievements, ['cabinet', 'paperless']);
    hit(spawn('hacker', 900, 900), 1e9);
    assert.deepStrictEqual(test.S.achievements, ['cabinet', 'paperless', 'hacker']);
  },
  'Server cabinet: its cables warn first and then hit, once defeated it switches them off'() {
    const { p, boss } = fight('cabinet');
    boss.v = 0;
    /* The player stands exactly on the cable that is aimed at them. */
    while (!test.s.surge) step();
    const { from } = test.s.surge;
    p.inv = 0;
    while (test.s.T < from + SURGE.warn - 0.1) step();
    assert.strictEqual(p.hits, 0);
    while (test.s.T < from + SURGE.warn + 0.2) step();
    assert.strictEqual(p.hits, 1);
    hit(boss, 1e9);
    assert.strictEqual(test.s.surge, null);
  },
  'Alternating bosses: every pair takes turns on its own, and only once one of the two has shown up'() {
    const boss = (role: BossRole, options?: Partial<Career>, shift?: Shift | null) => {
      startAs('hero', options, shift);
      const minute = +Object.keys(DAYS.BOSSES).find((m) => DAYS.BOSSES[+m] === role)!;
      game.T = minute * 60;
      step();
      return game.boss!.k;
    };
    const pairs = Object.entries(DAYS.PLACES).flatMap(([place, { bosses, alternates = {} }]) =>
      Object.entries(alternates).map(
        ([role, second]) => [place, role, bosses?.[role] || role, second] as const,
      ),
    );
    assert.deepStrictEqual(pairs, [
      ['office', 'printer', 'printer', 'coffeemaker'],
      ['office', 'meeting', 'meeting', 'appraisal'],
      ['server', 'printer', 'cabinet', 'tangle'],
      ['canteen', 'printer', 'dishwasher', 'vending'],
      ['mailroom', 'printer', 'tube', 'forklift'],
      ['archive', 'printer', 'rollshelf', 'moth'],
      ['executive', 'printer', 'shredder', 'consultancy'],
      ['carpark', 'printer', 'paystation', 'wrecker'],
    ]);
    test.S.alternate = {};
    for (const [place, role, first, second] of pairs) {
      assert.strictEqual(boss(role, { place }), first);
      /* a run that ends before a boss comes does not count */
      startAs('hero', { place });
      game.T = 170;
      step();
      assert.strictEqual(boss(role, { place }), second);
      assert.strictEqual(boss(role, { place }), first);
    }
    /* now it is the turn of the second one everywhere, no pair disturbs another */
    const all = Object.fromEntries(pairs.map(([, , , second]) => [second, true]));
    assert.deepStrictEqual(test.S.alternate, all);
    const load = (alternate: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ alternate }) }).alternate;
    for (const broken of ['x', true, null, 5, { coffeemaker: 'x', printer: true, x: true }])
      assert.deepStrictEqual(load(broken), {});
    assert.deepStrictEqual(load({ coffeemaker: false, tangle: true }), { tangle: true });
    assert.deepStrictEqual(load(all), all);
    /* the date alone decides in the daily shift, and it does not change whose turn it is */
    const met = new Set();
    for (let t = 1; t <= 31; t++) {
      const shift: Shift = { ...day(2027, 1, t), place: 'office' },
        [first, second] = [true, false].map((due) => {
          const turns = { coffeemaker: due, appraisal: due };
          test.S.alternate = { ...turns };
          const both = (['printer', 'meeting'] as const)
            .map((role) => boss(role, {}, shift))
            .join(' ');
          assert.deepStrictEqual(test.S.alternate, turns);
          return both;
        });
      assert.strictEqual(first, second);
      met.add(first);
    }
    assert.deepStrictEqual([...met].sort(), [
      'coffeemaker appraisal',
      'coffeemaker meeting',
      'printer appraisal',
      'printer meeting',
    ]);
    test.S.alternate = {};
  },
  'Appraisal: only whoever stands in the field with the right answer in time gets away, and it is left speechless'() {
    const { question, speechless } = APPRAISAL;
    for (const place of ['right', 'wrong', 'none'] as const) {
      const { p, boss } = fight('appraisal', 'office');
      Object.assign(boss, { x: 0, y: -400, act: 0 });
      step();
      const q = game.question,
        right = q!.fields[q!.right],
        wrong = q!.fields[1 - q!.right],
        foes = [right, wrong].map((o) => Object.assign(spawn('binder', o!.x, o!.y), { v: 0 })),
        health = foes.map((e) => e.hp);
      if (place !== 'none') Object.assign(p, place === 'right' ? right : wrong);
      p.inv = question.warn - 0.2;
      run(question.warn - 0.1);
      assert.deepStrictEqual([boss.x, boss.y], [0, -400], 'stands still while it waits');
      Object.assign(p, { inv: 0, hits: 0 });
      /* next to the player, so that they don't hurt */
      for (const [i, o] of [right, wrong].entries())
        Object.assign(foes[i]!, { x: o!.x + 55, y: o!.y });
      p.hp = 1e6;
      run(0.15);
      assert.strictEqual((boss.tired || 0) > 0, place === 'right');
      assert.strictEqual(p.hp <= 1e6 - question.dm, place !== 'right', place);
      /* the right answer also gets rid of whoever is close */
      assert.strictEqual(foes[0]!.hp < health[0]!, place === 'right');
      assert(foes[1]!.hp < health[1]!);
      run(question.last);
      assert.strictEqual(game.question, null);
      if (place !== 'right') continue;
      const loss = () => {
        const before = boss.hp;
        for (let i = 0; i < 300; i++) hit(boss, 1);
        return before - boss.hp;
      };
      const more = loss();
      run(speechless);
      assert(!((boss.tired || 0) > 0));
      assert(Math.abs(more / loss() - DOG.tired.dm) < 0.15);
    }
  },
  'Appraisal: both fields can be reached everywhere, even by the slowest character while slowed down'() {
    const { w, h, warn } = APPRAISAL.question,
      slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
    const { p, boss } = fight('appraisal', 'office');
    let asked = 0;
    for (let i = 0; i < 400; i++) {
      Object.assign(p, { x: ((i * 137) % 2300) - 1150, y: ((i * 211) % 1900) - 950 });
      solid(p);
      Object.assign(boss, { x: p.x + 90, y: p.y - 30 });
      const before = boss.asked;
      game.question = null;
      if (!ask(boss)) continue;
      asked++;
      assert.notStrictEqual(boss.asked, before);
      const [q, o] = game.question!.fields;
      assert(Math.abs(q!.x - o!.x) >= w * 2 || Math.abs(q!.y - o!.y) >= h * 2, 'they overlap');
      for (const f of [q, o]) {
        assert(!inField(f!, p), 'nobody is there already');
        assert(!solid({ x: f!.x, y: f!.y, r: p.r }));
        /* and a good second to read */
        assert(Math.hypot(f!.x - p.x, f!.y - p.y) - h < slowest * (warn - 1));
      }
    }
    assert(asked > 380, String(asked));
  },
  'Appraisal: questions, a fan and rings of marks take turns, and nothing is left once it is defeated'() {
    const { fan, ring } = APPRAISAL,
      { p, boss } = fight('appraisal', 'office');
    Object.assign(boss, { x: 300, y: 0, n: 1 });
    for (const { n, count, every } of [fan, ring]) {
      boss.act = 0;
      game.bad = [];
      p.inv = 9;
      const seen = new Set();
      for (let i = 0; i < 30 * (every * (count - 1) + 0.2); i++) {
        step();
        for (const b of game.bad) seen.add(b);
      }
      assert.strictEqual(seen.size, n * count);
    }
    boss.act = 0;
    step();
    assert(game.question);
    /* with stress a second one can be there, it throws marks in the meantime */
    const second = Object.assign(spawn('appraisal', -300, 0), { act: 0 }),
      { question } = game;
    step();
    assert.strictEqual(game.question, question);
    assert((second.volleys || 0) > 0);
    test.S.achievements = [];
    hit(boss, 1e9);
    assert.strictEqual(game.question, null);
    assert(test.S.achievements.includes('appraisal'));
    assert(!test.S.achievements.includes('meeting'));
  },
  'Coffee machine: counts as a boss of 12:00 and takes its puddles along'() {
    const { boss } = fight('coffeemaker', 'office');
    test.S.achievements = [];
    boss.act = 0;
    run(0.5);
    assert(game.brews.length > 0);
    hit(boss, 1e9);
    assert.strictEqual(game.brews.length, 0);
    assert.deepStrictEqual(test.S.achievements, ['coffeemaker', 'paperless']);
  },
  'Coffee machine: puddles warn first, stay hot for a while and also hit enemies where they land'() {
    const { puddle } = COFFEE,
      { p } = fight('coffeemaker', 'office');
    game.foes = [];
    const e = spawn('binder', 0, 0);
    e.v = 0;
    e.f = { ...e.f, dm: 0 };
    p.x = 300;
    game.brews = [{ x: 0, y: 0, t: puddle.warn, from: { x: 0, y: 0 } }];
    const { hp } = e;
    run(puddle.warn - 0.1);
    assert.strictEqual(e.hp, hp);
    run(0.2);
    assert(e.hp <= hp - puddle.foeDm);
    game.foes = [];
    const hits = (x: number) => {
      Object.assign(p, { x, y: 0, inv: 0 });
      const before = p.hits;
      step();
      return p.hits - before;
    };
    assert.strictEqual(hits(puddle.r + 30), 0);
    assert.strictEqual(hits(0), 1);
    p.x = 300;
    run(puddle.last);
    assert.strictEqual(hits(0), 0);
    assert(!inCoffee({ x: 0, y: 0 }, { x: 0, y: puddle.r, r: 0 }), 'flattened');
  },
  'Coffee machine: the steam jet warns, turns around once while it stands still, and has an end'() {
    const { jet } = COFFEE;
    for (const [x, hits] of [
      [jet.length - 60, 1],
      [jet.length + 40, 0],
    ]) {
      const { p, boss } = fight('coffeemaker', 'office');
      Object.assign(boss, { x: 0, y: 0, n: 1, act: 0 });
      p.x = x!;
      step();
      const { from } = boss.jet!;
      run(jet.warn - 0.1);
      assert.strictEqual(jetAngle(boss.jet!), from);
      assert.strictEqual(p.hits, 0);
      run(jet.last / 2);
      assert(Math.abs(jetAngle(boss.jet!) - from) > 2.5);
      assert.deepStrictEqual([boss.x, boss.y], [0, 0]);
      run(jet.last / 2 + 0.2);
      assert.strictEqual(boss.jet, null);
      assert.strictEqual(p.hits, hits);
    }
  },
  'Coffee machine: even the slowest character gets out of reach of the jet in time'() {
    const { jet } = COFFEE,
      slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)),
      { boss } = fight('coffeemaker', 'office'),
      /* from right next to the machine until the jet arrives */
      time = jet.warn + (jet.lead / (2 * Math.PI)) * jet.last;
    assert(boss.r + 13 + slowest * time > jet.length, String(slowest * time));
  },
  'Cable tangle: an arm warns first, ties up whoever stands on its line, and only a roll gets free sooner'() {
    const { arm } = TANGLE;
    for (const rolls of [false, true]) {
      const { p, boss } = fight('tangle');
      Object.assign(boss, { x: 0, y: 0, act: 1e6 });
      Object.assign(p, { x: 150, y: 0 });
      game.stick = { dx: 0, dy: 1 } as Stick;
      p.v = 0;
      game.arms = [{ x: 0, y: 0, a: 0, t: arm.warn, ph: 0 }];
      run(arm.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, 1);
      assert(p.tied > 0);
      p.v = 158;
      run(0.2);
      assert.strictEqual(p.y, 0, 'tied up');
      if (rolls) test.roll();
      run(0.2);
      assert.strictEqual(p.y > 20, rolls);
      run(arm.hold);
      assert(p.y > 20, 'free again');
      assert.strictEqual(p.hits, 1);
      game.stick = null;
    }
  },
  'Cable tangle: whoever is tied up is not hit by the next arm, and defeating it sets them free'() {
    const { arm } = TANGLE,
      { p, boss } = fight('tangle');
    Object.assign(boss, { x: 0, y: 0, act: 1e6 });
    Object.assign(p, { x: 150, y: 0 });
    test.S.achievements = [];
    game.arms = [0, 0.3, 0.6].map((t) => ({ x: 0, y: 0, a: 0, t: 0.1 + t, ph: 0 }));
    run(0.1 + 0.6 + 0.2);
    assert.strictEqual(p.hits, 1);
    game.arms = [{ x: 0, y: 0, a: 0, t: arm.warn, ph: 0 }];
    assert(p.tied > 0);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.arms.length, p.tied], [0, 0]);
    assert(test.S.achievements.includes('tangle'));
  },
  'Cable tangle: whips and stars take turns, and between the arms of a star there is room'() {
    const { arm, star, whip } = TANGLE,
      { p, boss } = fight('tangle');
    Object.assign(boss, { x: 0, y: 0, n: 0, act: 0 });
    p.x = 160;
    const count = (seconds: number) => {
      const seen = new Set<Game['arms'][number]>();
      for (let i = 0; i < seconds * 30; i++) {
        p.inv = 9;
        run(1 / 30);
        for (const q of game.arms) seen.add(q);
      }
      return [...seen];
    };
    assert.strictEqual(count(whip.count * whip.every).length, whip.count);
    boss.act = 0;
    game.arms = [];
    const arms = count(star.count * star.every);
    assert.strictEqual(arms.length, star.count * star.arms);
    /* the middle of a gap is safe from one star and on the line of the next */
    const [first, second] = [arms.slice(0, star.arms), arms.slice(star.arms)];
    for (const [i, q] of first.entries()) {
      const at = (d: number) => ({
        x: q.x + Math.cos(second[i]!.a) * d,
        y: q.y + Math.sin(second[i]!.a) * d,
      });
      assert(!first.some((o) => underArm(o, at(110), p.r * 0.5)));
      assert(second.some((o) => underArm(o, at(110), p.r * 0.5)));
    }
    /* even the slowest character gets off an arm in time */
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * 0.64 * arm.warn > arm.half + p.r * 0.5);
  },
  'On-screen D-pad: eight directions, always at full speed, and standing still in the middle'() {
    assert.deepStrictEqual(dpadDirection(5, -5), [0, 0]);
    const angle = ([x, y]: [number, number]) => Math.round((Math.atan2(y, x) * 180) / Math.PI);
    for (let a = -170; a <= 180; a += 10)
      for (const far of [20, 200]) {
        const rad = (a * Math.PI) / 180,
          [x, y] = dpadDirection(Math.cos(rad) * far, Math.sin(rad) * far),
          off = Math.abs(angle([x, y]) - a);
        assert(Math.abs(Math.hypot(x, y) - 1) < 1e-9);
        assert.strictEqual(Math.abs(angle([x, y]) % 45), 0);
        assert(Math.min(off, 360 - off) <= 22.5, a + ' degrees');
      }
  },
  'Hacker: announces the swapped controls, they also apply to the finger and end by themselves'() {
    const { p, boss } = fight('hacker');
    boss.n = 1;
    game.stick = { dx: 1, dy: 0 } as Stick;
    /* Does the player walk to the right with the finger? */
    const right = () => {
      const { x } = p;
      step();
      return p.x > x;
    };
    while (!test.s.swap) step();
    const start = test.s.T;
    while (right());
    const flipped = test.s.T;
    assert(Math.abs(flipped - start - SWAP.warn) < 0.1);
    while (!right());
    assert(Math.abs(test.s.T - flipped - SWAP.last) < 0.1);
    /* once defeated, the hacker gives the controls back immediately */
    boss.n = 1;
    boss.act = 0;
    while (right());
    hit(boss, 1e9);
    assert(right());
    game.stick = null;
  },
  'Hacker: only appears after the announcement, and exactly there'() {
    const { p, boss } = fight('hacker');
    while (!boss.port) step();
    const { x, y } = boss.port,
      before = boss.x;
    assert(Math.hypot(x - p.x, y - p.y) > boss.r + p.r + 50);
    for (let i = 0; i < 25; i++) step();
    assert(boss.port && Math.abs(boss.x - before) < 1);
    while (boss.port) step();
    assert(Math.hypot(boss.x - x, boss.y - y) < 10);
    assert.strictEqual(test.s.bad.filter((b) => b.k === 'bit').length, 18);
  },
  'Dodge roll: it leads out of an encirclement without damage and then recharges'() {
    const { ROLL } = DAYS;
    startAs('hero', { upgrades: {} });
    const { p } = game,
      heading = (): Direction => [0, 1];
    heading.manual = true;
    test.bot(heading);
    p.w = {};
    for (let i = 0; i < 12; i++)
      spawn('binder', Math.cos((i / 12) * 2 * Math.PI) * 60, Math.sin((i / 12) * 2 * Math.PI) * 60);
    const { x, y } = p;
    test.roll();
    step();
    assert(p.roll);
    while (p.roll) step();
    assert.strictEqual(p.hits, 0);
    const way = p.y - y;
    assert(Math.abs(p.x - x) < 1 && Math.abs(way - ROLL.way) < 25, `rolled ${way} pixels`);
    /* Nothing happens while recharging, after that it works again */
    game.foes = [];
    test.roll();
    step();
    assert.strictEqual(p.roll, null);
    p.mh = p.hp = 1e6;
    while (p.rollWait > 0) step();
    test.roll();
    step();
    assert(p.roll);
  },
  'Dodge roll: when standing still it goes in the last walking direction, furniture stops it'() {
    startAs('hero', { upgrades: {} });
    const { p } = game;
    p.dx = -1;
    p.dy = 0;
    test.roll();
    for (let i = 0; i < 5; i++) step();
    assert(p.x < -50);

    startAs('hero', { upgrades: {} });
    let desk;
    for (let i = 1; !desk; i++) desk = props(i, 0).find((q) => q.w > 40);
    Object.assign(game.p, { x: desk.x - desk.w - 40, y: desk.y - desk.h / 2, dx: 1, dy: 0 });
    test.roll();
    do test.update(0.05);
    while (game.p.roll);
    assert(game.p.x < desk.x);
  },
  'Dodge roll: to compensate, enemies take more, bosses do not, also in the daily shift'() {
    const { ROLL } = DAYS;
    for (const shift of [undefined, day(2026, 12, 30), day(2027, 1, 5)]) {
      startAs('hero', { upgrades: {}, achievements: ['crowd', 'meeting'] }, shift);
      const { hp } = game.day,
        foe = spawn('note', 900, 900).mh / FOE.note.hp;
      test.roll();
      assert(game.p.rollStart);
      assert(Math.abs(foe - hp * ROLL.foeHp[game.place]) < 1e-9);
      /* Bosses stay at their full thousands */
      assert.strictEqual(spawn('manager', 900, 900).mh / FOE.manager.hp, hp);
    }
  },
  'Floors: each has its own enemy damage and number, more enemies do not bring more experience'() {
    const collected = (place: PlaceId) => {
      const p = startAs('hero', { place });
      Object.assign(p, { w: {}, xp: 0, need: 1e9 });
      game.gems.push({ x: p.x, y: p.y, v: 6, k: 'clip2', go: 0, t: 0 });
      step();
      return p.xp;
    };
    /* Does another enemy come at half past nine when n are already there? */
    const another = (place: PlaceId, n: number) => {
      startAs('hero', { place }).w = {};
      Object.assign(game, { T: 30, foes: [] });
      while (game.foes.length < n) spawn('note', 2000, 2000);
      game.spawnT = 0;
      step();
      /* in the server room it can appear on a live cable and be gone at once */
      return game.foes.length + game.kills > n;
    };
    for (const [place, { dm, count }] of Object.entries(DAYS.PLACES)) {
      const p = startAs('hero', { place });
      p.hp = p.mh = 1000;
      hurt(10);
      assert(Math.abs(1000 - p.hp - 10 * dm) < 1e-9, place);
      assert(Math.abs(collected(place) - 6 / count) < 1e-9, place);
      const limit = Math.ceil((15 + 30 * 0.3) * 1.35 * count);
      assert.deepStrictEqual([another(place, limit - 1), another(place, limit + 1)], [true, false]);
    }
    const levels = Object.values(DAYS.PLACES).map((o) => o.dm * o.count);
    assert.deepStrictEqual(
      [...levels].sort((a, b) => a - b),
      levels,
    );
  },
  'Workdays: two come with an achievement instead of a win, also after loading'() {
    const { S } = test,
      own = DAYS.DAY_TYPES.map((o, i) => [i, o.requires]).filter(([, k]) => k);
    assert.deepStrictEqual(own, [
      [3, 'worktorule'],
      [4, 'triple'],
    ]);
    const load = (value: object) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ maxDay: 9, ...value }) });
    for (const [i, k] of own) {
      assert.strictEqual(load({ day: i }).day, 0);
      const { day, maxDay } = load({ day: i, achievements: [k] });
      assert.deepStrictEqual([day, maxDay], [i, 2]);
    }
    for (const broken of [-1, 1.5, 5, 'x', null]) assert.strictEqual(load({ day: broken }).day, 0);
    /* a win on the last regular day unlocks nothing more, one on the new days no regular one */
    for (const i of [2, 3, 4]) {
      startAs('hero', { day: i, maxDay: i === 2 ? 2 : 0 });
      test.finish(true);
      assert.strictEqual(S.maxDay, i === 2 ? 2 : 0);
    }
    /* the result says so, also after a loss */
    startAs('hero');
    earn('triple');
    test.finish(false);
    const { name } = texts.days[4]!;
    assert(document.getElementById('ep')!.textContent.includes(name));
    assert(earnedText('triple').includes(name));
  },
  'Workdays: on Casual Friday nobody gets a third weapon, and the targets fit'() {
    const offered = (day: number, character: CharacterId) => {
      const p = startAs(character, { day, achievements: Object.keys(CAREER.ACHIEVEMENTS) });
      p.w = { stapler: 1, mugs: 1 };
      let fresh = 0;
      for (let i = 0; i < 40; i++) {
        p.xp = p.need;
        step();
        fresh += test.deal.filter(
          (o) => WEAPONS.WEAP[o.k as WeaponId] && !p.w[o.k as WeaponId],
        ).length;
        test.decline();
      }
      return fresh > 0;
    };
    for (const character of ['hero', 'salesrep'] as const) {
      assert.strictEqual(offered(3, character), false);
      assert.strictEqual(offered(0, character), true);
    }
    const limit = (k: GoalId, day: number) =>
      goalLimit(k, CAREER.CHARACTERS.hero, DAYS.DAY_TYPES[day]);
    assert.deepStrictEqual([limit('weapons', 0), limit('weapons', 3)], [2, 1]);
    assert.deepStrictEqual([limit('promotions', 0), limit('promotions', 3)], [4, 2]);
  },
  'Workdays: on the open day twice as many enemies come, with only a little more experience'() {
    const { crowd, xp } = DAYS.DAY_TYPES[4]!;
    assert.strictEqual(crowd, 2);
    const measure = (day: number) => {
      const p = startAs('hero', { day });
      Object.assign(p, { w: {}, xp: 0, need: 1e9, hp: 1e9, mh: 1e9 });
      game.gems.push({ x: p.x, y: p.y, v: 6, k: 'clip2', go: 0, t: 0 });
      step();
      const collected = p.xp;
      /* a wave */
      game.foes = [];
      game.rushT = 0;
      step();
      const wave = game.foes.length;
      /* reinforcements within three seconds */
      game.foes = [];
      Object.assign(game, { spawnT: 0, rushT: 1e9 });
      for (let i = 0; i < 90; i++) step();
      return [collected, wave, game.foes.length];
    };
    const normal = measure(0),
      open = measure(4);
    assert(Math.abs(open[0]! - (normal[0]! * xp!) / crowd) < 1e-9);
    assert.strictEqual(open[1], normal[1]! * crowd);
    assert(Math.abs(open[2]! - normal[2]! * crowd) <= 2, `${normal[2]} and ${open[2]}`);
  },
  'Training period: enemies take less per locked weapon, except in the daily shift'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office' });
    const health = (achievements: AchievementId[], shift?: Shift | null) => {
      test.S.achievements = achievements;
      test.reset(shift);
      return spawn('manager', 900, 900).mh / DAYS.DAY_TYPES[shift?.day ?? 0]!.hp;
    };
    const full = health(['crowd', 'meeting']),
      part = (n: number) => full * (1 - n * DAYS.TRAINING.relief);
    assert.strictEqual(health(['crowd']), part(1));
    assert.strictEqual(health([]), part(2));
    assert(part(2) > 0 && part(2) < full);
    assert.strictEqual(health([], day(2027, 3, 3)), full);
  },
  'Weapons: the foam blaster is unlocked by 500 enemies in one minute'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office' });
    /* Deals with the enemies spread evenly over this many seconds */
    const earned = (seconds: number, before: AchievementId[] = ['crowd', 'manager']) => {
      test.S.achievements = before;
      test.reset();
      for (let i = 0; i < RUSH_KILLS; i++) {
        test.at(100 + (seconds * i) / (RUSH_KILLS - 1));
        hit(spawn('note', 900, 900), 1e9);
      }
      return test.S.achievements.includes('rush');
    };
    assert.strictEqual(earned(61), false);
    assert.strictEqual(earned(59), true);
    /* only after the first win */
    assert.strictEqual(earned(59, ['crowd']), false);
    for (const { achievements } of Object.values(LANGUAGES))
      assert(achievements.rush.text.includes(String(RUSH_KILLS)));
  },
  'Foam blaster: it fires in the walking direction, and the darts bounce on to other enemies'() {
    Object.assign(test.S, { character: 'student', day: 0, place: 'office', upgrades: {} });
    /* One enemy on the right and one diagonally behind it, next to the line of fire. Returns who was hit. */
    const struck = (direction: [number, number]) => {
      const walk = () => direction;
      walk.manual = true;
      test.bot(walk);
      test.reset();
      const foes = [spawn('binder', 140, 0), spawn('binder', 200, 130)];
      for (const e of foes) e.v = 0;
      for (let i = 0; i < 25; i++) {
        test.s.p.x = test.s.p.y = 0;
        test.update(1 / 30);
      }
      return foes.map((e) => e.hp < e.mh);
    };
    assert.deepStrictEqual(struck([1, 0]), [true, true]);
    assert.deepStrictEqual(struck([-1, 0]), [false, false]);
  },
  'Foam minigun: darts on the floor slow enemies down'() {
    Object.assign(test.S, { character: 'student', day: 0, place: 'office', upgrades: {} });
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    test.reset();
    test.s.p.w.blaster = 6;
    for (let i = 0; i < 40; i++) test.update(1 / 30);
    assert(test.litter.length > 0);
    const { x, y } = test.litter.at(-1)!,
      e = spawn('binder', x, y);
    test.update(1 / 30);
    assert(e.slow > 0);
  },
  'Spare magazine: the blaster fires one more shot at every level, stapler and rubber band at every second one'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    /* Counts what the weapon fires in one burst */
    const count = (weapon: WeaponId, magazine: number) => {
      test.reset();
      const p = test.s.p;
      p.w = { [weapon]: 1 };
      p.p = { magazine };
      spawn('manager', 420, 0).v = 0;
      for (let i = 0; i < 21; i++) test.update(1 / 30);
      return test.shots.length + test.bands.length;
    };
    for (const [weapon, extra] of [
      ['stapler', [1, 1, 2]],
      ['rubberband', [1, 1, 2]],
      ['blaster', [1, 2, 3]],
    ] as const)
      assert.deepStrictEqual(
        [1, 2, 3].map((level) => count(weapon, level) - count(weapon, 0)),
        extra,
        weapon,
      );
  },
  'Briefcase: it comes back and hits on both ways'() {
    const p = startAs('salesrep'),
      e = spawn('manager', 130, 0);
    e.v = 0;
    p.inv = 1e6;
    let hits = 0,
      hp = e.hp,
      farthest = 0;
    while (!test.cases.length) step();
    /* watch only this one throw */
    p.cd.briefcase = 1e6;
    while (test.cases.length) {
      step();
      if (e.hp < hp) hits++;
      hp = e.hp;
      if (test.cases.length) farthest = Math.max(farthest, test.cases[0]!.x);
    }
    assert.strictEqual(hits, 2);
    assert(Math.abs(farthest - WEAPONS.WEAP.briefcase.s[0]![3]!) < 25, String(farthest));
  },
  'Wheeled suitcase: it drags enemies away from the player, but never towards them, and bosses not at all'() {
    /* How far is an enemy from the player after the way out and the way back? */
    const dragged = (k: FoeId) => {
      const p = startAs('salesrep');
      p.w.briefcase = 6;
      p.inv = 1e6;
      const e = spawn(k, 90, 0);
      e.v = 0;
      e.hp = e.mh = 1e6;
      while (!test.cases.length) step();
      p.cd.briefcase = 1e6;
      while (!test.cases[0]!.back) step();
      e.kx = e.ky = 0;
      const out = e.x;
      while (test.cases.length) step();
      return [out, e.x];
    };
    const [out, home] = dragged('binder');
    assert(out! > 200, String(out));
    assert(home! >= out! - 5, String(home));
    assert(dragged('manager')![0]! < 110);
  },
  'Sticky notes: they stick to an enemy, slow it down and then burst, also hitting its neighbours'() {
    const p = startAs('projectlead'),
      [e, neighbour, far] = [
        [150, 0],
        [185, 0],
        [150, 200],
      ].map((at) => Object.assign(spawn('binder', ...at), { v: 0, hp: 1e6, mh: 1e6 })),
      hurtOnes = () => [e, neighbour, far].map((o) => o!.hp < o!.mh);
    p.inv = 1e6;
    while (!test.notes.length) step();
    /* watch only this one note */
    p.cd.sticky = 1e6;
    while (!test.notes[0]!.e) step();
    assert.strictEqual(test.notes[0]!.e, e);
    step();
    assert(e!.slow > 0);
    assert(!(neighbour!.slow > 0));
    /* no damage before the burst */
    assert.deepStrictEqual(hurtOnes(), [false, false, false]);
    run(WEAPONS.STICKY.fuse + 0.5);
    assert.deepStrictEqual(hurtOnes(), [true, true, false]);
    assert.strictEqual(test.notes.length, 0);
    assert(!(e!.slow > 0));
  },
  'Sticky notes: if the enemy is defeated beforehand, the note bursts right away'() {
    const p = startAs('projectlead'),
      [e, neighbour] = [150, 185].map((x) => Object.assign(spawn('binder', x, 0), { v: 0 }));
    neighbour!.hp = neighbour!.mh = 1e6;
    while (!test.notes[0]?.e) step();
    p.cd.sticky = 1e6;
    hit(e!, 1e9);
    step();
    assert(neighbour!.hp < neighbour!.mh);
  },
  'Sticky notes: bosses are hurt but not slowed down'() {
    const p = startAs('projectlead'),
      e = Object.assign(spawn('manager', 150, 0), { v: 0 });
    p.inv = 1e6;
    while (!test.notes[0]?.e) step();
    p.cd.sticky = 1e6;
    step();
    assert(!(e.slow > 0));
    run(WEAPONS.STICKY.fuse + 0.5);
    assert(e.hp < e.mh);
  },
  'Paper chaos: a burst sends notes on to neighbours, but those do not spread again'() {
    /* How many enemies in a row are hit by a single note */
    const reached = (level: number) => {
      const p = startAs('projectlead');
      p.w.sticky = level;
      p.inv = 1e6;
      const row = [0, 1, 2, 3].map((i) =>
        Object.assign(spawn('binder', 200 + i * 145, 0), { v: 0, hp: 1e6, mh: 1e6 }),
      );
      while (!test.notes.some((q) => q.e === row[0])) step();
      p.cd.sticky = 1e6;
      game.notes = test.notes.filter((q) => q.e === row[0]).slice(0, 1);
      for (const e of row) e.hp = e.mh;
      run(4);
      return row.filter((e) => e.hp < e.mh).length;
    };
    assert.strictEqual(reached(5), 1);
    assert.strictEqual(reached(6), 2);
  },
  'Status effects: matching weapons deal 25% more damage as long as the status lasts, bosses included'() {
    startIdle();
    for (const foe of ['binder', 'manager'] as const)
      for (const [k, { weapons }] of Object.entries(WEAPONS.STATUS)) {
        const e = Object.assign(spawn(foe, 300, 0), { hp: 1e6, mh: 1e6 }),
          /* the smallest of several hits is one without a critical hit */
          damage = (weapon: WeaponId) =>
            Math.min(
              ...Array.from({ length: 12 }, () => {
                const { hp } = e;
                hit(e, 100, weapon);
                return Math.round(hp - e.hp);
              }),
            );
        for (const weapon of Object.keys(WEAPONS.WEAP)) {
          e[k] = 0;
          assert.strictEqual(damage(weapon), 100);
          e[k] = 0.01;
          assert.strictEqual(
            damage(weapon),
            (weapons as readonly WeaponId[]).includes(weapon) ? 125 : 100,
            weapon,
          );
        }
      }
    /* the texts name the same percentage */
    for (const { offers } of Object.values(LANGUAGES))
      for (const kind of ['causes', 'benefits'] as const)
        for (const k of Object.keys(WEAPONS.STATUS))
          assert(
            offers[kind][k]('').includes(String(Math.round((WEAPONS.WEAK_POINT - 1) * 100))),
            k,
          );
  },
  'Status effects: every weapon states what it causes and what it benefits from'() {
    startIdle().w = { spill: 1, stapler: 1, mop: 1 };
    assert.match(explain('spill'), /Verbrüht.*Zimmerpflanze, Laserpointer/);
    assert.match(explain('stapler'), /25\s% mehr Schaden an Festgeklebten \(Haftnotizen\)/);
    assert.match(explain('mop'), /nass.*Ventilator/);
    /* every weapon belongs to exactly one status */
    const all = Object.values(WEAPONS.STATUS).flatMap(({ by, weapons }) => [by, ...weapons]);
    assert.deepStrictEqual(all.sort(), Object.keys(WEAPONS.WEAP).sort());
  },
  'Status effects: the five weapons cause them, on bosses too'() {
    for (const [k, { by }] of Object.entries(WEAPONS.STATUS)) {
      if (!['dazzled', 'wet', 'stunned', 'marked', 'drowsy'].includes(k)) continue;
      for (const foe of ['binder', 'manager'] as const) {
        const p = startIdle();
        p.inv = 1e6;
        p.w = { [by]: 1 };
        const e = Object.assign(spawn(foe, 60, 0), { v: 0, act: 1e6, hp: 1e6, mh: 1e6 });
        for (let i = 0; i < 300 && !((e[k] || 0) > 0); i++) {
          /* the pen needs someone who walks through the enemy */
          if (by === 'pen') p.x = Math.min(60, p.x + 2);
          step();
        }
        assert((e[k] || 0) > 0, `${by} ${foe}`);
        assert(e.hp < e.mh);
        p.w = {};
        Object.assign(game, { bells: [], shots: [], swings: [], beams: [] });
        run(WEAPONS.STATUS[k].last + 0.1);
        assert(!((e[k] || 0) > 0), k);
      }
    }
  },
  'Wet: every push shoves twice as far, except that of the mop and for bosses'() {
    startIdle();
    const pushed = (foe: FoeId, src: string, wet: number) => {
      const e = Object.assign(spawn(foe, 300, 0), { hp: 1e6, mh: 1e6, wet });
      hit(e, 1, src, 100, 0);
      return e.kx;
    };
    for (const [foe, src, factor] of [
      ['binder', 'fan', WEAPONS.STATUS.wet.slide],
      ['binder', 'virus', WEAPONS.STATUS.wet.slide],
      ['binder', 'mop', 1],
      ['manager', 'fan', 1],
    ] as const)
      assert(Math.abs(pushed(foe, src, 1) - pushed(foe, src, 0) * factor!) < 1e-6, foe! + src!);
  },
  'Stunned: enemies stand still and hurt nobody, then they are immune for a while, bosses keep going'() {
    const p = startIdle();
    const { last, immune } = WEAPONS.STATUS.stunned,
      e = Object.assign(spawn('binder', 200, 0), { v: 60, hp: 1e6, mh: 1e6 }),
      boss = Object.assign(spawn('manager', -200, 0), { v: 60, act: 1e6, hp: 1e6, mh: 1e6 });
    afflict(e, 'stunned');
    afflict(boss, 'stunned');
    run(last - 0.1);
    assert.strictEqual(e.x, 200);
    assert(boss.x > -195);
    run(0.2);
    afflict(e, 'stunned');
    assert(!((e.stunned || 0) > 0));
    run(immune!);
    afflict(e, 'stunned');
    assert((e.stunned || 0) > 0);
    game.foes = [e];
    Object.assign(e, { x: p.x, y: p.y });
    const { hp } = p;
    step();
    assert.strictEqual(p.hp, hp);
    e.stunned = 0;
    step();
    assert(p.hp < hp);
  },
  'Marked: critical hits are more likely, against bosses too'() {
    startIdle();
    const share = (foe: FoeId, marked?: number) => {
      const e = Object.assign(spawn(foe, 300, 0), { hp: 1e9, mh: 1e9, marked });
      let crits = 0;
      for (let i = 0; i < 6000; i++) {
        const { hp } = e;
        hit(e, 100, 'stapler');
        if (hp - e.hp > 150) crits++;
      }
      return (crits / 6000) * 100;
    };
    /* the standard error of the difference is below 0.7 */
    for (const foe of ['binder', 'manager'] as const) {
      const more = share(foe, 1) - share(foe, 0);
      assert(Math.abs(more - WEAPONS.STATUS.marked.crit!) < 5, String(more));
    }
  },
  'Drowsy: enemies hurt the player less by contact and with their shots, bosses do not'() {
    const lost = (foe: FoeId, drowsy: number) => {
      const p = startIdle();
      game.foes = [];
      spawn(foe, p.x, p.y).drowsy = drowsy;
      const { hp } = p;
      step();
      return hp - p.hp;
    };
    const { dm } = WEAPONS.STATUS.drowsy;
    assert(Math.abs(lost('binder', 1) - lost('binder', 0) * dm!) < 0.01);
    assert(lost('manager', 0) > 0);
    assert(Math.abs(lost('manager', 1) - lost('manager', 0)) < 0.01);
    const shot = (drowsy: number) => {
      startIdle();
      Object.assign(spawn('phone', 300, 0), { act: 0, drowsy });
      step();
      return game.bad[0]!.dm;
    };
    assert(Math.abs(shot(1) - shot(0) * dm!) < 1e-6);
  },
  'Scalded: enemies keep burning for two seconds after leaving the puddle'() {
    startIdle();
    const e = Object.assign(spawn('binder', 300, 0), { v: 0, hp: 1e6, mh: 1e6 });
    game.pools = [
      { x: 300, y: 0, r: 60, d: 100, t: 0.1, n: 0.1, tick: 0, slow: false, a: 0 } as Pool,
    ];
    run(0.2);
    assert((e.scalded || 0) > 0);
    const { hp } = e;
    run(3);
    const burnt = hp - e.hp;
    /* 30 damage per second, critical hits may double it */
    assert(burnt >= 44 && burnt <= 121, String(burnt));
    assert(!((e.scalded || 0) > 0));
    run(1);
    assert.strictEqual(hp - e.hp, burnt);
  },
  'Confused: the mass email makes enemies stumble for a second, but not bosses'() {
    /* How far does it get towards the player, averaged over many directions? */
    const approach = (k: FoeId, confused: boolean) => {
      startIdle();
      let sum = 0;
      for (let i = 0; i < 40; i++) {
        game.foes = [];
        const e = Object.assign(spawn(k, 400, 0), { hp: 1e6, mh: 1e6, act: 9, v: 60 });
        if (confused) afflict(e, 'confused');
        run(0.5);
        sum += 400 - e.x;
      }
      return sum / 40;
    };
    assert(approach('binder', true) < approach('binder', false) / 2);
    assert(Math.abs(approach('manager', true) - approach('manager', false)) < 2);
    /* and the wave really confuses */
    startIdle();
    const e = Object.assign(spawn('binder', 80, 0), { hp: 1e6, mh: 1e6 });
    game.p.w = { mail: 1 };
    game.p.inv = 1e6;
    run(1);
    assert((e.confused || 0) > 0 && e.stray !== undefined);
  },
  'Fan: a gust hits everyone in its cone once and shoves them away, nobody beside or behind it'() {
    const p = startAs('hero');
    p.w = { fan: 1 };
    p.inv = 1e6;
    const at = [
        [80, 0],
        [120, 20],
        [0, 120],
        [-100, 0],
        [400, 0],
      ],
      foes = at.map((o) => Object.assign(spawn('binder', ...o), { v: 0, hp: 1e6, mh: 1e6 }));
    while (!test.gusts.length) step();
    p.cd.fan = 1e6;
    run(2);
    assert.deepStrictEqual(
      foes.map((e) => e.hp < e.mh),
      [true, true, false, false, false],
    );
    /* as far as the card says, neighbours may shift each other a little */
    const { push } = Object.fromEntries(weaponValues('fan').map((o) => [o.field, o.value]));
    assert(Math.abs(foes[0]!.x - 80 - push!) < 15, String(foes[0]!.x));
    assert.strictEqual(test.gusts.length, 0);
    /* several gusts at once share whom they hit */
    p.w.fan = 5;
    p.cd.fan = 0;
    Object.assign(foes[0]!, { x: 20, y: 0, hp: 1e6, kx: 0, ky: 0 });
    step();
    p.cd.fan = 1e6;
    assert.strictEqual(test.gusts.length, 3);
    run(1);
    /* a critical hit deals twice the damage */
    assert(foes[0]!.hp >= 1e6 - 2 * WEAPONS.WEAP.fan.s[4]![1]! - 1e-6);
  },
  'Fan: extension cord and building engineer shove further, with every weapon'() {
    const shoved = (character: CharacterId, cord: number, weapon: string) => {
      startAs(character).p = cord ? { cord } : {};
      const e = spawn('binder', 100, 0);
      hit(e, 1, weapon, 100, 0);
      return e.kx;
    };
    const { gives } = WEAPONS.PASS.cord,
      near = (a: number, b: number) => assert(Math.abs(a - b) < 1e-6, `${a}, expected ${b}`);
    near(shoved('hero', 0, 'fan'), 100);
    near(shoved('hero', 5, 'fan'), 100 + 5 * gives!.push!);
    near(shoved('hero', 5, 'mugs'), 100 + 5 * gives!.push!);
    near(shoved('technician', 0, 'chair'), 100 * CAREER.CHARACTERS.technician.push!);
    /* what enemies do to each other stays the same */
    near(shoved('technician', 5, 'virus'), 100);
  },
  'Air conditioning: frozen enemies neither move nor hurt, bosses stay warm, and it does not last'() {
    const p = startAs('technician'),
      { freeze } = WEAPONS.FAN,
      blow = () => {
        p.cd.fan = 0;
        step();
        p.cd.fan = 1e6;
        run(0.3);
      };
    p.w = { fan: 6 };
    const [e, boss] = (
      [
        ['binder', 60],
        ['manager', 150],
      ] as const
    ).map(([k, x]) => Object.assign(spawn(k, x, 0), { hp: 1e6, mh: 1e6, act: 1e6 }));
    blow();
    assert((e!.frozen || 0) > 0);
    assert(!((boss!.frozen || 0) > 0));
    boss!.dead = 1;
    /* right at the player's feet */
    Object.assign(e!, { x: p.x, y: p.y, kx: 0, ky: 0 });
    run(0.3);
    assert.deepStrictEqual([e!.x, e!.y, p.hits], [p.x, p.y, 0]);
    run(freeze);
    assert(!((e!.frozen || 0) > 0));
    assert(p.hits > 0);
    /* cannot be frozen again right away */
    p.inv = 1e6;
    blow();
    assert(!((e!.frozen || 0) > 0));
    e!.warmUntil = game.T;
    Object.assign(e!, { x: p.x + 60, y: p.y, kx: 0, ky: 0 });
    blow();
    assert((e!.frozen || 0) > 0);
  },
  'Mop: a swing hits everyone in the half circle once and shoves them away, nobody behind the player'() {
    const p = startAs('hero'),
      foes = [
        [60, 0],
        [0, 70],
        [0, -70],
        [-80, 0],
        [300, 0],
      ].map((o) => Object.assign(spawn('binder', ...o), { v: 0, hp: 1e6, mh: 1e6 }));
    p.w = { mop: 1 };
    p.inv = 1e6;
    while (!test.swings.length) step();
    p.cd.mop = 1e6;
    run(1.5);
    assert.deepStrictEqual(
      foes.map((e) => e.hp < e.mh),
      [true, true, true, false, false],
    );
    /* a critical hit deals twice the damage */
    assert(foes[0]!.hp >= 1e6 - 2 * WEAPONS.WEAP.mop.s[0]![0]! - 1e-6);
    const { push } = Object.fromEntries(weaponValues('mop').map((o) => [o.field, o.value]));
    assert(Math.abs(foes[0]!.x - 60 - push!) < 15, String(foes[0]!.x));
    assert.strictEqual(test.swings.length, 0);
    assert.strictEqual(game.wet.length, 0);
  },
  'Floor polisher: it hits all around and leaves a wet floor that slows enemies, but not bosses'() {
    const p = startAs('cleaner');
    p.w = { mop: 6 };
    p.inv = 1e6;
    const foes = (
        [
          ['binder', 60],
          ['binder', -60],
          ['manager', 90],
        ] as const
      ).map(([k, x]) =>
        Object.assign(spawn(k, x, 0), { v: 0, hp: 1e6, mh: 1e6, act: 1e6, slow: 0 }),
      ),
      [e, , boss] = foes;
    while (!test.swings.length) step();
    p.cd.mop = 1e6;
    run(0.4);
    assert(foes.every((o) => o.hp < o.mh));
    assert(e!.slow > 0);
    assert(!(boss!.slow > 0));
    run(WEAPONS.MOP.wet);
    assert.strictEqual(game.wet.length, 0);
    assert(!(e!.slow > 0));
  },
  'Desk bell: it lures enemies within earshot, not bosses, and then bursts once'() {
    const p = startAs('hero'),
      { last, fly, lure } = WEAPONS.BELL,
      R = WEAPONS.WEAP.bell.s[0]![3];
    p.w = { bell: 1 };
    p.inv = 1e6;
    /* the first one decides where the bell lands */
    const e = spawn('binder', 100, 0),
      [near, far, boss] = (
        [
          ['binder', 100, R! * lure - 20],
          ['binder', 100, R! * lure + 60],
          ['manager', 100, -R! * lure + 30],
        ] as const
      ).map(([k, x, y]) => spawn(k, x, y));
    for (const o of [e, near, far, boss]) Object.assign(o!, { hp: 1e6, mh: 1e6, act: 1e6 });
    e.v = 0;
    while (!test.bells.length) step();
    p.cd.bell = 1e6;
    const [q] = test.bells;
    assert(Math.abs(q!.x - 100) < 1e-6);
    run(fly + 0.05);
    assert.strictEqual(heard(near!), q);
    assert.strictEqual(heard(far!), null);
    const x = [near!.x, boss!.x];
    run(0.5);
    /* back to the bell instead of on to the player */
    assert(near!.x > x[0]!, String(near!.x));
    assert(boss!.x < x[1]! - 1);
    assert.strictEqual(e.hp, e.mh);
    run(last);
    assert(e.hp < e.mh);
    assert(e.hp >= 1e6 - 2 * q!.d - 1e-6);
    assert.strictEqual(far!.hp, far!.mh);
    assert.strictEqual(test.bells.length, 0);
  },
  'Reception gong: it bursts three times'() {
    const p = startAs('receptionist');
    p.w = { bell: 6 };
    p.inv = 1e6;
    const e = Object.assign(spawn('binder', 80, 0), { v: 0, hp: 1e6, mh: 1e6 });
    let hits = 0,
      { hp } = e;
    while (!test.bells.length) step();
    p.cd.bell = 1e6;
    test.bells.splice(1);
    for (let i = 0; i < 120; i++) {
      /* the bursts shove it away */
      Object.assign(e, { x: 80, y: 0, kx: 0, ky: 0 });
      step();
      if (e.hp < hp) hits++;
      hp = e.hp;
    }
    assert.strictEqual(hits, WEAPONS.BELL.rings);
    assert.strictEqual(test.bells.length, 0);
  },
  'Gear: the wet floor sign slows enemies nearby but not bosses, the visitor badge protects for longer'() {
    const walked = (k: FoeId, x: number, level: number) => {
      const p = startAs('hero');
      p.w = {};
      p.p = level ? { wetsign: level } : {};
      const e = Object.assign(spawn(k, x, 0), { v: 50, act: 1e6 });
      step();
      return x - e.x;
    };
    const share = 1 + (5 * WEAPONS.PASS.wetsign.gives!.foeSlow!) / 100,
      close = (a: number, b: number) => assert(Math.abs(a - b) < 1e-6, `${a}, expected ${b}`);
    close(walked('binder', 120, 5), walked('binder', 120, 0) * share);
    close(walked('binder', 250, 5), walked('binder', 250, 0));
    close(walked('manager', 120, 5), walked('manager', 120, 0));
    const p = startAs('hero');
    p.p = { badge: 4 };
    hurt(1);
    close(p.inv, BASE.hitPause + 4 * WEAPONS.PASS.badge.gives!.hitPause!);
  },
  'Weapons: the dishwasher unlocks the mop and a win in the mail room the desk bell, each with its gear'() {
    assert.strictEqual(CAREER.ACHIEVEMENTS.dishwasher.boss, 'dishwasher');
    for (const [achievement, weapon] of [
      ['dishwasher', 'mop'],
      [DAYS.PLACES.mailroom.achievement, 'bell'],
    ] as const) {
      assert.strictEqual(CAREER.ACHIEVEMENTS[achievement!].w, weapon);
      const { requires, mate } = WEAPONS.WEAP[weapon!];
      assert.deepStrictEqual([requires, WEAPONS.PASS[mate].requires], [achievement, achievement]);
    }
  },
  'Syringe: every one flies to another enemy and heals once and never above full health'() {
    const p = startAs('hero');
    p.w = { syringe: 3 };
    p.inv = 1e6;
    const [count, dmg, , , heal] = WEAPONS.WEAP.syringe.s[2]!,
      foes = [
        [120, 0],
        [0, 150],
        [-200, 0],
      ].map((o) => Object.assign(spawn('binder', ...o), { v: 0, hp: 1e6, mh: 1e6 }));
    const treat = () => {
      p.cd.syringe = 0;
      step();
      p.cd.syringe = 1e6;
      assert.strictEqual(game.shots.length, count);
      const before = p.hp;
      let own = 0;
      while (game.shots.length) {
        own += healing() * 0.05;
        test.update(0.05);
      }
      return p.hp - before - own;
    };
    p.hp = 50;
    assert(Math.abs(treat() - count! * heal!) < 1e-6);
    assert.deepStrictEqual(
      foes.map((e) => e.hp < e.mh),
      [true, true, false],
    );
    /* a critical hit deals twice the damage */
    assert(foes[0]!.hp >= 1e6 - 2 * dmg! - 1e-6);
    p.hp = p.mh;
    treat();
    assert.strictEqual(p.hp, p.mh);
  },
  'Jet injector: the vaccine splashes onto the neighbours, the syringe does not'() {
    for (const [level, splashes] of [
      [1, false],
      [6, true],
    ] as const) {
      const p = startAs('doctor');
      p.w = { syringe: level };
      const [e, near, far] = [
        [100, 0],
        [100, 60],
        [100, 200],
      ].map((o) => Object.assign(spawn('note', ...o), { v: 0, hp: 1e6, mh: 1e6, act: 1e6 }));
      p.cd.syringe = 0;
      step();
      p.cd.syringe = 1e6;
      /* only the one that flies at the first enemy */
      game.shots.splice(1);
      game.shots[0]!.pc = 0;
      run(0.6);
      assert(e!.hp < e!.mh);
      assert.strictEqual(near!.hp < near!.mh, splashes);
      assert.strictEqual(far!.hp, far!.mh);
      assert.strictEqual(game.splashes.length, 0);
    }
  },
  'Flashlight: it hits everyone in the cone ahead and turns with the way you walk, the floodlight also shines back'() {
    for (const [level, back] of [
      [1, false],
      [6, true],
    ] as const) {
      const p = startAs('hero');
      p.w = { flashlight: level };
      p.inv = 1e6;
      const foes = [
        [90, 0],
        [-90, 0],
        [0, 110],
        [400, 0],
      ].map((o) => Object.assign(spawn('binder', ...o), { v: 0, hp: 1e6, mh: 1e6, act: 1e6 }));
      const seen = () => {
        for (const e of foes) Object.assign(e, { hp: 1e6, kx: 0, ky: 0 });
        p.cd.flashlight = 0;
        step();
        p.cd.flashlight = 1e6;
        return foes.map((e) => e.hp < e.mh);
      };
      assert.deepStrictEqual(seen(), [true, back, false, false]);
      Object.assign(p, { dx: 0, dy: 1 });
      run(1);
      assert.deepStrictEqual(seen(), [false, false, true, false]);
    }
  },
  'Flashlight: dazzled enemies are slower and their attacks wait, bosses do not care'() {
    const p = startAs('hero');
    p.w = {};
    p.inv = 1e6;
    const step1 = (k: FoeId, dazzled: number) => {
      game.foes = [];
      const e = Object.assign(spawn(k, 200, 0), { v: 50, act: 5, dazzled });
      step();
      return [200 - e.x, 5 - e.act];
    };
    const [way, wait] = step1('binder', 0),
      [slowWay, noWait] = step1('binder', 1);
    assert(Math.abs(slowWay! - way! * WEAPONS.STATUS.dazzled.slow!) < 1e-6);
    assert((wait || 0) > 0 && noWait === 0);
    assert.deepStrictEqual(step1('manager', 1), step1('manager', 0));
    p.w = { flashlight: 1 };
    p.cd.flashlight = 0;
    game.foes = [];
    /* enough health to survive a critical hit, whoever is dealt with stays dazzled */
    const e = Object.assign(spawn('binder', 90, 0), { hp: 1e6, mh: 1e6 }),
      boss = spawn('manager', 100, 0);
    step();
    assert((e.dazzled || 0) > 0);
    assert(boss.hp < boss.mh);
    p.cd.flashlight = 1e6;
    run(WEAPONS.STATUS.dazzled.last + 0.1);
    assert(!((e.dazzled || 0) > 0));
  },
  'Typewriter: it stays where it was put, hits enemies near it and shoves everyone away at the end of a line'() {
    const p = startAs('hero'),
      { line, range, carriage, set } = WEAPONS.TYPE,
      [, dmg, cd, , R] = weaponLevel('typewriter', 1);
    p.w = { typewriter: 1 };
    p.inv = 1e6;
    const [e, close, far] = [
      [150, 0],
      [0, 60],
      [0, range + 120],
    ].map((o) => Object.assign(spawn('binder', ...o), { v: 0, hp: 1e6, mh: 1e6, act: 1e6 }));
    /* only the other one is shot at */
    close!.under = 1e6;
    step();
    const [q] = test.typewriters;
    p.x = -60;
    run(set + cd * 5);
    assert.deepStrictEqual([test.typewriters.length, q!.x, q!.y], [1, 0, 0]);
    assert(e!.hp < e!.mh);
    assert.strictEqual(far!.hp, far!.mh);
    const before = 1e6 - e!.hp;
    assert(before >= dmg && before <= dmg * 10);
    close!.under = 0;
    close!.y = R - 5;
    e!.x = 200;
    while (!game.plings.length) {
      e!.y = close!.x = 0;
      close!.hp = 1e6;
      close!.y = R - 5;
      step();
      assert(q!.typed < line);
    }
    /* critical hits deal twice the damage */
    assert([1, 2].some((n) => Math.abs(1e6 - close!.hp - dmg * carriage * n) < 1e-6));
    assert(close!.ky > 0);
    /* then it is put down anew next to the player */
    assert.deepStrictEqual([q!.typed, q!.x], [0, p.x]);
  },
  'Typewriter: the player takes it along when it is too far away or has nobody left to hit'() {
    const p = startAs('hero'),
      { lost, near, range } = WEAPONS.TYPE;
    p.w = { typewriter: 4 };
    p.inv = 1e6;
    step();
    const [q] = test.typewriters;
    assert.strictEqual(test.typewriters.length, 2);
    const at = (x: number) => {
      p.x = x;
      run(0.6);
      return Math.hypot(q!.x - p.x, q!.y - p.y);
    };
    assert(at(near / 2) > 0);
    const place = q!.x;
    assert.strictEqual(place, WEAPONS.TYPE.apart, 'not moved while it is close');
    assert(at(near * 2) < near);
    /* somebody to hit, so it stays until the player is too far away */
    Object.assign(spawn('binder', q!.x - range + 60, 0), { v: 0, hp: 1e6, mh: 1e6, act: 1e6 });
    const { x } = q!;
    at(near * 2 + 150);
    assert.strictEqual(q!.x, x);
    assert(at(x + lost + 50) < near);
  },
  'Teleprinter: it types far more letters and leaves paper that slows enemies down for a while'() {
    const typed = (level: number) => {
      const p = startAs('retiree');
      p.w = { typewriter: level };
      Object.assign(p, { inv: 1e9, need: 1e9 });
      Object.assign(spawn('manager', 200, 0), { v: 0, hp: 1e9, mh: 1e9, act: 1e6 });
      run(3);
      return test.typewriters.reduce((n, q) => n + q.n, 0);
    };
    assert(typed(5) * 2 < typed(6));
    assert(test.paper.length > 10);
    const o = test.paper.at(-1)!,
      e = Object.assign(spawn('binder', o.x, o.y), { v: 0, hp: 1e9, mh: 1e9, act: 1e6 });
    step();
    assert(e.slow > 0);
    game.p.w = {};
    run(WEAPONS.TYPE.lies + 0.4);
    assert(!test.paper.length && !(e.slow > 0));
    typed(5);
    assert(!test.paper.length);
  },
  'Gear: the correction fluid only helps against enemies below half their health'() {
    const p = startIdle(),
      dealt = (hp: number, level: number, src = 'stapler') => {
        p.p = level ? { correction: level } : {};
        /* the smallest of several hits is one without a critical hit */
        return Math.min(
          ...Array.from({ length: 12 }, () => {
            const e = Object.assign(spawn('binder', 300, 0), { hp, mh: 1000 });
            hit(e, 50, src);
            e.dead = 1;
            return Math.round(hp - e.hp);
          }),
        );
      },
      more = 50 * (1 + (3 * WEAPONS.PASS.correction.gives!.wounded!) / 100);
    assert.deepStrictEqual([dealt(600, 3), dealt(500, 3)], [50, 50]);
    assert.deepStrictEqual([dealt(499, 3), dealt(499, 0)], [Math.round(more), 50]);
    assert.strictEqual(dealt(499, 3, 'virus'), 50);
  },
  'Gear: the first aid kit heals more per level, the camera only helps against unhurt enemies'() {
    const p = startAs('hero');
    p.w = {};
    p.p = { firstaid: 5 };
    p.hp = 10;
    p.xp = p.need;
    step();
    const wanted = 10 + BASE.levelHeal + 5 * WEAPONS.PASS.firstaid.gives!.levelHeal!;
    assert(Math.abs(p.hp - wanted) < 0.1, String(p.hp));
    const hurtBy = (e: Foe, src?: string) => {
      const before = e.hp;
      hit(e, 10, src);
      return before - e.hp;
    };
    startAs('hero').p = { camera: 5 };
    const { crit } = BASE;
    BASE.crit = 0;
    try {
      const e = Object.assign(spawn('binder', 200, 0), { hp: 1e4, mh: 1e4 });
      const first = hurtBy(e, 'stapler'),
        second = hurtBy(e, 'stapler');
      assert(Math.abs(first / second - 2) < 1e-6, `${first} ${second}`);
      const other = Object.assign(spawn('binder', 200, 0), { hp: 1e4, mh: 1e4 });
      assert(Math.abs(hurtBy(other, 'virus') - second) < 1e-6, 'not a weapon');
    } finally {
      BASE.crit = crit;
    }
  },
  'Weapons: the queue unlocks the syringe and the guard dog the flashlight, each with its gear'() {
    for (const [achievement, weapon] of [
      ['queue', 'syringe'],
      ['dog', 'flashlight'],
    ] as const) {
      const { w, boss } = CAREER.ACHIEVEMENTS[achievement!];
      assert.deepStrictEqual([w, boss], [weapon, achievement]);
      const { requires, mate } = WEAPONS.WEAP[weapon!];
      assert.deepStrictEqual([requires, WEAPONS.PASS[mate].requires], [achievement, achievement]);
    }
  },
  'Weapons: the first golden stamp unlocks the typewriter and its gear'() {
    assert.strictEqual(CAREER.ACHIEVEMENTS.sealed.w, 'typewriter');
    const { requires, mate } = WEAPONS.WEAP.typewriter;
    assert.deepStrictEqual([requires, WEAPONS.PASS[mate].requires], ['sealed', 'sealed']);
  },
  'Weapons: the fan and its gear are unlocked by winning in the server room'() {
    const { achievement } = DAYS.PLACES.server;
    startAs('hero', { place: 'server' });
    test.finish(true);
    assert(test.S.achievements.includes(achievement));
    assert.strictEqual(CAREER.ACHIEVEMENTS[achievement].w, 'fan');
    for (const o of [WEAPONS.WEAP.fan, WEAPONS.PASS.cord])
      assert.strictEqual(o.requires, achievement);
  },
  'Rubber duck: it waddles to enemies on its own and squeaks, everyone around is hurt'() {
    const p = startAs('developer');
    p.inv = 1e6;
    const foe = (x: number, y: number) =>
        Object.assign(spawn('binder', x, y), { v: 0, hp: 1e6, mh: 1e6 }),
      [near1, near2, far] = [foe(200, 0), foe(200, 40), foe(-900, 0)];
    p.w = { duck: 1 };
    step();
    assert.strictEqual(test.ducks.length, 1);
    /* it takes a moment to get there */
    assert.strictEqual(near1.hp, 1e6);
    run(1.2);
    assert(near1.hp < 1e6 && near2.hp < 1e6);
    assert.strictEqual(far.hp, 1e6);
    /* without enemies nearby it comes back */
    near1.dead = near2.dead = 1;
    run(3);
    const [q] = test.ducks;
    assert(Math.hypot(q!.x - p.x, q!.y - p.y) < WEAPONS.DUCK.home + 10);
    /* and it is there again after a lift or a revolving door */
    p.x += 3000;
    step();
    assert(Math.hypot(q!.x - p.x, q!.y - p.y) < WEAPONS.DUCK.home + 10);
  },
  'Rubber duck: several ducks go for different enemies, the squad has more of them'() {
    const p = startAs('developer');
    p.inv = 1e6;
    for (const [x, y] of [
      [250, 0],
      [-250, 0],
      [0, 250],
    ])
      Object.assign(spawn('binder', x, y), { v: 0, hp: 1e6, mh: 1e6 });
    p.w = { duck: 5 };
    step();
    assert.strictEqual(new Set(test.ducks.map((q) => q.e)).size, 3);
    p.w = { duck: 6 };
    step();
    assert.strictEqual(test.ducks.length, WEAPONS.WEAP.duck.s[5]![0]);
    draw(1);
    test.reset();
    assert.strictEqual(test.ducks.length, 0);
  },
  'Graphics pen: only walking leaves a trail, it hurts enemies at once and dries up'() {
    const p = startAs('designer');
    p.inv = 1e6;
    p.w = { pen: 1 };
    run(1);
    /* only the spot under the player */
    assert.strictEqual(test.ink.length, 1);
    /* a dab every few pixels, also along long steps */
    step();
    for (let i = 0; i < 10; i++) {
      p.x += 30;
      step();
    }
    const { duration, reach, dmg } = Object.fromEntries(
      weaponValues('pen').map((o) => [o.field, o.value]),
    );
    assert(test.ink.length >= 24, String(test.ink.length));
    assert.strictEqual(test.ink[0]!.r, reach);
    p.cd.pen = 1e6;
    const e = Object.assign(spawn('binder', p.x - 100, p.y), { v: 0, hp: 1e6, mh: 1e6 }),
      beside = Object.assign(spawn('binder', p.x - 200, p.y + 100), { v: 0, hp: 1e6, mh: 1e6 });
    step();
    p.cd.pen = 0;
    step();
    /* once, no matter how many dabs it stands in */
    assert(e.hp < 1e6 && e.hp >= 1e6 - 2 * dmg! - 1e-6, String(e.hp));
    assert.strictEqual(beside.hp, 1e6);
    run(duration! + 0.1);
    assert(test.ink.length <= 1);
  },
  'Fill tool: a closed loop hits everyone inside once, walking back and forth fills nothing'() {
    const p = startAs('designer');
    p.inv = 1e6;
    const walkTo = (x: number, y: number) => {
        const n = Math.ceil(Math.hypot(x - p.x, y - p.y) / 10),
          [dx, dy] = [(x - p.x) / n, (y - p.y) / n];
        for (let i = 0; i < n; i++) {
          p.x += dx;
          p.y += dy;
          p.cd.pen = 1e6;
          fire(1 / 60);
        }
      },
      square = () => {
        for (const o of [
          [200, 0],
          [200, 200],
          [0, 200],
          [0, 0],
        ] as const)
          walkTo(o[0], o[1]);
      };
    const [inside, outside] = [
      [100, 100],
      [300, 100],
    ].map((o) => Object.assign(spawn('binder', ...o), { hp: 1e6, mh: 1e6 }));
    p.w = { pen: 5 };
    Object.assign(p, { x: 0, y: 0 });
    square();
    assert.strictEqual(test.fills.length, 0);
    p.w = { pen: 6 };
    game.ink = [];
    walkTo(200, 0);
    walkTo(0, 0);
    assert.strictEqual(test.fills.length, 0);
    game.ink = [];
    square();
    assert.strictEqual(test.fills.length, 1);
    const hits = (1e6 - inside!.hp) / (weaponLevel('pen', 6)[0] * WEAPONS.PAINT.fill);
    assert(Math.abs(hits - 1) < 0.01 || Math.abs(hits - 2) < 0.01, String(hits));
    assert.strictEqual(outside!.hp, 1e6);
    draw(1);
  },
  'Energy drink and print approval: the roll recharges sooner, bosses take more damage'() {
    const p = startAs('hero'),
      before = rollPause();
    p.p = { energydrink: 5, approval: 5 };
    const { roll } = WEAPONS.PASS.energydrink.gives!,
      { bossDmg } = WEAPONS.PASS.approval.gives!;
    assert(Math.abs(rollPause() / before - (1 + (5 * roll!) / 100)) < 1e-9);
    assert(Math.abs(bossFactor() - (1 + (5 * bossDmg!) / 100)) < 1e-9);
    /* the weakest of many hits is none that is critical */
    const lost = (k: FoeId, src?: string) => {
      const e = spawn(k, 300, 0);
      return Math.min(
        ...Array.from({ length: 60 }, () => {
          e.hp = e.mh = 1e6;
          hit(e, 100, src);
          return 1e6 - e.hp;
        }),
      );
    };
    assert(Math.abs(lost('manager', 'stapler') - 100 * bossFactor()) < 1e-6);
    assert(Math.abs(lost('binder', 'stapler') - 100) < 1e-6);
    /* only weapons, not what enemies do to each other */
    assert(Math.abs(lost('manager', 'virus') - 100) < 1e-6);
  },
  'Weapons: hacker, archivist and board unlock rubber duck, briefcase and graphics pen with their gear'() {
    assert.strictEqual(CAREER.ACHIEVEMENTS.hacker.w, 'duck');
    assert.strictEqual(CAREER.ACHIEVEMENTS[DAYS.PLACES.archive.achievement].w, 'briefcase');
    assert.strictEqual(CAREER.ACHIEVEMENTS[DAYS.PLACES.executive.achievement].w, 'pen');
    for (const k of ['duck', 'briefcase', 'pen'] as const)
      for (const o of [WEAPONS.WEAP[k], WEAPONS.PASS[WEAPONS.WEAP[k].mate]])
        assert.strictEqual(CAREER.ACHIEVEMENTS[o.requires!].w, k);
  },
  'Critical hits: highlighter and project manager make them more frequent'() {
    const chance = (character: CharacterId, highlighter: number) => {
      startAs(character).p = highlighter ? { highlighter } : {};
      return critChance();
    };
    assert.strictEqual(chance('hero', 0), BASE.crit);
    assert.strictEqual(chance('hero', 5), BASE.crit + 5 * WEAPONS.PASS.highlighter.gives!.crit!);
    assert.strictEqual(
      chance('projectlead', 1),
      BASE.crit + CAREER.CHARACTERS.projectlead.crit! + WEAPONS.PASS.highlighter.gives!.crit!,
    );
    /* and they really happen that often */
    startAs('hero').p = { highlighter: 5 };
    const n = 20000,
      e = Object.assign(spawn('manager', 200, 0), { hp: 1e9 });
    for (let i = 0; i < n; i++) hit(e, 1, 'stapler');
    const extra = critDamage() / 100 - 1;
    assert(Math.abs((1e9 - e.hp) / n - (1 + (critChance() / 100) * extra)) < 0.03);
  },
  'Critical damage: only the highlighter at level 5, the project manager and the shop raise it'() {
    const { gives, top } = WEAPONS.PASS.highlighter,
      { projectlead } = CAREER.CHARACTERS,
      { crit } = BASE;
    const damage = (character: CharacterId, highlighter: number, upgrades = {}) => {
      startAs(character, { upgrades }).p = highlighter ? { highlighter } : {};
      const e = Object.assign(spawn('binder', 200, 0), { hp: 1e4, mh: 1e4 });
      hit(e, 100, 'stapler');
      return 1e4 - e.hp;
    };
    const near = (a: number, b: number) => assert(Math.abs(a - b) < 1e-6, `${a} instead of ${b}`);
    try {
      /* every hit is critical, then none */
      BASE.crit = 100;
      near(damage('hero', 0), 200);
      near(damage('hero', WEAPONS.GEAR_TOP - 1), 200);
      near(damage('hero', WEAPONS.GEAR_TOP), 200 + top!.critDmg!);
      near(damage('projectlead', 0), 200 + projectlead.critDmg!);
      near(damage('hero', 0, { emphasis: 10 }), 220);
      near(damage('projectlead', 5, { emphasis: 10 }), 220 + projectlead.critDmg! + top!.critDmg!);
      BASE.crit = -100;
      near(damage('projectlead', 5, { emphasis: 10 }), 100);
      /* the explanation only shows the bonus once it applies */
      startAs('hero').p = { highlighter: 4 };
      assert.doesNotMatch(explain('highlighter'), /good">[^<]*kritischer Schaden/);
      game.p.p.highlighter = 5;
      assert.match(explain('highlighter'), new RegExp(`\\+${5 * gives!.crit!} % Chance`));
      assert.match(explain('highlighter'), /good">\+25 % kritischer Schaden/);
    } finally {
      BASE.crit = crit;
      Object.assign(test.S, { upgrades: {} });
    }
  },
  'Weapons: the sticky notes are unlocked by three pieces of gear at level 5, after the first win'() {
    /* Takes the last level of a piece of gear while these are already at level 5 */
    const earned = (maxed: GearId[], from = 4, achievements: AchievementId[] = ['manager']) => {
      const p = startAs('hero', { achievements: [...achievements] });
      p.p = { ...Object.fromEntries(maxed.map((k) => [k, 5])), caffeine: from };
      p.xp = p.need;
      step();
      for (let i = 0; !test.deal.some((o) => o.k === 'caffeine'); i++) {
        assert(i < 500);
        /* sometimes there is only other gear on offer */
        test.choose(
          Math.max(
            0,
            test.deal.findIndex((o) => o.x || !o.ps),
          ),
        );
        p.w = { stapler: 1 };
        p.xp = p.need;
        step();
      }
      test.choose(test.deal.findIndex((o) => o.k === 'caffeine'));
      return test.S.achievements.includes('geared');
    };
    assert.strictEqual(earned(['tiepin', 'fruit']), true);
    assert.strictEqual(earned(['tiepin']), false);
    assert.strictEqual(earned(['tiepin', 'fruit'], 3), false);
    assert.strictEqual(earned(['tiepin', 'fruit'], 4, []), false);
    for (const { achievements } of Object.values(LANGUAGES))
      assert(achievements.geared.text.includes(String(MAXED_GEAR)));
  },
  'File cart: it makes projectiles bigger'() {
    const radius = (filecart: number) => {
      startAs('hero').p = { filecart };
      spawn('manager', 420, 0).v = 0;
      while (!test.shots.length) step();
      return test.shots[0]!.r;
    };
    assert.strictEqual(radius(5), radius(0) * 1.5);
  },
  'Achievements: standing your ground and by the skin of your teeth count the moment a final boss falls'() {
    /* actions: what the player does before the final boss shows up and while fighting it */
    const earned = (
      k: FoeId,
      {
        before,
        during,
        place = 'office',
        health = 1e6,
      }: { before?: boolean; during?: boolean; place?: PlaceId; health?: number } = {},
    ) => {
      startAs('hero', { place });
      game.p.w = {};
      game.p.hp = game.p.mh = 1e6;
      const roll = () => {
        game.p.rollWait = 0;
        test.roll();
        step();
      };
      if (before) roll();
      const boss = (game.boss = spawn(k, 400, 0));
      if (during) roll();
      game.p.hp = health;
      hit(boss, 1e9);
      return (['noroll', 'closecall'] as const).filter((id) => test.S.achievements.includes(id));
    };
    assert.deepStrictEqual(earned('manager'), ['noroll']);
    assert.deepStrictEqual(earned('manager', { before: true }), ['noroll']);
    assert.deepStrictEqual(earned('manager', { during: true }), []);
    assert.deepStrictEqual(earned('update', { place: 'server' }), ['noroll']);
    assert.deepStrictEqual(earned('printer', { health: 5 }), []);
    const { CLOSE_CALL } = CAREER;
    assert.deepStrictEqual(earned('manager', { during: true, health: CLOSE_CALL }), ['closecall']);
    assert.deepStrictEqual(earned('manager', { during: true, health: CLOSE_CALL + 0.1 }), []);
    for (const { achievements } of Object.values(LANGUAGES))
      assert(achievements.closecall.text.includes(String(CLOSE_CALL)));
  },
  'Achievements: winning without promotions, without gear and under stress counts on every floor'() {
    const ids = ['ownsteam', 'minimalist', 'resilient', 'burnout'] as const,
      earned = ({
        w = { stapler: 5 },
        gear = {},
        stress = 0,
        win = true,
        shift,
      }: {
        w?: Player['w'];
        gear?: Player['p'];
        stress?: number;
        win?: boolean;
        shift?: Shift | null;
      } = {}) => {
        startAs('hero', { place: 'canteen', stress, maxStress: { canteen: 8 } }, shift);
        Object.assign(game.p, { w, p: gear });
        test.finish(win);
        return ids.filter((k) => test.S.achievements.includes(k));
      };
    assert.deepStrictEqual(earned(), ['ownsteam', 'minimalist']);
    assert.deepStrictEqual(earned({ win: false, stress: 8 }), []);
    assert.deepStrictEqual(earned({ gear: { caffeine: 1 } }), ['ownsteam']);
    const promoted = { w: { stapler: 6 }, gear: { caffeine: 5 } };
    assert.deepStrictEqual(earned(promoted), []);
    assert.deepStrictEqual(earned({ ...promoted, stress: 4 }), []);
    assert.deepStrictEqual(earned({ ...promoted, stress: 5 }), ['resilient']);
    assert.deepStrictEqual(earned({ ...promoted, stress: 8 }), ['resilient', 'burnout']);
    /* the daily shift has no stress */
    assert.deepStrictEqual(earned({ ...promoted, stress: 8, shift: day(2026, 12, 25) }), []);
    const { resilient, burnout } = CAREER.ACHIEVEMENTS;
    assert(burnout.stress! <= DAYS.STRESS.length);
    for (const { achievements } of Object.values(LANGUAGES)) {
      assert(achievements.resilient.text.includes(String(resilient.stress)));
      assert(achievements.burnout.text.includes(String(burnout.stress)));
    }
    Object.assign(test.S, { stress: 0, maxStress: {} });
  },
  'Achievements: "Impressive résumé" needs every weapon promoted once, in any number of runs'() {
    const { S } = test,
      all = Object.keys(WEAPONS.WEAP);
    S.promoted = [];
    startAs('hero');
    for (const [i, k] of all.entries()) {
      assert.deepStrictEqual(progress('resume'), [i, all.length]);
      assert(!S.achievements.includes('resume'), k);
      const p = startAs('hero', { achievements: [...S.achievements] });
      p.w = { [k]: 5 };
      p.p = { [WEAPONS.WEAP[k].mate]: 1 };
      /* promoting it twice counts once */
      for (let n = 0; n < (i ? 1 : 2); n++) {
        p.w[k] = 5;
        for (let tries = 0; p.w[k] < 6; tries++) {
          assert(tries < 500, k);
          p.xp = p.need;
          step();
          const card = test.deal.findIndex((o) => o.evo);
          if (card < 0) test.decline();
          else test.choose(card);
        }
      }
    }
    assert(S.achievements.includes('resume'));
    S.promoted = [];
  },
  'Achievements: "Met everyone" needs everyone in the overview, no matter on which floor'() {
    const { S } = test,
      before = S.defeated,
      nobody = () =>
        Object.fromEntries(Object.keys(DAYS.PLACES).map((k) => [k, {}])) as Career['defeated'],
      all = new Set(Object.keys(DAYS.PLACES).flatMap((place) => foesOf(place).map((o) => o.k))),
      earned = (defeated: Career['defeated']) => {
        S.defeated = defeated;
        startAs('hero');
        test.finish(false);
        return S.achievements.includes('everyone');
      };
    /* each of them really can be defeated and is then counted */
    S.defeated = nobody();
    for (const place of Object.keys(DAYS.PLACES))
      for (const { k } of foesOf(place)) {
        startAs('hero', { place });
        game.p.w = {};
        game.p.hp = game.p.mh = 1e9;
        const e = spawn(k, 300, 0);
        for (let i = 0; !S.defeated[place][k]; i++) {
          assert(i < 50, `${k} on ${place}`);
          for (const o of game.foes.includes(e) ? [...game.foes] : [e]) if (!o.dead) hit(o, 1e9);
          step();
          if (test.s.state !== 'play') break;
        }
        assert(S.defeated[place][k], `${k} on ${place}`);
      }
    assert.strictEqual(earned(S.defeated), true);
    assert.deepStrictEqual(progress('everyone'), [all.size, all.size]);
    const some = nobody();
    for (const k of [...all].slice(1)) some.archive![k] = 1;
    assert.strictEqual(earned(some), false);
    assert.deepStrictEqual(progress('everyone'), [all.size - 1, all.size]);
    some.office![[...all][0]!] = 1;
    assert.strictEqual(earned(some), true);
    S.defeated = before;
  },
  'Achievements: "Tinkerer" needs a win with both variants of the same weapon'() {
    const { S } = test;
    S.variantWins = [];
    const [stapler, mugs] = (['stapler', 'mugs'] as const).map(
      (k) => Object.keys(WEAPONS.VARIANTS[k]) as VariantId[],
    );
    const earned = (
      character: CharacterId,
      weapon: WeaponId,
      id: VariantId,
      win = true,
      shift?: Shift | null,
    ) => {
      startAs(character, { variants: { owned: [id], chosen: { [weapon]: id } } }, shift);
      test.finish(win);
      return S.achievements.includes('tinkerer');
    };
    assert.strictEqual(earned('hero', 'stapler', stapler![0]!), false);
    assert.strictEqual(earned('intern', 'mugs', mugs![1]!), false);
    assert.strictEqual(earned('hero', 'stapler', stapler![1]!, false), false);
    assert.strictEqual(earned('hero', 'stapler', stapler![1]!, true, day(2026, 12, 25)), false);
    assert.strictEqual(earned('hero', 'stapler', stapler![1]!), true);
    Object.assign(S, { variants: { owned: [], chosen: {} }, variantWins: [] });
  },
  'Achievements: "Regular" counts the days of the daily shift, not the attempts'() {
    const { S } = test,
      { DAILY_SHIFTS } = CAREER;
    Object.assign(S, { shifts: [], shift: null });
    const play = (date: number, seconds = MIN_TIME) => {
      startAs('hero', {}, day(2026, 12, date));
      game.T = seconds;
      test.finish(false);
      return S.achievements.includes('dailyregular');
    };
    assert.strictEqual(play(1, 5), false);
    assert.deepStrictEqual(progress('dailyregular'), [0, DAILY_SHIFTS]);
    for (let i = 1; i < DAILY_SHIFTS; i++) {
      assert.strictEqual(play(i * 2), false);
      assert.strictEqual(play(i * 2), false);
    }
    assert.deepStrictEqual(progress('dailyregular'), [DAILY_SHIFTS - 1, DAILY_SHIFTS]);
    /* an ordinary workday is no daily shift */
    startAs('hero');
    game.T = MIN_TIME;
    test.finish(false);
    assert.strictEqual(S.shifts.length, DAILY_SHIFTS - 1);
    assert.strictEqual(play(28), true);
    for (const { achievements } of Object.values(LANGUAGES))
      assert(achievements.dailyregular.text.includes(String(DAILY_SHIFTS)));
    const broken = JSON.stringify({ shifts: ['2026-12-25', 7, 'gone', '2026-12-25'], promoted: 3 });
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: broken }).shifts, ['2026-12-25']);
    Object.assign(S, { shifts: [], shift: null });
  },
  'Achievements: "Target reached" needs the highest stake and a target that was hit'() {
    const earned = (stake: number, win = true) => {
      startAs('hero', { money: 1000, goal: { k: 'weapons', stake } });
      test.finish(win);
      return test.S.achievements.includes('ambitious');
    };
    assert.strictEqual(earned(Math.max(...STAKES)), true);
    assert.strictEqual(earned(Math.max(...STAKES), false), false);
    assert.strictEqual(earned(STAKES[0]!), false);
  },
  'Achievements: "Time in lieu" counts the hours after the win, not the workday'() {
    const { OVERTIME } = CAREER,
      earned = () => test.S.achievements.includes('overtime'),
      p = startAs('hero');
    p.w = {};
    /* the clock jumps, nothing else happens */
    const at = (T: number) => {
      Object.assign(game, { T, hour: Math.floor((T + 0.1) / 60) });
      p.inv = 1e9;
      step();
    };
    at(900);
    assert(!earned());
    test.finish(true);
    document.getElementById('more')!.onclick!({} as PointerEvent);
    at(game.wonAt! + OVERTIME * 60 - 1);
    assert(!earned());
    at(game.wonAt! + OVERTIME * 60);
    assert(earned());
    for (const { achievements } of Object.values(LANGUAGES))
      assert(achievements.overtime.text.includes(String(OVERTIME)));
  },
  'Achievements: high values count as soon as they are reached, three at once are one more'() {
    const { ACHIEVEMENTS, HIGH_VALUES } = CAREER,
      /* what the player has right after picking the last piece */
      earned = (
        character: CharacterId,
        gear: Player['p'],
        {
          extras = {},
          ...options
        }: Partial<Career> & {
          extras?: Player['extras'];
        } = {},
      ) => {
        const p = startAs(character, options);
        checkValues();
        assert.deepStrictEqual(test.S.achievements, [], character + ' has it from the start');
        p.p = gear;
        p.extras = extras;
        for (const [k, level] of Object.entries(gear))
          p.mh += (WEAPONS.PASS[k].gives?.hp || 0) * level;
        checkValues();
        return test.S.achievements;
      };
    assert.deepStrictEqual(earned('apprentice', { sneakers: 5 }), []);
    assert.deepStrictEqual(earned('apprentice', { sneakers: 5 }, { extras: { shortcut: 1 } }), [
      'speedy',
    ]);
    assert.deepStrictEqual(earned('lead', { tiepin: 4 }), []);
    assert.deepStrictEqual(earned('lead', { tiepin: 5 }), ['doubled']);
    const penny = { upgrades: { penny: 10 } };
    assert.deepStrictEqual(earned('projectlead', { highlighter: 5 }), []);
    assert.deepStrictEqual(earned('projectlead', { highlighter: 5 }, penny), ['softspot']);
    assert.deepStrictEqual(earned('janitor', { thickskin: 5 }), []);
    assert.deepStrictEqual(earned('hero', { fruit: 5 }), []);
    assert.deepStrictEqual(earned('barista', { fruit: 5 }), ['selfhealing']);
    assert.deepStrictEqual(earned('receptionist', { magnet: 4 }), []);
    assert.deepStrictEqual(earned('receptionist', { magnet: 5 }), ['hoarder']);
    /* here less is better */
    assert.deepStrictEqual(earned('student', { caffeine: 3 }), []);
    assert.deepStrictEqual(earned('student', { caffeine: 4 }), ['piecework']);
    const two = { tiepin: 5, fruit: 5 },
      thermos = { upgrades: { thermos: 10 } };
    assert.deepStrictEqual(earned('lead', two, thermos), ['doubled', 'selfhealing']);
    assert.deepStrictEqual(
      earned('lead', { ...two, magnet: 5 }, { upgrades: { thermos: 10, nametag: 10 } }),
      ['doubled', 'selfhealing', 'hoarder', 'allrounder'],
    );
    /* picking a card is enough, the run does not have to be won */
    const p = startAs('janitor');
    p.mh = ACHIEVEMENTS.indestructible.value! - 1;
    /* the offers of an earlier check are still there, so only those of an open selection count */
    const offered = () => test.s.state === 'level' && test.deal.some((o) => o.k === 'thickskin');
    for (let i = 0; !offered(); i++) {
      assert(i < 500);
      p.w = { chair: 1 };
      p.p = { thickskin: 4 };
      p.xp = p.need;
      step();
      if (!offered()) test.decline();
    }
    assert(!test.S.achievements.includes('indestructible'));
    test.choose(test.deal.findIndex((o) => o.k === 'thickskin'));
    assert(test.S.achievements.includes('indestructible'));
    /* the texts name the limits */
    const high = Object.entries(ACHIEVEMENTS).filter(([, o]) => o.stat);
    for (const { achievements } of Object.values(LANGUAGES)) {
      for (const [k, { value }] of high) assert(achievements[k].text.includes(String(value)), k);
      assert(achievements.allrounder.text.includes(String(HIGH_VALUES)));
      assert(achievements.allrounder.text.includes(String(high.length)));
    }
  },
  'Achievements: "Clean bill of health" needs a win against the boss without the sick note'() {
    const earned = (
      upgrades: Career['upgrades'],
      used: boolean,
      place: PlaceId = 'office',
      win = true,
    ) => {
      startAs('hero', { place, upgrades });
      if (used) {
        hurt(1e6);
        assert.strictEqual(test.s.state, 'play');
      }
      test.finish(win);
      return test.S.achievements.includes('fit');
    };
    assert.strictEqual(earned({}, false), true);
    assert.strictEqual(earned({ sicknote: 1 }, false), true);
    assert.strictEqual(earned({ sicknote: 1 }, true), false);
    assert.strictEqual(earned({}, false, 'server'), false);
    assert.strictEqual(earned({}, false, 'office', false), false);
  },
  'Sales rep: carries five weapons and three pieces of gear, everyone else four and four'() {
    const achievements = Object.keys(CAREER.ACHIEVEMENTS);
    /* Keeps taking new things until nothing new is offered any more */
    const carried = (character: CharacterId, shift?: Shift | null) => {
      const p = startAs(character, { achievements: [...achievements] }, shift);
      for (let i = 0; i < 250; i++) {
        p.xp = p.need;
        p.inv = 1e6;
        step();
        test.choose(
          Math.max(
            0,
            test.deal.findIndex((o) => !o.x && !p.w[o.k as WeaponId] && !p.p[o.k as GearId]),
          ),
        );
      }
      return [p.w, p.p].map((o) => Object.keys(o).length);
    };
    assert.deepStrictEqual(carried('hero'), [4, 4]);
    assert.deepStrictEqual(carried('salesrep'), [5, 3]);
    const shift: Shift = { ...day(2027, 3, 3), character: 'salesrep' };
    assert.deepStrictEqual(carried('hero', shift), [5, 3]);
    assert.deepStrictEqual(
      traits('salesrep').map((o) => [o.text, o.good]),
      [
        ['+1 Waffenplatz', true],
        ['−1 Ausstattungsplatz', false],
      ],
    );
  },
  'Promotion round: the sales rep only has to promote as many weapons as they can'() {
    const settled = (character: CharacterId, promoted: number) => {
      const p = startAs(character, { money: 1000, goal: { k: 'promotions', stake: 100 } });
      Object.keys(WEAPONS.WEAP)
        .slice(0, promoted)
        .forEach((k) => (p.w[k] = 6));
      test.finish(true);
      return game.goal!.status;
    };
    assert.strictEqual(settled('hero', 3), 'failed');
    assert.strictEqual(settled('hero', 4), 'done');
    assert.strictEqual(settled('salesrep', 2), 'failed');
    assert.strictEqual(settled('salesrep', 3), 'done');
    assert(goalText('promotions', CAREER.CHARACTERS.salesrep).includes('3'));
    assert(goalText('promotions', CAREER.CHARACTERS.hero).includes('4'));
  },
  'Daily shift: all weapons appear, including locked ones'() {
    const all = [WEAPONS.WEAP, WEAPONS.PASS].flatMap(Object.keys);
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(test.S, { achievements: [], upgrades: {} });
    const found = new Set();
    for (let i = 0; i < 365; i++) {
      test.reset(day(2027, 1, 1 + i));
      test.s.p.xp = test.s.p.need;
      test.update(1 / 30);
      for (const o of test.deal) found.add(o.k);
    }
    /* Your own starting weapon is offered as a higher level, so it counts too */
    assert.deepStrictEqual([...found].sort(), all.sort());
  },
  'Small bonuses: they only come once weapons and gear are full, and they add up'() {
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    test.S.achievements = [];
    const EXTRAS = Object.keys(WEAPONS.EXTRAS),
      isExtra = (k?: OfferId) => (EXTRAS as (OfferId | undefined)[]).includes(k),
      weapons = ['stapler', 'mugs', 'punch', 'spill'] as const;
    /* Everything promoted and full, only one piece of gear still has levels left */
    const full = (missing: number, shift?: Shift | null) => {
      test.reset(shift);
      const { p } = game;
      p.w = Object.fromEntries(weapons.map((k) => [k, 6]));
      p.p = Object.fromEntries(weapons.map((k) => [WEAPONS.WEAP[k].mate, 5]));
      p.p.fruit! -= missing;
      return p;
    };
    const levelUp = () => {
      game.p.xp = game.p.need;
      test.update(1 / 30);
      assert.strictEqual(game.state, 'level');
      return test.deal.map((o) => o.k);
    };
    const pick = (k: OfferId) => {
      for (let i = 0; i < 200; i++) {
        const found = levelUp().indexOf(k);
        test.choose(Math.max(found, 0));
        if (found >= 0) return;
      }
      assert.fail(k + ' never appeared');
    };

    test.reset();
    assert(!levelUp().some((k) => isExtra(k)), 'Bonuses already at the beginning');

    full(1);
    const last = levelUp();
    assert.strictEqual(last[0], 'fruit');
    assert(isExtra(last[1]));
    assert.strictEqual(last[2], 'bread');

    for (let i = 0; i < 20; i++) {
      full(0);
      const [first, second, third] = levelUp();
      assert(isExtra(first) && isExtra(second) && first !== second);
      assert.strictEqual(third, 'bread');
    }

    const p = full(0),
      damage = mulD(),
      health = p.mh;
    for (const k of EXTRAS) for (let i = 0; i < 8; i++) pick(k);
    for (const k of EXTRAS) assert(p.extras[k]! >= 8);
    assert(Math.abs(mulD() / damage - 1 - p.extras.praise! * 0.02) < 1e-9);
    assert.strictEqual(p.mh, health + p.extras.cookie! * 5);
    /* They take up no slot and only apply to this run */
    assert.strictEqual(Object.keys(p.p).length, 4);
    test.reset();
    assert.deepStrictEqual(game.p.extras, {});

    /* Speed */
    const distance = (extras: Player['extras']) => {
      const right = (): Direction => [1, 0];
      right.manual = true;
      test.bot(right);
      test.reset();
      Object.assign(game.p, { extras });
      const x = game.p.x;
      test.update(1 / 30);
      return game.p.x - x;
    };
    assert(Math.abs(distance({ shortcut: 10 }) / distance({}) - 1.1) < 1e-6);
    test.bot(idle);

    /* Recharging, critical hits, healing and bosses: added up per kind, and the pauses never get to zero */
    test.reset();
    const values = () => [1 / mulC(), critChance(), healing(), bossFactor()],
      before = values();
    game.p.extras = { powerbar: 10, clover: 10, breeze: 10, priority: 10 };
    const [recharge, crit, heal, boss] = values().map((n, i) => [n, before[i]!] as const);
    assert(Math.abs(recharge![0] / recharge![1] - 1.2) < 1e-9);
    assert.strictEqual(crit![0] - crit![1], 20);
    assert(Math.abs(heal![0] - heal![1] - 1) < 1e-9);
    assert(Math.abs(boss![0] / boss![1] - 1.3) < 1e-9);
    game.p.extras = { powerbar: 1000 };
    assert(mulC() > 0);

    /* The same for everyone in the daily shift */
    const daily = (shift?: Shift | null) => (full(0, shift), levelUp());
    assert.strictEqual(daily(day(2027, 3, 3)).length, 3);
    assert.deepStrictEqual(daily(day(2027, 3, 3)), daily(day(2027, 3, 3)));
  },
  'Daily shift: same date, same conditions'() {
    assert.deepStrictEqual(day(2027, 3, 3), day(2027, 3, 3));
  },
  'Daily shift: Monday and the end of a quarter are recognised'() {
    assert.strictEqual(day(2027, 1, 4).day, 1);
    assert.strictEqual(day(2027, 1, 5).day, 0);
    for (const [m, t] of [
      [3, 31],
      [6, 30],
      [9, 30],
      [12, 31],
    ])
      assert.strictEqual(day(2027, m!, t!).day, 2);
  },
  'Daily shift: same upgrade offers on the same day, different ones on the next'() {
    assert.strictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 3)));
    assert.notStrictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 4)));
  },
  'Daily shift: all characters appear'() {
    const figures = new Set(Array.from({ length: 365 }, (_, i) => day(2027, 1, i + 1).character));
    assert.deepStrictEqual([...figures].sort(), Object.keys(CAREER.CHARACTERS).sort());
  },
  'Daily shift: the open-plan office appears on about 40% of the days, the other floors on 12% each'() {
    const share = Object.fromEntries(Object.keys(DAYS.PLACES).map((k) => [k, 0])),
      n = 3000;
    for (let i = 0; i < n; i++) share[day(2027, 1, i + 1).place]! += 1 / n;
    for (const place in share)
      assert(Math.abs(share[place]! - ({ office: 0.4 }[place] ?? 0.1)) < 0.03, place);
  },
  'Characters: every weapon has exactly one character, all except the first have a task'() {
    const list = Object.values(CAREER.CHARACTERS);
    assert.deepStrictEqual(list.map((o) => o.w).sort(), Object.keys(WEAPONS.WEAP).sort());
    for (const o of list.slice(1)) assert(LANGUAGES.de.office.tasks[o.unlock!], o.w);
  },
  'Characters: they are unlocked by tasks with the starting weapon'() {
    /* Plays with a promoted weapon and returns the new characters after the promotion and after the end */
    const unlocked = (
      weapon: WeaponId,
      win: boolean,
      achievements: AchievementId[] = [],
      shift?: Shift | null,
    ) => {
      Object.assign(test.S, { owned: ['hero'], character: 'hero', day: 0, place: 'office' });
      test.S.achievements = achievements;
      test.reset(shift);
      const p = test.s.p;
      p.w[weapon] = 5;
      p.p[WEAPONS.WEAP[weapon].mate] = 1;
      p.hp = p.mh = 1e6;
      for (let i = 0; i < 50 && p.w[weapon] < 6; i++) {
        p.lv = 1;
        p.xp = p.need;
        test.update(1 / 30);
        test.choose(
          Math.max(
            0,
            test.deal.findIndex((o) => o.evo && o.k === weapon),
          ),
        );
      }
      assert.strictEqual(p.w[weapon], 6);
      const early = test.S.owned.slice(1).join();
      test.finish(win);
      return [early, test.S.owned.slice(1).join()];
    };
    assert.deepStrictEqual(unlocked('mugs', false), ['intern', 'intern']);
    assert.deepStrictEqual(unlocked('punch', false), ['accountant', 'accountant']);
    assert.deepStrictEqual(unlocked('spill', false), ['barista', 'barista']);
    assert.deepStrictEqual(unlocked('chair', false, ['crowd']), ['', '']);
    assert.deepStrictEqual(unlocked('chair', true, ['crowd']), ['', 'janitor']);
    assert.deepStrictEqual(unlocked('plant', true, ['manager']), ['', 'gardener']);
    assert.deepStrictEqual(unlocked('plant', true, [], day(2027, 3, 3)), ['', '']);
  },
  'Characters: those starting with a weapon available from the beginning only need a promotion and come first'() {
    const list = Object.values(CAREER.CHARACTERS).slice(1),
      tasks = list.map((o) => (WEAPONS.WEAP[o.w].requires ? 'win' : 'promote'));
    assert.deepStrictEqual(
      list.map((o) => o.unlock),
      tasks,
    );
    assert.deepStrictEqual(tasks, [...tasks].sort());
  },
  'Characters: the HR office shows all of them, in the order in which their weapons are unlocked'() {
    assert.deepStrictEqual([...CAREER.TEAM].sort(), Object.keys(CAREER.CHARACTERS).sort());
    test.office();
    const shown = document
      .getElementById('people')!
      .innerHTML.matchAll(/<button id="character-(\w+)"/g);
    assert.deepStrictEqual(
      Array.from(shown, (m) => m[1]),
      CAREER.TEAM,
    );
    /* whoever needs no achievement comes first, the last floor that brings a weapon comes last */
    const locked = CAREER.TEAM.map((k) => !!WEAPONS.WEAP[CAREER.CHARACTERS[k].w].requires);
    assert.deepStrictEqual(
      locked,
      [...locked].sort((a, b) => +a - +b),
    );
    assert.strictEqual(CAREER.CHARACTERS[CAREER.TEAM.at(-1)!].w, CAREER.ACHIEVEMENTS.executive.w);
  },
  'Characters: locked ones cannot be selected in the HR office, not even with a lot of money'() {
    const people = document.getElementById('people')!,
      profile = document.getElementById('profile')!,
      look = (k: CharacterId) =>
        people.onclick!({
          target: { closest: () => ({ id: 'character-' + k, dataset: { k } }) },
        } as unknown as PointerEvent);
    Object.assign(test.S, { money: 1e6, owned: ['hero', 'lead'], character: 'hero' });
    test.office();
    for (const k of Object.keys(CAREER.CHARACTERS)) {
      const locked = !test.S.owned.includes(k),
        before = test.S.character;
      look(k);
      assert.strictEqual(test.S.character, locked ? before : k, k);
      /* but looking at them shows what is missing, and nothing to buy for them */
      assert(profile.innerHTML.includes(texts.characters[k].name), k);
      assert.strictEqual(profile.innerHTML.includes('class="lock"'), locked, k);
      assert.strictEqual(document.getElementById('training')!.hidden, locked, k);
    }
    look('hero');
  },
  'Characters: bonuses and penalties are shown with signs in the selected language'() {
    const list = (k: CharacterId) => traits(k).map((o) => (o.good ? 'good ' : 'bad ') + o.text);
    assert.deepStrictEqual(list('hero'), []);
    assert.deepStrictEqual(list('it'), ['bad −15 Leben', 'good −14 % Ladezeit']);
    assert(list('intern').includes('good +18 % Geschwindigkeit'));
    try {
      setLanguage('en');
      assert(list('barista').includes('good +0.8 health per second'));
    } finally {
      setLanguage('de');
    }
  },
  'Result: large damage is shortened to thousands and then to millions'() {
    try {
      const expected: [keyof typeof LANGUAGES, string[]][] = [
        ['de', ['2794', '10 Tsd.', '999 Tsd.', '1,0 Mio.', '3,3 Mio.']],
        ['en', ['2794', '10k', '999k', '1.0M', '3.3M']],
        ['es', ['2794', '10 mil', '999 mil', '1,0 M', '3,3 M']],
        ['fr', ['2794', '10 k', '999 k', '1,0 M', '3,3 M']],
      ];
      for (const [language, list] of expected) {
        setLanguage(language);
        assert.deepStrictEqual(
          [2794.3, 10_000, 999_499, 999_500, 3_275_000].map((n) =>
            shortNumber(n).replace(/\s/g, ' '),
          ),
          list,
          language,
        );
      }
    } finally {
      setLanguage('de');
    }
  },
  'Sidebar: bonuses from character, shop, gear and small bonuses add up'() {
    const list = () => currentBonuses().map((o) => (o.good ? 'good ' : 'bad ') + o.text);
    Object.assign(test.S, { day: 0, place: 'office', character: 'hero', upgrades: {} });
    test.reset();
    assert.deepStrictEqual(list(), []);
    Object.assign(test.S, { character: 'it', upgrades: { glasses: 2, council: 2, sicknote: 1 } });
    test.reset();
    const { p } = test.s;
    p.p = { tiepin: 1, caffeine: 1, magazine: 3 };
    p.extras = { praise: 1 };
    assert.deepStrictEqual(list(), [
      'bad −15 Leben',
      'good +19 % Schaden',
      'good −20,9 % Ladezeit',
      'good +3 Schuss (Blaster)',
      'good +2 Schuss (Tacker, Gummiband)',
      'good +2 Mal neu mischen',
      'good Krankenschein',
    ]);
    /* Every upgrade is included, except those that only change the beginning of the run */
    for (const k in CAREER.UPGRADES) {
      Object.assign(test.S, { character: 'hero', upgrades: { [k]: 1 } });
      test.reset();
      assert.strictEqual(list().length, { regular: 0, flextime: 0, insoles: 2 }[k] ?? 1, k);
    }
    Object.assign(test.S, { character: 'salesrep', upgrades: {} });
    test.reset();
    assert.deepStrictEqual(list(), ['good +1 Waffenplatz', 'bad −1 Ausstattungsplatz']);
  },
  'Shop: all upgrades together cost what planning/decisions.md says, every price is round, none falls and at most three in a row are the same'() {
    const prices = Object.values(CAREER.UPGRADES).map(({ p }) => p);
    assert.strictEqual(
      prices.flat().reduce((sum, p) => sum + p, 0),
      74000,
    );
    for (const p of prices)
      for (const [i, price] of p.entries())
        assert.ok(
          price >= (p[i - 1] ?? 50) &&
            price > (p[i - 3] ?? 0) &&
            price % (price < 1000 ? 50 : 500) === 0,
          p.join(),
        );
  },
  'Small bonuses: every one has an icon with its number and an explanation of its total'() {
    Object.assign(test.S, { day: 0, place: 'office', character: 'hero', upgrades: {} });
    test.reset();
    const bar = document.getElementById('slots')!,
      extras = Object.keys(WEAPONS.EXTRAS);
    assert.doesNotMatch(bar.innerHTML, /class="extras"/);
    game.p.extras = { clover: 3, praise: 12 };
    slots();
    assert.match(bar.innerHTML, /class="extras".*data-k="praise".*>12<.*data-k="clover".*>3</);
    assert.match(explain('praise'), /Fleißsternchen, 12×.*\+24 % Schaden.*2 % mehr Schaden/);
    try {
      game.p.extras = Object.fromEntries(extras.map((k) => [k, 7]));
      for (const language of Object.keys(LANGUAGES)) {
        setLanguage(language);
        for (const k of extras) {
          assert.match(explain(k), /class="good"/, `${language} ${k}`);
          assert.doesNotMatch(explain(k), /undefined|NaN|null/, `${language} ${k}`);
        }
      }
    } finally {
      setLanguage('de');
    }
  },
  'Pause: the table shows every value and its sources add up to it'() {
    const fields = Object.values(STATS).flatMap(
        (o) => Object.entries(o) as [StatField, { base: number; factor?: boolean }][],
      ),
      upgrades = Object.fromEntries(Object.keys(CAREER.UPGRADES).map((k) => [k, 1]));
    Object.assign(test.S, { day: 0, place: 'office', character: 'hero', upgrades: {} });
    test.reset();
    for (const [field] of fields) assert.deepStrictEqual(sources(field), [], field);
    assert.doesNotMatch(statTable(), /good|bad|sicknote/);

    try {
      for (const character of Object.keys(CAREER.CHARACTERS)) {
        Object.assign(test.S, { character, upgrades });
        test.reset();
        const { p } = game;
        p.p = Object.fromEntries(Object.keys(WEAPONS.PASS).map((k) => [k, 3]));
        p.extras = Object.fromEntries(Object.keys(WEAPONS.EXTRAS).map((k) => [k, 2]));
        /* health is added when picking */
        p.mh += 3 * WEAPONS.PASS.thickskin.gives!.hp! + 2 * WEAPONS.EXTRAS.cookie.n;
        for (const [field, { base, factor }] of fields) {
          const from: Record<string, number> = {};
          for (const o of sources(field)) from[o.from] = (from[o.from] || 0) + o.n;
          const parts = Object.values(from),
            expected = factor
              ? parts.reduce((n, part) => n * (1 + part / 100), 100)
              : parts.reduce((n, part) => n + part, base);
          assert(Math.abs(valueOf(field) - expected) <= 0.51, `${character} ${field} ${expected}`);
        }
        for (const language of Object.keys(LANGUAGES)) {
          setLanguage(language);
          const all = [statTable(), ...fields.map(([field]) => explainStat(field))].join();
          assert.doesNotMatch(all, /undefined|NaN|null/, `${language} ${character}`);
        }
      }
      setLanguage('de');
      Object.assign(test.S, { character: 'it', upgrades: { sicknote: 1 } });
      test.reset();
      game.p.p = { caffeine: 1 };
      assert.match(statTable(), /stat bad" data-stat="hp".*?85</);
      assert.match(statTable(), /stat good" data-stat="cd".*?79,1\u00a0%</);
      assert.match(statTable(), /Krankenschein/);
      assert.match(
        explainStat('cd'),
        /Figur: .*−14\u00a0%.*Koffeintabletten.*−8\u00a0%.*multipliziert/,
      );
      /* used up */
      game.p.rev = 0;
      assert.doesNotMatch(statTable(), /Krankenschein/);
    } finally {
      setLanguage('de');
    }
  },
  'Pause: the cards show the values with which the weapons really attack'() {
    /* What a weapon leaves behind when it attacks, and the names of the fields there */
    const TRACES: Partial<Record<WeaponId, [keyof Game, Record<string, string>]>> = {
      stapler: ['shots', { dmg: 'd', pierce: 'pc' }],
      punch: ['shots', { dmg: 'd', pierce: 'pc' }],
      blaster: ['shots', { dmg: 'd', bounces: 'bounce' }],
      spill: ['pools', { dmg: 'd', reach: 'r', duration: 't' }],
      chair: ['chairs', { dmg: 'd', bounces: 'b', size: 'r' }],
      rubberband: ['bands', { dmg: 'd', jumps: 'j' }],
      plant: ['plants', { dmg: 'd', reach: 'R', duration: 't', targets: 'targets' }],
      briefcase: ['cases', { dmg: 'd', reach: 'reach', size: 'r' }],
      mail: ['waves', { dmg: 'd', reach: 'R' }],
      sticky: ['notes', { dmg: 'd', reach: 'R' }],
      fan: ['gusts', { dmg: 'd', reach: 'R', push: 'push' }],
      mop: ['swings', { dmg: 'd', reach: 'R', push: 'push' }],
      bell: ['bells', { dmg: 'd', reach: 'R' }],
      syringe: ['shots', { dmg: 'd', pierce: 'pc', heal: 'heal' }],
      flashlight: ['beams', { dmg: 'd', reach: 'R', width: 'width' }],
    };
    Object.assign(test.S, { day: 0, place: 'office', character: 'gardener', upgrades: {} });
    try {
      for (const k of Object.keys(WEAPONS.WEAP))
        for (let level = 1; level <= 6; level++) {
          test.reset();
          const { p } = game;
          p.w = { [k]: level };
          p.p = Object.fromEntries(Object.keys(WEAPONS.PASS).map((g) => [g, 3]));
          p.cd = { [k]: 0 };
          spawn('mail', p.x + 60, p.y);
          const shown = Object.fromEntries(weaponValues(k).map((o) => [o.field, o.value])),
            close = (real: number, field: string) =>
              assert(
                Math.abs(real - shown[field]!) < 1e-6,
                `${k} ${level} ${field}: ${real}, shown ${shown[field]}`,
              );
          fire(0);
          if (TRACES[k]) {
            const [list, names] = TRACES[k],
              things = game[list] as unknown as Record<string, number>[];
            for (const [field, name] of Object.entries(names))
              /* bonuses for damage and knockback only count when hitting */
              close(
                things[0]![name]! *
                  (field === 'dmg' ? mulD() : field === 'push' ? pushFactor() : 1),
                field,
              );
            /* The darts of a burst follow one by one */
            if (k !== 'blaster' || level === 6) {
              if ('count' in shown) close(things.length, 'count');
              else assert.strictEqual(things.length, 1);
              close(p.cd[k]!, 'cd');
            }
          }
          if (k === 'laser' && level < 6) {
            close(p.lasT, 'duration');
            close(p.cd[k]! - p.lasT, 'cd');
          }
          for (const language of Object.keys(LANGUAGES)) {
            setLanguage(language);
            assert.doesNotMatch(weaponRows(k), /undefined|NaN|null/, `${language} ${k} ${level}`);
          }
        }
    } finally {
      setLanguage('de');
    }
  },
  'Sidebar: every weapon and piece of gear is explained at every level in all languages'() {
    Object.assign(test.S, { character: 'hero', upgrades: {} });
    test.reset();
    const { p } = test.s;
    try {
      for (const language of Object.keys(LANGUAGES)) {
        setLanguage(language);
        for (const k of Object.keys(WEAPONS.WEAP))
          for (let level = 1; level <= 6; level++) {
            p.w = { [k]: level };
            assert.doesNotMatch(explain(k), /undefined|NaN|null/, `${language} ${k} ${level}`);
          }
        for (const k of Object.keys(WEAPONS.PASS))
          for (let level = 1; level <= 5; level++) {
            p.p = { [k]: level };
            const text = explain(k);
            assert.doesNotMatch(text, /undefined|NaN|null/, `${language} ${k} ${level}`);
            assert.match(text, /<li class="good">/, `${language} ${k} without effect`);
          }
      }
    } finally {
      setLanguage('de');
    }
    /* with the bonuses that currently apply: 10 damage and 24% more, two staples and one extra */
    p.w = { stapler: 2 };
    p.p = { tiepin: 2, magazine: 1 };
    assert.match(explain('stapler'), /Schaden pro Treffer: 12<.*Anzahl: 3</);
    assert.match(explain('tiepin'), /\+24 % Schaden/);
    p.w = { spill: 1, mail: 1 };
    assert.match(explain('spill'), /Schaden pro Sekunde: 22<.*Anzahl: 1</);
    assert.match(explain('mail'), /Schaden pro Treffer: 17</);
    assert.doesNotMatch(explain('mail'), /Anzahl/);
  },
  'Promotion: gear names its weapon and weapons their gear, highlighted if carried, secret if locked'() {
    const { S } = test,
      { achievements } = S;
    startIdle();
    const { p } = test.s;
    try {
      S.achievements = [];
      p.w = { mugs: 1 };
      p.p = {};
      /* pale without the counterpart, highlighted with it */
      assert.match(promotionHint('caffeine'), /class="promotion ".*„Tacker“/);
      assert.match(promotionHint('stapler'), /class="promotion ".*„Koffeintabletten“/);
      p.w = { stapler: 1 };
      p.p = { caffeine: 1 };
      assert.match(promotionHint('caffeine'), /carried.*„Tacker“/);
      assert.match(promotionHint('stapler'), /carried.*„Koffeintabletten“/);
      /* also at higher levels, until the weapon is promoted */
      p.w.stapler = p.p.caffeine = 5;
      assert.match(promotionHint('caffeine'), /„Tacker“/);
      assert.match(explain('caffeine'), /„Tacker“/);
      p.w.stapler = 6;
      assert.strictEqual(promotionHint('caffeine'), '');
      assert.strictEqual(promotionHint('stapler'), '');
      /* locked weapons and gear stay secret unless you carry them */
      assert.match(promotionHint('sneakers'), /„\?\?\?“/);
      assert.match(promotionHint('laser'), /„\?\?\?“/);
      p.w.chair = 1;
      assert.match(promotionHint('sneakers'), /carried.*„Bürostuhl“/);
      delete p.w.chair;
      S.achievements = ['crowd'];
      assert.match(promotionHint('sneakers'), /class="promotion ".*„Bürostuhl“/);
    } finally {
      S.achievements = achievements;
    }
  },
  'Workshop: a variant is paid once, needs a win with the character and can be swapped for free'() {
    const { S } = test;
    Object.assign(S, { money: 400, winners: [], variants: { owned: [], chosen: {} } });
    assert.strictEqual(pickVariant('hero', 'plier'), null, 'no win yet');
    S.winners = ['hero'];
    assert.strictEqual(pickVariant('hero', 'espresso'), null, 'variant of another weapon');
    assert.strictEqual(pickVariant('hero', 'plier'), 'bought');
    assert.strictEqual(S.money, 400 - WEAPONS.VARIANT_PRICE);
    assert.strictEqual(pickVariant('hero', 'heavyduty'), null, 'not enough money');
    assert.strictEqual(pickVariant('hero', ''), 'chosen');
    assert.strictEqual(chosenVariant('stapler'), '');
    assert.strictEqual(pickVariant('hero', 'plier'), 'chosen');
    assert.strictEqual(S.money, 400 - WEAPONS.VARIANT_PRICE);
    assert.deepStrictEqual(S.variants, { owned: ['plier'], chosen: { stapler: 'plier' } });

    /* variants not bought, unknown ones and those of another weapon are dropped when loading */
    const load = (variants: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, variants }) }).variants;
    assert.deepStrictEqual(
      load({
        owned: ['espresso', 'plier', 'gone'],
        chosen: { stapler: 'heavyduty', mugs: 'espresso', punch: 'plier', gone: 'gone' },
      }),
      { owned: ['plier', 'espresso'], chosen: { mugs: 'espresso' } },
    );
    for (const broken of [null, 5, 'plier', { owned: 3, chosen: 7 }])
      assert.deepStrictEqual(load(broken), { owned: [], chosen: {} });
    S.variants = { owned: [], chosen: {} };
  },
  'Workshop: a variant only applies to the own starting weapon and never in the daily shift'() {
    const { S } = test,
      original = (k: WeaponId) => WEAPONS.WEAP[k].s[0];
    Object.assign(S, { character: 'hero', upgrades: {} });
    S.variants = { owned: ['heavyduty', 'jumbo'], chosen: { stapler: 'heavyduty', mugs: 'jumbo' } };
    try {
      test.reset();
      assert.strictEqual(variantId('stapler'), 'heavyduty');
      const [count, dmg, cd, pierce] = weaponLevel('stapler', 1);
      assert.deepStrictEqual([count, pierce], [1, 2]);
      assert(dmg > original('stapler')![1]! && cd > original('stapler')![2]!);
      /* mugs found by the clerk are ordinary ones */
      assert.strictEqual(weaponLevel('mugs', 1), original('mugs'));
      test.reset(null, 'marathon');
      assert.strictEqual(variantId('stapler'), 'heavyduty', 'marathon');
      test.reset({ ...test.dailyShift(), character: 'hero' });
      assert.strictEqual(weaponLevel('stapler', 1), original('stapler'));
    } finally {
      S.variants = { owned: [], chosen: {} };
      test.reset();
    }
  },
  'Workshop: every variant has sound values, better and worse sides and attacks at every level'() {
    const { S } = test,
      ids = Object.values(WEAPONS.VARIANTS).flatMap(Object.keys);
    assert.strictEqual(new Set(ids).size, ids.length);
    try {
      for (const [k, variants] of Object.entries(WEAPONS.VARIANTS)) {
        assert.strictEqual(Object.keys(variants).length, 2, k);
        const { fields } = WEAPONS.WEAP[k],
          character = Object.keys(CAREER.CHARACTERS).find((c) => CAREER.CHARACTERS[c].w === k);
        for (const [id, { times = {}, plus = {} }] of Object.entries(
          variants as Record<VariantId, Variant>,
        )) {
          for (const field of Object.keys({ ...times, ...plus }))
            assert(fields.includes(field), id);
          Object.assign(S, { character, day: 0, place: 'office', upgrades: {} });
          S.variants = { owned: [id], chosen: { [k]: id } };
          test.reset();
          assert.strictEqual(variantOf(k), (variants as Record<VariantId, Variant>)[id], id);
          for (let level = 1; level <= 6; level++) {
            const values = weaponLevel(k, level);
            fields.forEach((field, i) => {
              const n = values[i];
              /* a promoted laser never goes out */
              if (n === undefined) return;
              assert(
                n >= (['pierce', 'bounces'].includes(field) ? 0 : 1e-3),
                `${id} ${field} ${n}`,
              );
              if (['count', 'pierce'].includes(field)) assert(Number.isInteger(n), id);
            });
            game.p.w = { [k]: level };
            game.p.cd = {};
            game.foes = [];
            const e = spawn('mail', game.p.x + 60, game.p.y);
            e.hp = e.mh = 1e6;
            for (let i = 0; i < 60; i++) fire(0.05);
            const lists = [
                'shots',
                'pools',
                'chairs',
                'waves',
                'bands',
                'plants',
                'cases',
                'notes',
                'ducks',
                'ink',
                'swings',
                'bells',
                'beams',
              ] as const,
              made = lists.reduce((n, list) => n + game[list].length, game.gusts.length);
            assert(k === 'mugs' ? game.p.spin > 0 : k === 'laser' ? game.p.las > 0 : made > 0, id);
            draw(1);
            for (const language of Object.keys(LANGUAGES)) {
              setLanguage(language);
              const list = variantChanges(k, id),
                text = [explain(k), weaponRows(k), ...list.map((o) => o.text)].join();
              assert.doesNotMatch(text, /undefined|NaN|null/, `${language} ${id}`);
              assert(level > 5 || explain(k).includes(LANGUAGES[language].variants[id].name), id);
            }
            setLanguage('de');
          }
        }
      }
    } finally {
      setLanguage('de');
      S.variants = { owned: [], chosen: {} };
      Object.assign(S, { character: 'hero' });
      test.reset();
    }
  },
  'Level up: every level states exactly what changes about the weapon'() {
    const list = (k: WeaponId, level: number) =>
      weaponChanges(k, level).map((o) => (o.good ? 'good ' : 'bad ') + o.text);
    try {
      for (const language of Object.keys(LANGUAGES)) {
        setLanguage(language);
        for (const k of Object.keys(WEAPONS.WEAP))
          for (let level = 1; level <= 5; level++) {
            const text = list(k, level).join();
            assert.match(text, /good /, `${language} ${k} ${level}`);
            assert.doesNotMatch(text, /undefined|NaN|null/, `${language} ${k} ${level}`);
          }
        /* The texts of the gear state the same percentages that apply */
        for (const [k, { gives, top }] of Object.entries(WEAPONS.PASS))
          for (const n of [...Object.values(gives!), ...Object.values(top || {})])
            if (Math.abs(n) > 1)
              assert.match(LANGUAGES[language].gear[k].text, new RegExp(`\\b${Math.abs(n)}\\b`), k);
      }
    } finally {
      setLanguage('de');
    }
    /* Damage 10 to 14, pause 0.66 to 0.6 seconds, plus one more hit */
    assert.deepStrictEqual(list('stapler', 2), [
      'good +40 % Schaden',
      'good −9 % Ladezeit',
      'good +1 Treffer je Geschoss',
    ]);
    assert.deepStrictEqual(list('mugs', 1).slice(0, 2), ['good +1 Tasse', 'good +10 % Schaden']);
    assert.deepStrictEqual(list('blaster', 5)[0], 'bad −1 Pfeil');
  },
  'Characters: new characters are saved and loaded again'() {
    const all = Object.keys(CAREER.CHARACTERS),
      saved = { ...SAVE, owned: all, winners: all, character: 'gardener' };
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: JSON.stringify(saved) }), saved);
  },
  'Characters: their traits take effect during the run'() {
    Object.assign(test.S, { day: 0, place: 'office', achievements: [], upgrades: {} });
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    /* Healing and experience in one time step, damage of a hit, reshuffles and pay */
    const measure = (character: CharacterId) => {
      test.S.character = character;
      test.reset();
      const p = test.s.p,
        r = { rolls: test.rolls, heal: 0, xp: 0, damage: 0, range: 0, pay: 0 };
      p.hp = 10;
      p.need = 1e6;
      p.cd[CAREER.CHARACTERS[character].w] = 1e6;
      test.s.gems.push({ x: 0, y: 0, v: 100, k: 'clip3', go: 0, t: 0 });
      test.update(0.1);
      r.heal = p.hp - 10;
      r.xp = p.xp;
      r.damage = mulD();
      r.range = rangeFactor();
      const money = (test.S.money = 0);
      test.at(480);
      test.finish(false);
      r.pay = test.S.money - money;
      return r;
    };
    const hero = measure('hero');
    assert(measure('barista').heal > hero.heal * 2);
    assert(measure('lead').xp < hero.xp);
    assert(measure('lead').damage > hero.damage);
    assert(measure('gardener').range > hero.range);
    assert.strictEqual(measure('apprentice').rolls, hero.rolls + 1);
    startAs('receptionist');
    assert.strictEqual(game.vetoes, 2);
    startAs('hero');
    assert.strictEqual(game.vetoes, 1);
    assert.strictEqual(measure('accountant').pay, hero.pay * 1.25);
  },
  'Achievements: "Team spirit" needs the first four characters, "Company outing" all of them'() {
    const win = (character: CharacterId, winners: CharacterId[]) => {
      Object.assign(test.S, { character, day: 0, place: 'office', winners, achievements: [] });
      test.reset();
      test.finish(true);
      return (['team', 'allstaff'] as const).filter((k) => test.S.achievements.includes(k));
    };
    const all = Object.keys(CAREER.CHARACTERS);
    assert.deepStrictEqual(win('it', ['hero', 'intern', 'janitor']), ['team']);
    assert.deepStrictEqual(win('barista', ['hero', 'intern', 'janitor']), []);
    assert.deepStrictEqual(win(all.at(-1)!, all.slice(0, -1)), ['team', 'allstaff']);
    assert.deepStrictEqual(win(all.at(-1)!, all.slice(0, -2)), ['team']);
    /* anyone who already earned the achievement with fewer characters keeps it */
    const saved = JSON.stringify({ achievements: ['allstaff'], winners: ['hero'] });
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: saved }).achievements, ['allstaff']);
  },
  'Shop purchases take effect on a normal day, but not in the daily shift'() {
    assert(maxHealth({ cushion: 10 }) === maxHealth({}) + 40);
    assert.strictEqual(maxHealth({ cushion: 5 }, day(2027, 3, 3)), maxHealth({}, day(2027, 3, 3)));
  },
  'Shop: thermos flask, name tag, training course and dismissal protection take effect per level'() {
    /* Healing, experience, pickup range and pause after a hit */
    const measure = (upgrades: Career['upgrades']) => {
      const p = startIdle();
      test.S.upgrades = upgrades;
      p.mh = 200;
      p.hp = 100;
      test.update(0.1);
      const heal = (p.hp - 100) / 0.1;
      const gem = (x: number) => ({ x, y: 0, v: 100, k: 'clip3', go: 0, t: 0 });
      game.gems = [gem(0)];
      test.update(0.001);
      const { xp } = p;
      let reach = 40;
      for (let go = 1; go; reach++) {
        game.gems = [gem(reach)];
        test.update(0.0001);
        ({ go } = game.gems[0]!);
      }
      p.inv = 0;
      hurt(1);
      return { heal, xp, reach, pause: p.inv };
    };
    const without = measure({}),
      near = (a: number, b: number, tolerance = 0.01) =>
        assert(Math.abs(a - b) < tolerance, `${a} instead of ${b}`);
    for (const n of [1, 10]) {
      near(measure({ thermos: n }).heal, without.heal + 0.05 * n);
      near(measure({ course: n }).xp, without.xp * (1 + 0.006 * n));
      near(measure({ nametag: n }).reach, without.reach * (1 + 0.05 * n), 1.5);
      near(measure({ protection: n }).pause, without.pause + 0.01 * n, 0.001);
    }
  },
  'Shop: the upgrades for weapons take effect per level, but not in the daily shift'() {
    const EFFECTS: Record<string, [() => number, (n: number) => number]> = {
      penny: [critChance, (n: number) => BASE.crit + 0.3 * n],
      emphasis: [critDamage, (n: number) => BASE.critDmg + 2 * n],
      rhetoric: [bossFactor, (n: number) => 1 + 0.01 * n],
      extension: [durationFactor, (n: number) => 1 + 0.02 * n],
      elbows: [pushFactor, (n: number) => 1 + 0.03 * n],
      floorplan: [rangeFactor, (n: number) => 1 + 0.005 * n],
      binder: [mulC, (n: number) => 1 - 0.003 * n],
    };
    for (const [k, [value, expected]] of Object.entries(EFFECTS))
      for (const n of [0, 1, 10]) {
        startAs('hero', { upgrades: { [k]: n } });
        assert(Math.abs(value!() - expected!(n)) < 1e-9, `${k} ${n}: ${value!()}`);
        startAs('hero', { upgrades: { [k]: n } }, day(2027, 3, 3));
        assert.strictEqual(value!(), expected!(0), k + ' daily shift');
      }
    Object.assign(test.S, { upgrades: {} });
  },
  'Shop: with the requisition slip only the 12:00 boss leaves more material, once per day'() {
    const { S } = test,
      bosses: Record<string, FoeId> = { printer: 'printer', meeting: 'meeting' };
    const found = (
      requisition: number,
      keys: BossRole[],
      shift?: Shift | null,
      marathon?: boolean,
    ) => {
      startAs('hero', { upgrades: { requisition } }, shift);
      if (marathon) test.reset(null, 'marathon');
      S.materials = {};
      game.p.w = {};
      for (const k of keys) hit(spawn(bosses[k]!, 300, 0), 1e6, 'mail');
      step();
      return S.materials.clips || 0;
    };
    assert.deepStrictEqual(
      [0, 1, 2].map((n) => found(n, ['printer'])),
      [1, 2, 3],
    );
    assert.strictEqual(found(2, ['printer', 'printer']), 3);
    assert.strictEqual(found(2, ['meeting']), 1);
    assert.strictEqual(found(2, ['printer'], day(2027, 3, 3)), 0);
    assert.strictEqual(found(2, ['printer'], undefined, true), 0);
    Object.assign(S, { materials: {}, upgrades: {} });
  },
  'Shop: below 30% health the thermos flask heals twice as much'() {
    const heal = (thermos: number, hp: number) => {
      const p = startIdle();
      test.S.upgrades = { thermos };
      p.mh = 100;
      p.hp = hp;
      test.update(0.1);
      return (p.hp - hp) / 0.1;
    };
    for (const [hp, factor] of [
      [29, 2],
      [31, 1],
    ] as const)
      assert(Math.abs(heal(10, hp!) - heal(0, hp!) - 0.5 * factor!) < 0.001, String(hp));
  },
  'Shop: with soft insoles the dodge roll recharges sooner, but not in the daily shift'() {
    const wait = (insoles: number, shift?: Shift | null) => {
      startIdle();
      test.S.upgrades = { insoles };
      test.reset(shift);
      test.roll();
      step();
      return game.p.rollWait;
    };
    const { every } = DAYS.ROLL,
      near = (a: number, b: number) => assert(Math.abs(a - b) < 0.001, `${a} instead of ${b}`);
    near(wait(0), every);
    near(wait(5), every * 0.9);
    near(wait(10), every * 0.8);
    near(wait(10, day(2027, 3, 3)), every);
  },
  'Shop: the finished training course gives four cards at every fifth level'() {
    /* Number of cards when reaching this level, also after dismissing one */
    const cards = (course: number, level: number, shift?: Shift | null) => {
      startIdle();
      test.S.upgrades = { course };
      test.reset(shift);
      Object.assign(game.p, { lv: level - 1, xp: 1, need: 1 });
      step();
      const n = test.deal.length;
      test.strike(0);
      assert.strictEqual(test.deal.length, n);
      assert.strictEqual(new Set(test.deal.map((o) => o.k)).size, n);
      return n;
    };
    assert.deepStrictEqual(
      [4, 5, 6, 10].map((level) => cards(10, level)),
      [3, 4, 3, 4],
    );
    assert.strictEqual(cards(9, 5), 3);
    assert.strictEqual(cards(10, 5, day(2027, 3, 3)), 3);
  },
  'Shop: bought reshuffles and dismissals that are left pay €10 each after a win'() {
    const pay = (upgrades: Career['upgrades'], win: boolean, change = () => {}) => {
      startAs('hero', { upgrades });
      change();
      const before = test.S.money;
      test.finish(win);
      return test.S.money - before;
    };
    const all = { council: 3, veto: 2 },
      base = pay({}, true);
    assert.strictEqual(pay(all, true), base + 50);
    /* the ones everyone has pay nothing */
    assert.strictEqual(
      pay(all, true, () => {
        game.rolls = 2;
        game.vetoes = 0;
      }),
      base + 20,
    );
    assert.strictEqual(pay(all, false), pay({}, false));
    /* overtime does not pay it a second time and takes nothing back */
    pay(all, true);
    const before = test.S.money;
    game.rolls = 0;
    test.finish(false);
    assert.strictEqual(test.S.money, before);
  },
  'Shop: it shows what an upgrade gives now and at the next level'() {
    const shown = (upgrades: Career['upgrades']) => {
      Object.assign(test.S, { upgrades });
      test.office();
      return document.getElementById('upgrades')!.innerHTML.replaceAll('\u00a0', ' ');
    };
    assert(!shown({}).includes('class="total"'));
    assert(shown({ glasses: 3 }).includes('Jetzt 6 %, danach 8 %<'));
    assert(shown({ course: 3 }).includes('Jetzt 1,8 %, danach 2,4 %<'));
    assert(shown({ insoles: 10 }).includes('Jetzt 10 % (Rolle 20 %)<'));
  },
  'Shop: with meal vouchers sandwich and cake heal more, the cake lasts just as long'() {
    const eat = (vouchers: number) => {
      const p = startIdle();
      test.S.upgrades = { vouchers };
      p.hp = 100;
      game.gems = [{ x: 0, y: 0, k: 'bread', go: 0, t: 0 }];
      test.update(0.0001);
      const bread = p.hp - 100;
      p.hp = 100;
      game.cake = { x: 0, y: 0, hp: 60, t: 30 };
      test.update(1);
      return [bread, p.hp - 100, 60 - game.cake.hp];
    };
    const [bread, cake, used] = eat(0),
      more = eat(6);
    assert(Math.abs(more[0]! - bread! * 1.3) < 0.01);
    assert(Math.abs(more[1]! - 0.15 - (cake! - 0.15) * 1.3) < 0.01);
    assert(Math.abs(more[2]! - used!) < 0.01);
  },
  'Shop: reserved desk and flexitime give a head start, but not in the daily shift'() {
    startIdle();
    const start = (upgrades: Career['upgrades'], shift?: Shift | null) => {
      test.S.upgrades = upgrades;
      test.reset(shift);
      return [game.p.w[game.character.w], test.s.state];
    };
    assert.deepStrictEqual(start({}), [1, 'play']);
    assert.deepStrictEqual(start({ regular: 1 }), [2, 'play']);
    assert.deepStrictEqual(start({ flextime: 1 }), [1, 'level']);
    assert.strictEqual(test.deal.length, 3);
    test.choose(0);
    assert.strictEqual(test.s.state, 'play');
    assert.deepStrictEqual(start({ regular: 1, flextime: 1 }, day(2027, 3, 3)), [1, 'play']);
  },
  'Offers: one card always improves something you carry, as long as that is possible'() {
    const improving = () =>
      test.deal.filter((o) => !o.x && (game.p.w[o.k as WeaponId] || game.p.p[o.k as GearId]));
    const levelUp = (w: Player['w'], p = {}) => {
      Object.assign(game.p, { w: { ...w }, p: { ...p }, xp: 1, need: 1 });
      step();
      assert.strictEqual(test.deal.length, 3);
      assert.strictEqual(new Set(test.deal.map((o) => o.k)).size, 3);
    };
    const achievements = Object.keys(CAREER.ACHIEVEMENTS);
    for (const shift of [undefined, day(2027, 3, 3)]) {
      startAs('hero', { achievements }, shift);
      for (let i = 0; i < 200; i++) {
        levelUp({ stapler: 1 });
        assert.deepStrictEqual(
          improving().map((o) => o.k),
          ['stapler'],
        );
        /* the replacement after dismissing keeps to it as well */
        game.vetoes = 1;
        game.banned = [];
        levelUp({ stapler: 1, mugs: 1 });
        test.strike(test.deal.indexOf(improving()[0]!));
        assert(improving().length > 0);
        game.banned = [];
        test.choose(0);
      }
      /* nothing to improve: weapon at level 5 without its counterpart, or dismissed */
      levelUp({ stapler: 5 });
      assert.strictEqual(improving().length, 0);
      test.choose(0);
      game.banned = ['stapler'];
      levelUp({ stapler: 1 });
      assert.strictEqual(improving().length, 0);
      test.choose(0);
    }
  },
  'Offers: gear that promotes one of your weapons comes three times as often as other gear'() {
    startAs('hero', { achievements: Object.keys(CAREER.ACHIEVEMENTS) });
    const count: Partial<Record<OfferId, number>> = {};
    let first = 0;
    /* Only the first card counts, the ones after it depend on what is already gone */
    for (let i = 0; i < 4000; i++) {
      Object.assign(game.p, { w: { stapler: 5 }, p: {}, xp: 1, need: 1 });
      step();
      const [o] = test.deal;
      if (o!.ps) {
        count[o!.k] = (count[o!.k] || 0) + 1;
        first++;
      }
      test.choose(0);
    }
    const others = Object.keys(WEAPONS.PASS).length - 1,
      factor = count.caffeine! / ((first - count.caffeine!) / others);
    assert(Math.abs(factor - MATCHING_GEAR) < 1, `${factor.toFixed(2)} times as often`);
  },
  'Packing list: weapons left at home are not offered, except in the daily shift'() {
    const { S } = test,
      achievements = Object.keys(CAREER.ACHIEVEMENTS),
      offered = () => {
        const seen = new Set();
        for (let i = 0; i < 300; i++) {
          Object.assign(game.p, { w: { stapler: 1 }, p: {}, xp: 1, need: 1 });
          step();
          for (const o of test.deal) seen.add(o.k);
          test.choose(0);
        }
        return seen;
      };
    try {
      startAs('hero', { achievements, leftAtHome: ['mugs', 'pen', 'bell'] });
      const seen = offered();
      for (const k in WEAPONS.WEAP)
        assert.strictEqual(seen.has(k), !['mugs', 'pen', 'bell'].includes(k), k);
      /* it takes no dismissal, and the list survives the day */
      assert.strictEqual(test.vetoes, 1);
      test.strike(0);
      assert.deepStrictEqual(S.leftAtHome, ['mugs', 'pen', 'bell']);
      test.reset(null, 'marathon');
      assert.deepStrictEqual(game.banned, ['mugs', 'pen', 'bell'], 'marathon');
      /* the same offers in the daily shift with and without a list */
      const shift = day(2027, 3, 3);
      const offers = (leftAtHome: WeaponId[]) => {
        startAs('hero', { achievements, leftAtHome }, shift);
        assert.deepStrictEqual(game.banned, []);
        return Array.from({ length: 5 }, () => {
          game.p.xp = game.p.need = 1;
          step();
          const list = test.deal.map((o) => o.k);
          test.choose(0);
          return list;
        });
      };
      assert.deepStrictEqual(offers(['mugs', 'pen', 'bell']), offers([]));
    } finally {
      S.leftAtHome = [];
    }
  },
  'Packing list: three weapons at most, enough come along and the starting weapon always does'() {
    const { S } = test,
      { max, keep } = WEAPONS.PACKING,
      locked = Object.values(WEAPONS.WEAP).filter((o) => o.requires),
      open = Object.keys(WEAPONS.WEAP).length - locked.length,
      unlock = (n: number) =>
        Object.assign(S, {
          character: 'hero',
          leftAtHome: [],
          achievements: locked.slice(0, n - open).map((o) => o.requires),
        });
    try {
      for (const [n, limit] of [
        [open, 0],
        [keep, 0],
        [keep + 1, 1],
        [keep + max, max],
        [open + locked.length, max],
      ] as const) {
        unlock(n!);
        assert.strictEqual(homeLimit(), limit, n + ' weapons');
        for (const k of Object.keys(WEAPONS.WEAP)) togglePacked(k);
        assert.strictEqual(leftAtHome().length, limit, n + ' weapons');
        assert(!leftAtHome().includes('stapler'));
      }
      /* locked weapons and the starting weapon cannot be left at home, everything else can be packed again */
      unlock(keep + 1);
      assert.strictEqual(togglePacked('stapler'), false);
      assert.strictEqual(togglePacked('bell'), false);
      assert(togglePacked('mugs') && togglePacked('mugs'));
      assert.deepStrictEqual(S.leftAtHome, []);
      /* another character brings the weapon along, with this one it stays at home again */
      unlock(open + locked.length);
      const list = ['mugs', 'pen', 'bell'] as const;
      list.forEach((k) => togglePacked(k));
      const other = Object.keys(CAREER.CHARACTERS).find((c) => CAREER.CHARACTERS[c].w === 'mugs');
      S.character = other!;
      assert.deepStrictEqual(leftAtHome(), ['pen', 'bell']);
      S.character = 'hero';
      assert.deepStrictEqual(leftAtHome(), list);
      /* unless a new entry needs the place */
      S.character = other!;
      assert(togglePacked('fan'));
      assert.deepStrictEqual(S.leftAtHome, ['pen', 'bell', 'fan']);

      const load = (value: unknown) =>
        loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, leftAtHome: value }) }).leftAtHome;
      assert.deepStrictEqual(load(['pen', 'gone', 7, 'mugs']), ['mugs', 'pen']);
      assert.strictEqual(load(Object.keys(WEAPONS.WEAP)).length, max);
      for (const broken of [null, 5, 'mugs', {}]) assert.deepStrictEqual(load(broken), []);
    } finally {
      Object.assign(S, { character: 'hero', leftAtHome: [], achievements: [] });
    }
  },
  'Dismissing: dismissed items do not come back that day, the other cards stay'() {
    startIdle();
    test.S.upgrades = { veto: 1 };
    test.reset();
    game.p.need = game.p.xp = 1;
    step();
    const before = test.deal.map((o) => o.k);
    test.strike(1);
    const after = test.deal.map((o) => o.k);
    assert.deepStrictEqual([after[0], after[2]], [before[0], before[2]]);
    assert.strictEqual(new Set([...after, before[1]]).size, 4);
    assert.strictEqual(test.vetoes, 1);
    test.strike(1);
    /* more than bought is not possible */
    test.strike(1);
    assert.strictEqual(test.vetoes, 0);
    const banned: OfferId[] = [...game.banned];
    assert.strictEqual(banned.length, 2);
    test.choose(0);
    for (let i = 0; i < 200; i++) {
      Object.assign(game.p, { w: { stapler: 1 }, p: {}, xp: 1, need: 1 });
      step();
      assert(!test.deal.some((o) => banned.includes(o.k)));
      test.choose(0);
    }
    /* on the next day everything is back */
    test.reset();
    assert.deepStrictEqual([test.vetoes, game.banned], [2, []]);
  },
  'Dismissing: everyone may do it once a day, Veto does not count in the daily shift'() {
    startIdle();
    const shift = day(2027, 3, 3);
    const strikes = (upgrades: Career['upgrades'], d?: Shift | null) => {
      test.S.upgrades = upgrades;
      test.reset(d);
      return test.vetoes;
    };
    assert.deepStrictEqual([strikes({}), strikes({ veto: 2 })], [1, 3]);
    assert.strictEqual(strikes({ veto: 2 }, shift), 1);
    /* dismissing the same thing also leads to the same offers afterwards */
    const offers = () => {
      test.reset(shift);
      const list = [];
      for (let i = 0; i < 5; i++) {
        game.p.xp = game.p.need = 1;
        step();
        if (i === 1) test.strike(2);
        list.push(test.deal.map((o) => o.k));
        test.choose(0);
      }
      return list;
    };
    assert.deepStrictEqual(offers(), offers());
  },
  'Dismissing: promotions, small bonuses and the sandwich cannot be dismissed'() {
    startIdle();
    test.S.upgrades = { veto: 2 };
    test.reset();
    /* only the promotion is left, the rest is full */
    const full = Object.keys(WEAPONS.WEAP).slice(0, 4);
    game.p.w = Object.fromEntries(full.map((k, i) => [k, i ? 6 : 5]));
    game.p.p = Object.fromEntries(full.map((k) => [WEAPONS.WEAP[k].mate, 5]));
    game.p.xp = game.p.need;
    step();
    const offered = test.deal.map((o) => o.k);
    assert.deepStrictEqual([offered.length, offered[0], offered[2]], [3, full[0], 'bread']);
    for (const i of [0, 1, 2]) test.strike(i);
    assert.deepStrictEqual([test.vetoes, test.deal.map((o) => o.k)], [3, offered]);
  },
  'Statistics: every run counts once, overtime does not change that'() {
    test.S.rounds = [];
    startAs('intern', { place: 'server', day: 1, upgrades: { cushion: 5, glasses: 4 } });
    test.finish(true);
    test.finish(false);
    const p = startAs('hero');
    p.hp = 0;
    test.finish(false);
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: storage[SAVE_KEY]! }).rounds, [
      {
        character: 'intern',
        place: 'server',
        day: 1,
        stress: 0,
        upgrades: 9,
        won: true,
        daily: false,
      },
      {
        character: 'hero',
        place: 'office',
        day: 0,
        stress: 0,
        upgrades: 0,
        won: false,
        daily: false,
      },
    ]);
    const { total, places, days, characters, upgrades } = statistics();
    assert.deepStrictEqual(total, { rounds: 2, wins: 1 });
    assert.deepStrictEqual(places, [
      { k: 'office', rounds: 1, wins: 0 },
      { k: 'server', rounds: 1, wins: 1 },
    ]);
    assert.deepStrictEqual(days[1], { k: 1, rounds: 1, wins: 1 });
    assert.deepStrictEqual(characters[1], { k: 'intern', rounds: 1, wins: 1 });
    assert.deepStrictEqual(upgrades, [
      { k: 0, rounds: 1, wins: 0 },
      { k: 1, rounds: 1, wins: 1 },
    ]);
  },
  'Characters: the details show the highest stress won, the different workdays, the weapon tier and the seminars'() {
    Object.assign(test.S, { rounds: [], wins: {}, owned: ['hero', 'intern'], tiers: {} });
    const play = (win: boolean, day: number, stress: number, shift?: Shift | null) => {
      const p = startAs('intern', { day, stress, maxStress: { office: 10 } }, shift);
      if (!win) p.hp = 0;
      test.finish(win);
    };
    play(true, 1, 4);
    play(true, 1, 2);
    play(true, 0, 0);
    /* neither losses nor the daily shift count */
    play(false, 2, 9);
    play(true, 0, 0, test.dailyShift(new Date(2026, 11, 26)));
    assert.deepStrictEqual(test.S.wins, { intern: { stress: 4, days: [1, 0] } });
    test.S.tiers = { [CAREER.CHARACTERS.intern.w]: 2 };
    test.S.seminars = { intern: 1 };
    const values = (k: CharacterId) => {
      test.S.character = k;
      test.office();
      return Array.from(
        document.getElementById('profile')!.innerHTML.matchAll(/<dd>(.*?)<\/dd>/g),
        (m) => m[1],
      );
    };
    assert.deepStrictEqual(values('intern'), ['4/10', '2/5', '2/3', '1/3']);
    assert.deepStrictEqual(values('hero'), ['0/10', '0/5', '0/3', '0/3']);
    assert.deepStrictEqual(values('it'), [], 'locked');
    test.S.character = 'hero';
  },
  'Stress: the card of an unlocked floor shows how far it is unlocked there'() {
    const { office, server } = DAYS.PLACES;
    Object.assign(test.S, { achievements: [office.achievement], maxStress: { office: 4 } });
    const values = () => {
      test.office();
      return document
        .getElementById('places')!
        .innerHTML.split('<button')
        .slice(1, 4)
        .map((card) => card.match(/<dd>(.*?)<\/dd>/)?.[1]);
    };
    assert.deepStrictEqual(values(), ['4/10', '0/10', undefined]);
    /* the first win brings level 1 */
    test.S.achievements.push(server.achievement);
    assert.deepStrictEqual(values(), ['4/10', '1/10', '0/10']);
  },
  'Portraits: the highest stress level won shows in the face, the background and on a stamp'() {
    assert.deepStrictEqual([0, 4, 5, 9, 10].map(moodOf), [0, 0, 1, 1, 2]);
    assert.deepStrictEqual([0, 1, 2, 8, 9, 10].map(sceneStep), [0, 0, 1, 4, 4, 5]);
    const picture = (stress: number) => {
      Object.assign(test.S, {
        owned: ['hero'],
        wins: stress ? { hero: { stress, days: [0] } } : {},
      });
      test.office();
      const card = document.getElementById('people')!.innerHTML.split('</div>')[0]!,
        /* the start screen shows the same picture of the chosen character */
        shown = card.slice(card.indexOf('<div class="picture">')) + '</div>';
      assert.strictEqual(characterPicture('hero'), shown);
      return [
        shown.match(/--scene(\d)/)?.[1],
        shown.match(/<b class="stamp (\w+)"[^>]*>(\d+)/)?.slice(1),
      ];
    };
    assert.deepStrictEqual(picture(0), [undefined, undefined]);
    assert.deepStrictEqual(picture(1), [undefined, ['bronze', '1']]);
    assert.deepStrictEqual(picture(5), ['2', ['silver', '5']]);
    assert.deepStrictEqual(picture(10), ['5', ['gold', '10']]);
  },
  'Characters: what they have won survives loading, broken values do not'() {
    const load = (career: object) =>
        loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, rounds: [], ...career }) }).wins,
      hero = { stress: 3, days: [0, 4] };
    assert.deepStrictEqual(load({ wins: { hero } }), { hero });
    assert.deepStrictEqual(
      load({
        wins: { hero: { stress: 'x', days: [2, 9, 'y'] }, it: null, intern: { days: 5 }, x: hero },
      }),
      { hero: { stress: 0, days: [2] } },
    );
    for (const wins of [undefined, null, 5, 'abc']) assert.deepStrictEqual(load({ wins }), {});
    /* wins that only the statistics know */
    const run = { character: 'it', place: 'office', day: 2, stress: 5, won: true };
    assert.deepStrictEqual(
      load({
        wins: {},
        rounds: [run, { ...run, day: 1, won: false }, { ...run, day: 0, daily: true }],
      }),
      { it: { stress: 5, days: [2] } },
    );
  },
  'Statistics: quitting counts as a loss, but not shortly after the start'() {
    test.S.rounds = [];
    startAs('hero');
    game.T = MIN_TIME - 1;
    test.finish(false);
    assert.strictEqual(test.S.rounds.length, 0);
    /* losing that early, however, is a loss */
    startAs('hero').hp = 0;
    test.finish(false);
    startAs('hero');
    game.T = MIN_TIME;
    test.finish(false);
    assert.deepStrictEqual(statistics().total, { rounds: 2, wins: 0 });
  },
  'Statistics: the daily shift counts separately and without upgrades'() {
    test.S.rounds = [];
    startAs('hero', { upgrades: { cushion: 5 } }, test.dailyShift(new Date(2026, 11, 26)));
    test.finish(true);
    const { total, daily, places } = statistics();
    assert.deepStrictEqual([total.rounds, daily, places], [0, { rounds: 1, wins: 1 }, []]);
    assert.strictEqual(test.S.rounds[0]!.upgrades, 0);
  },
  'Statistics: unknown entries are dropped when loading, and so are the oldest runs'() {
    const good = {
        character: 'it',
        place: 'office',
        day: 2,
        stress: 4,
        upgrades: 3,
        won: true,
        daily: false,
      },
      load = (rounds: unknown) => loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, rounds }) });
    const loaded = load([
      null,
      { ...good, character: 'x' },
      { ...good, place: 'x' },
      { ...good, day: 9 },
      { ...good, day: 'length' },
      good,
    ]);
    assert.deepStrictEqual(loaded.rounds, [good]);
    for (const broken of [undefined, null, 5, 'abc', {}]) {
      const { rounds, money } = load(broken);
      assert.deepStrictEqual([rounds, money], [[], SAVE.money]);
    }
    test.S.rounds = Array(ROUND_LIMIT).fill(good);
    startAs('hero').hp = 0;
    test.finish(false);
    assert.strictEqual(test.S.rounds.length, ROUND_LIMIT);
    assert.strictEqual(test.S.rounds.at(-1)!.character, 'hero');
    test.S.rounds = [];
  },
  'Enemy overview: it lists exactly who appears on a floor, each with name, text and picture'() {
    for (const place of Object.keys(DAYS.PLACES)) {
      const listed = foesOf(place).map((o) => o.k),
        seen = new Set();
      startAs('hero', { place });
      for (let hour = 0; hour < DAYS.DAY.length; hour++) {
        for (const boss of [{}, SECOND].map((turns) => bossAt(hour, place, turns)))
          if (boss === 'ceo') BOARD.members.forEach((k) => seen.add(k));
          else if (boss) seen.add(boss);
        for (const k of DAYS.DAY[hour]!)
          for (let i = 0; i < 60; i++) {
            game.foes = [];
            game.lastSpawn = {};
            const e = spawn(k, 500, 500);
            seen.add(e.k);
            if (e.f.parts) seen.add(spawn(e.f.parts, 500, 500).k);
          }
      }
      assert.deepStrictEqual([...listed].sort(), [...seen].sort(), place);
      for (const k of listed) assert(foeName(k) && foeText(k) && ART[k], k);
    }
    const hours = Object.fromEntries(foesOf('server').map((o) => [o.k, o.hour]));
    assert.deepStrictEqual([hours.error, hours.miniad, hours.update], [0, 5, 8]);
  },
  'Enemy overview: defeats count per floor and are saved, copies do not count'() {
    test.S.defeated = loadSave({}).defeated;
    startAs('hero', { place: 'canteen' });
    const defeat = (k: FoeId, by?: Foe) => hit(spawn(k, 500, 500, by), 1e9, 'stapler'),
      entry = (place: PlaceId, k: FoeId) => foesOf(place).find((o) => o.k === k);
    defeat('sneezer');
    defeat('sneezer');
    defeat('pea', spawn('waffle', 900, 900));
    assert.deepStrictEqual(entry('canteen', 'sneezer'), {
      k: 'sneezer',
      hour: 5,
      count: 2,
      known: true,
    });
    /* known everywhere, but not defeated there yet */
    assert.deepStrictEqual(
      [entry('office', 'sneezer')!.known, entry('office', 'sneezer')!.count],
      [true, 0],
    );
    assert.strictEqual(entry('canteen', 'pea')!.known, false);
    test.finish(false);
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: storage[SAVE_KEY]! }).defeated, {
      office: {},
      server: {},
      canteen: { sneezer: 2 },
      mailroom: {},
      archive: {},
      executive: {},
      carpark: {},
    });
  },
  'Enemy overview: unknown and broken entries are dropped when loading'() {
    const load = (defeated: unknown) =>
        loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, defeated }) }).defeated,
      empty = load(undefined);
    assert.deepStrictEqual(
      load({
        office: { note: 3, x: 5, mail: 'a', binder: -2, phone: null },
        x: { note: 1 },
        server: 7,
      }),
      { ...empty, office: { note: 3 } },
    );
    for (const broken of [null, 5, 'abc', []]) assert.deepStrictEqual(load(broken), empty);
  },
  'Stress: A win unlocks the next level on this floor only, up to the last one'() {
    const { S } = test,
      win = (place: PlaceId, stress: number, shift?: Shift | null) => {
        startAs('hero', { place, stress, achievements: [...S.achievements] }, shift);
        test.finish(true);
      };
    Object.assign(S, { achievements: [], maxStress: {} });
    win('office', 5);
    assert.strictEqual(game.stress, 0);
    assert.deepStrictEqual([maxStress('office'), maxStress('server')], [1, 0]);
    win('office', 0);
    assert.strictEqual(maxStress('office'), 1);
    for (let n = 1; n <= DAYS.STRESS.length; n++) {
      win('office', n);
      assert.strictEqual(game.stress, n);
      assert.strictEqual(maxStress('office'), Math.min(n + 1, DAYS.STRESS.length));
    }
    /* The choice stays, but only counts as far as the floor allows */
    S.place = 'server';
    assert.deepStrictEqual([S.stress, currentStress()], [DAYS.STRESS.length, 0]);
    /* A loss unlocks nothing */
    S.maxStress = { office: 2 };
    startAs('hero', { stress: 2 });
    test.finish(false);
    assert.strictEqual(maxStress('office'), 2);
  },
  'Stress: The daily shift has none and unlocks no further level'() {
    const { S } = test;
    startAs('hero', { stress: 2, maxStress: { office: 2 } }, day(2026, 12, 29));
    assert.strictEqual(game.stress, 0);
    test.finish(true);
    assert.strictEqual(S.maxStress.office, 2);
  },
  'Stress: Every level raises damage, health and pay by the same amount, on every floor'() {
    const highest = DAYS.STRESS.length,
      { dm, hp } = DAYS.STRESS_RISE,
      places = Object.keys(DAYS.PLACES);
    const at = (place: PlaceId, stress: number) => {
      const p = startAs('hero', { place, stress, maxStress: { [place]: highest }, money: 0 });
      p.w = {};
      p.hp = 50;
      step();
      const heal = p.hp - 50;
      p.hp = p.mh = 1e4;
      p.inv = 0;
      hurt(10);
      const damage = 1e4 - p.hp;
      test.roll();
      step();
      const note = spawn('note', 900, 900).hp,
        boss = spawn('printer', 900, 900).hp,
        wait = p.rollWait;
      game.T = 480;
      game.kills = 0;
      test.finish(true);
      return { heal, damage, wait, note, boss, money: game.paid };
    };
    const close = (a: number, b: number) =>
      assert(Math.abs(a - b) < 1e-6 * Math.max(1, b), `${a} instead of ${b}`);
    for (const place of places) {
      const base = at(place, 0);
      for (let n = 1; n <= highest; n++) {
        const now = at(place, n);
        close(now.damage, base.damage * (1 + n * dm));
        close(now.note, base.note * (1 + n * hp));
        /* the same as without stress */
        for (const k of ['boss', 'heal', 'wait'] as const) close(now[k], base[k]);
        /* both are rounded, and the factor makes the difference of the first one bigger */
        const factor = 1 + n * DAYS.STRESS_PAY;
        assert(Math.abs(now.money - base.money * factor) <= (1 + factor) / 2, 'pay ' + n);
      }
    }
    Object.assign(test.S, { stress: 0, maxStress: {}, place: 'office' });
  },
  'Stress: The texts name the sum of all levels, and special levels say what they bring'() {
    const { dm, hp } = DAYS.STRESS_RISE,
      rise = (n: number) => texts.stress.rise(Math.round(n * dm * 100), Math.round(n * hp * 100));
    let special = 0;
    for (const [i, { k, ...values }] of DAYS.STRESS.entries()) {
      const isSpecial = Object.keys(values).length > 0,
        text = drawback(i + 1);
      assert(text.startsWith(rise(i + 1)), text);
      assert.strictEqual(text.length > rise(i + 1).length, isSpecial, k);
      assert.strictEqual(!!(texts.stress.levels[k] as { text?: string }).text, isSpecial, k);
      special += +isSpecial;
      game.stress = i + 1;
      const status = stressStatus();
      /* the sum only once, and one sentence or more for every special level so far */
      assert(status.includes(rise(i + 1)) && !status.includes(rise(i)), status);
      for (const [j] of DAYS.STRESS.slice(0, i + 1).entries())
        assert(
          status.includes(
            drawback(j + 1)
              .slice(rise(j + 1).length)
              .trim(),
          ),
          status,
        );
    }
    assert(special < DAYS.STRESS.length / 2);
    assert.strictEqual(stressFactor('dm', 0), 1);
    game.stress = 0;
    assert.strictEqual(stressStatus(), '');
  },
  'Stress: From level 4 on, a second boss comes along, and only the final boss ends the day'() {
    for (const place of Object.keys(DAYS.PLACES))
      for (const [stress, count] of [
        [3, 1],
        [4, 2],
      ])
        for (const m of [3, 6, 8]) {
          startAs('hero', { place, stress, maxStress: { [place]: 5 } });
          game.p.hp = game.p.mh = 1e9;
          game.T = m * 60;
          step();
          /* The board counts as one */
          const bosses = game.foes.filter(
            (e) => e.f.boss && !e.f.part && (!e.board || e.board.members[0] === e),
          );
          assert.strictEqual(bosses.length, count, [place, stress, m].join(' '));
          if (count === 1 || m < 8) continue;
          const extra = bosses.find((e) => e !== game.boss && !e.board);
          hit(extra!, 1e9);
          assert.strictEqual(game.won, false);
          assert(game.boss && !game.boss.dead);
          const main = game.boss.board?.members || [game.boss];
          /* the boss has to get out of the company car first */
          for (const e of [...main]) if (e.k === 'companycar') e.foot = true;
          for (const e of [...main]) hit(e, 1e9);
          for (const e of [...main]) if (!e.dead) hit(e, 1e9);
          assert.strictEqual(game.won, true);
        }
    Object.assign(test.S, { stress: 0, maxStress: {} });
  },
  'Stress 6: every minute an elite enemy comes and leaves one material behind'() {
    const { S } = test,
      { hp, size, dm, never } = DAYS.ELITE,
      { elite: every } = DAYS.STRESS[5]!;
    for (const [stress, count] of [
      [5, 0],
      [6, 1],
    ] as const) {
      startAs('hero', { stress, maxStress: { office: 8 }, materials: {} });
      game.p.w = {};
      game.p.inv = game.p.need = 1e9;
      const elites = () => game.foes.filter((e) => e.elite);
      for (let i = 0; i < every! * 30 - 30; i++) test.update(1 / 30);
      assert.strictEqual(elites().length, 0);
      for (let i = 0; i < 60; i++) test.update(1 / 30);
      assert.strictEqual(elites().length, count);
      if (!count) continue;
      const [e] = elites();
      assert(!e!.f.boss && !never.includes(e!.role));
      assert(Math.abs(e!.r - e!.f.r * size) < 1e-9);
      /* bigger damage than the same enemy without the rim */
      game.foes = [e!];
      const lost = [true, false].map((elite) => {
        Object.assign(e!, { elite, x: game.p.x, y: game.p.y });
        Object.assign(game.p, { inv: 0, hp: 100 });
        step();
        return 100 - game.p.hp;
      });
      assert(Math.abs(lost[0]! / lost[1]! - dm) < 0.01);
      e!.elite = true;
      hit(e!, 1e9);
      step();
      assert.strictEqual(S.materials.clips, 1);
      /* health: several times as much as an ordinary one at the same time */
      game.T = 30;
      const plain = spawn('note').hp,
        strong = spawnElite();
      assert.strictEqual(strong.k, 'note');
      assert(Math.abs(strong.hp / plain - hp) < 1e-9);
      /* drives others on */
      const slow = spawn('binder', strong.x + 100, strong.y);
      step();
      assert((slow.haste || 0) > 0);
      /* nothing in overtime */
      game.won = true;
      hit(strong, 1e9);
      step();
      assert.strictEqual(S.materials.clips, 1);
    }
    Object.assign(S, { stress: 0, maxStress: {}, materials: {} });
  },
  'Stress 10: waves of enemies come twice as often'() {
    const pause = (stress: number) => {
      startAs('hero', { stress, maxStress: { office: 10 } });
      game.rushT = 0;
      step();
      return game.rushT;
    };
    assert(Math.abs(pause(10) / pause(9) - 0.5) < 1e-9);
    Object.assign(test.S, { stress: 0, maxStress: {} });
  },
  'Stress 8: bosses below three quarters of their health send out rings of letters with gaps to slip through'() {
    const { n, gaps, wide, every, warn } = DAYS.LETTERS;
    const angles = ringAngles(0);
    assert.strictEqual(angles.length, n - gaps * wide);
    for (const a of ringGaps(0))
      for (const b of angles) {
        const off = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
        assert(off > RING_HALF - 1e-9, 'gap');
      }
    const letters = (place: PlaceId, k: FoeId, stress: number, health: number) => {
      startAs('hero', { stress, place, maxStress: { [place]: 8 } });
      Object.assign(game.p, { w: {}, inv: 1e9 });
      const e = spawn(k, 400, 0);
      e.hp = e.mh * health;
      let seen = 0,
        warned = 0;
      for (let i = 0; i < (every + warn + 1) * 30; i++) {
        const before = game.bad.length;
        updateOverload(1 / 30);
        if (e.ring?.warned) warned++;
        if (game.bad.length > before) seen++;
      }
      assert(game.bad.every((b) => b.k === 'notice'));
      return [seen, warned >= warn * 30 - 2] as const;
    };
    assert.deepStrictEqual(letters('office', 'manager', 7, 0.4), [0, false]);
    assert.deepStrictEqual(letters('office', 'manager', 8, 0.8), [0, false]);
    /* one shared attack for every boss */
    for (const { k, place } of MARATHON_BOSSES) {
      const [seen, warned] = letters(place, k, 8, 0.4);
      assert(seen >= 1 && warned, k);
    }
    Object.assign(test.S, { stress: 0, maxStress: {} });
  },
  'Marathon: every boss once, on its own floor, without reinforcements, and only the last one wins'() {
    const before = structuredClone(test.S),
      { S } = test;
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(S, {
      character: 'hero',
      place: 'canteen',
      day: 2,
      stress: 3,
      maxStress: { canteen: 3 },
      upgrades: {},
      achievements: ['manager', 'crowd', 'meeting'],
      money: 1000,
      goal: { k: 'gear', stake: 100 },
      rounds: [],
      marathon: { stress: 0, unlocked: 0, best: {} },
    });
    /* lets time pass until the condition applies, without taking damage or stopping at a selection */
    const until = (done: () => boolean) => {
      for (let i = 0; i < 3000 && !done(); i++) {
        if (test.s.state === 'level') test.decline();
        test.s.p.inv = 9;
        test.update(1 / 30);
      }
      assert(done());
    };
    const met = [],
      n = MARATHON_BOSSES.length;
    assert.strictEqual(n, 29, 'the texts say twenty-nine');
    test.reset(null, 'marathon');
    assert.strictEqual(S.goal?.stake, 100, 'the performance target waits for the next workday');
    for (let i = 0; i < n; i++) {
      until(() => !!test.s.boss);
      const { boss, place, marathon } = test.s;
      met.push({ k: boss!.k, place });
      assert.strictEqual(marathon!.beaten, i);
      assert.strictEqual(boss!.mh, FOE[boss!.k].hp * MARATHON.hp, boss!.k);
      assert.strictEqual(test.s.won, false);
      if (i < 1) {
        until(() => test.s.T > 60);
        assert.deepStrictEqual(
          test.s.foes.map((e) => e.k),
          [boss!.k],
          'nobody else comes',
        );
      }
      until(() => !!(boss!.k !== 'ceo' || boss!.board));
      for (const e of boss!.board?.members || [boss]) hit(e!, 1e9);
      if (boss!.k === 'consultancy') {
        until(() => !!boss!.firm);
        for (const e of boss!.firm!.members) hit(e, 1e9);
      }
      /* the boss gets out of the company car and has to be defeated on foot too */
      if (boss!.k === 'companycar') {
        until(() => !!boss!.foot);
        hit(boss!, 1e9);
      }
      until(() => test.s.marathon!.beaten === i + 1);
    }
    assert.deepStrictEqual(met, MARATHON_BOSSES);
    until(() => test.s.state === 'end');
    assert(test.s.won);
    assert.strictEqual(S.marathon.best[0]!.beaten, n);
    assert(S.achievements.includes('marathon'));
    /* it is no workday */
    assert.deepStrictEqual([S.rounds, S.maxStress.canteen], [[], 3]);
    assert(!S.achievements.some((k) => ['noon', 'quarter', 'executive', 'canteen'].includes(k)));
    /* a worse one does not replace the best one, a faster one does */
    const best = S.marathon.best[0]!.t;
    for (const [beaten, t, kept] of [
      [3, 10, best],
      [n, best + 1, best],
      [n, best - 1, best - 1],
    ]) {
      test.reset(null, 'marathon');
      test.s.marathon!.beaten = beaten!;
      test.at(t!);
      test.finish(beaten === n);
      assert.deepStrictEqual(S.marathon.best, { 0: { beaten: n, t: kept } });
    }
    /* afterwards a workday is one again */
    test.reset();
    assert.strictEqual(test.s.marathon, null);
    assert.strictEqual(test.s.place, 'canteen');
    Object.assign(S, before);
  },
  'Marathon: has stress levels of its own, with damage, pay and rings, but nobody besides the bosses'() {
    const before = structuredClone(test.S),
      { S } = test,
      highest = DAYS.STRESS.length;
    Object.assign(S, {
      character: 'hero',
      upgrades: {},
      place: 'office',
      stress: 0,
      maxStress: { office: highest },
      achievements: ['manager'],
      marathon: { stress: 4, unlocked: 0, best: {} },
    });
    const play = (win: boolean) => {
      test.reset(null, 'marathon');
      const { stress } = game;
      test.s.marathon!.beaten = win ? MARATHON_BOSSES.length : 3;
      test.at(100);
      test.finish(win);
      return stress;
    };
    /* nothing to choose before the first win, whatever the floors have unlocked */
    assert.deepStrictEqual([play(false), maxMarathonStress()], [0, 0]);
    assert.deepStrictEqual([play(true), maxMarathonStress()], [0, 1]);
    for (let n = 1; n <= highest; n++) {
      S.marathon.stress = n;
      assert.strictEqual(play(false), n);
      assert.strictEqual(maxMarathonStress(), n, 'a loss unlocks nothing');
      assert.strictEqual(S.marathon.best[n]!.beaten, 3);
      play(true);
      assert.strictEqual(maxMarathonStress(), Math.min(n + 1, highest));
      assert.strictEqual(S.marathon.best[n]!.beaten, MARATHON_BOSSES.length);
    }
    assert.deepStrictEqual(S.maxStress, { office: highest }, 'the floors keep theirs');

    /* damage and pay as on the floors, health of the bosses stays */
    const at = (stress: number) => {
      S.marathon.stress = stress;
      test.reset(null, 'marathon');
      game.bonus = 1000;
      const pay = wage(),
        { p } = test.s;
      p.hp = p.mh = 1e4;
      hurt(100);
      return { pay, lost: 1e4 - p.hp, health: spawn('printer').mh };
    };
    const calm = at(0),
      tense = at(5);
    const near = (a: number, b: number) => assert(Math.abs(a - b) < 0.01, `${a} instead of ${b}`);
    near(tense.lost / calm.lost, 1 + 5 * DAYS.STRESS_RISE.dm);
    near(tense.pay / calm.pay, 1 + 5 * DAYS.STRESS_PAY);
    assert.strictEqual(tense.health, calm.health);

    /* no elite enemies, no second boss, but the rings of letters */
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    S.marathon.stress = highest;
    test.reset(null, 'marathon');
    let rings = false;
    for (let i = 0; i < 30 * 70; i++) {
      if (test.s.state === 'level') test.decline();
      test.s.p.inv = 9;
      const { boss } = test.s;
      if (boss) boss.hp = boss.mh * 0.5;
      test.update(1 / 30);
      rings ||= test.s.bad.some((b) => b.k === 'notice');
      assert(test.s.foes.every((e) => e === test.s.boss));
    }
    assert(rings);
    /* the pause screen only names what applies here */
    const { double, overachiever, warning, hectic } = texts.stress.levels,
      status = stressStatus();
    assert(status.includes(warning.text(75)));
    for (const text of [overachiever.text(60), hectic.text(2), double.text('').slice(0, 12)])
      assert(!status.includes(text), text);
    test.finish(false);
    Object.assign(S, before);
  },
  'Marathon: the lift keeps experience and mail, and helpers bring none'() {
    const before = structuredClone(test.S);
    Object.assign(test.S, { character: 'hero', upgrades: {}, achievements: ['manager'] });
    test.reset(null, 'marathon');
    const step = () => {
      test.s.p.inv = 9;
      if (test.s.state === 'level') test.decline();
      else test.update(1 / 30);
    };
    for (let i = 0; i < 300 && !test.s.boss; i++) step();
    hit(spawn('note', 900, 900), 1e9);
    assert.strictEqual(test.s.gems.filter((q) => q.v).length, 0);
    const { lv, xp } = test.s.p,
      { boss, place } = test.s;
    hit(boss!, 1e9);
    spawn('binder', 500, 500);
    step();
    step();
    assert.strictEqual(test.s.foes.length, 0, 'helpers leave with the boss');
    const { p } = test.s,
      gained = () => Math.round((p.lv - lv) * MARATHON.xp + p.xp - xp);
    /* the second boss of the office comes without a ride in the lift */
    while (!test.s.boss) {
      assert.strictEqual(liftDoors(), 0);
      step();
    }
    assert.deepStrictEqual([test.s.boss.k, test.s.place], ['coffeemaker', place]);
    assert.strictEqual(gained(), boss!.f.xp);
    hit(test.s.boss, 1e9);
    while (test.s.place === place) step();
    assert.strictEqual(liftDoors(), 1);
    assert.strictEqual(gained(), boss!.f.xp * 2);
    assert.deepStrictEqual(
      test.s.gems.filter((q) => q.k === 'parcel'),
      [],
    );
    Object.assign(test.S, before);
  },
  'Work week: five days with a boss each, weapons, level and health stay, and the last boss wins'() {
    const before = structuredClone(test.S),
      { S } = test,
      n = WEEK.days.length;
    startAs('hero', {
      place: 'office',
      day: 2,
      stress: 3,
      maxStress: { office: 3 },
      /* the first two weapons to unlock end the training period */
      achievements: [
        'crowd',
        'meeting',
        ...Object.values(DAYS.PLACES).flatMap((o) => o.requires ?? []),
      ],
      money: 1000,
      goal: { k: 'gear', stake: 100 },
      rounds: [],
      materials: {},
      week: null,
    });
    S.goal = { k: 'gear', stake: 100 };
    /* lets time pass until the condition applies, without taking damage or stopping at a selection */
    const until = (done: () => boolean) => {
      for (let i = 0; i < 9000 && !done(); i++) {
        if (test.s.state === 'level') test.decline();
        else if (test.s.state === 'call') test.reply(false);
        else {
          test.s.p.inv = 9;
          test.update(1 / 30);
        }
      }
      assert(done());
    };
    const money = S.money;
    test.reset(null, 'week');
    assert.strictEqual(S.goal?.stake, 100, 'the performance target waits for the next workday');
    assert.deepStrictEqual(
      [game.stress, game.day],
      [0, DAYS.DAY_TYPES[0]],
      'neither stress nor workday',
    );
    const met: FoeId[] = [];
    for (let i = 0; i < n; i++) {
      const { from, dm, hp, boss: role } = WEEK.days[i]!;
      assert.strictEqual(test.s.week!.day, i);
      assert.strictEqual(clock(clockTime()), '09:00');
      assert.strictEqual(workTime(), from);
      const { p } = test.s;
      p.inv = 0;
      p.hp = p.mh = 1000;
      hurt(10);
      assert(Math.abs(1000 - p.hp - 10 * dm * DAYS.PLACES[game.place].dm) < 1e-9);
      /* nobody has to die for this, so the enemies are not in the way */
      game.p.w = {};
      game.spawnT = game.rushT = game.evT = 1e9;
      until(() => dayTime() >= WEEK.length - 1);
      assert.strictEqual(test.s.boss, null);
      until(() => !!test.s.boss);
      const boss = test.s.boss!;
      assert.strictEqual(clock(clockTime()).slice(0, 2), '17');
      met.push(boss.k);
      assert.strictEqual(boss.k, test.s.week!.bosses[i]);
      assert.strictEqual(bossRole(boss.k), role);
      assert.strictEqual(boss.mh, FOE[boss.k].hp * hp);
      assert.strictEqual(boss.mh % 1000, 0);
      if (i === n - 1) break;
      spawn('note', 900, 900);
      p.hp = 400;
      p.w = { stapler: 3 };
      Object.assign(p, { lv: 10 + i, need: 1e9 });
      const { place } = test.s;
      if (boss.k === 'consultancy') {
        until(() => !!boss.firm);
        for (const e of boss.firm!.members) hit(e, 1e9);
      } else hit(boss, 1e9);
      test.update(1 / 30);
      assert.strictEqual(test.s.foes.length, 0, 'everybody else goes home too');
      until(() => test.s.state === 'evening');
      assert(!game.gems.length, 'nothing stays behind');
      assert(!test.floors.includes(place), 'never the same floor twice in a row');
      assert(p.hp >= 400 && p.hp < 500, 'health stays as it is');
      const pay = wage();
      test.chooseFloor(test.floors[0]!);
      assert.strictEqual(wage(), pay, 'the floor of the next day does not change what was earned');
      assert.deepStrictEqual([p.w, p.lv], [{ stapler: 3 }, 10 + i]);
      assert.deepStrictEqual([p.x, p.y, test.s.state], [0, 0, 'play']);
    }
    assert.strictEqual(new Set(test.s.week!.places).size, n, 'a new floor every day');
    assert.strictEqual(new Set(met).size, n);
    const last = test.s.boss!;
    until(() => !!(last.k !== 'ceo' || last.board));
    for (const e of last.board?.members || [last]) hit(e, 1e9);
    if (last.k === 'companycar') {
      until(() => !!last.foot);
      hit(last, 1e9);
    }
    until(() => test.s.state === 'end');
    assert(test.s.won);
    assert.deepStrictEqual(S.week, { days: n, pay: game.paid });
    const rewards = game.newAchievements.reduce(
      (sum, k) => sum + (CAREER.ACHIEVEMENTS[k].g || 0),
      0,
    );
    assert.strictEqual(S.money - money, game.paid + rewards, 'pay and achievements');
    assert(S.achievements.includes('week'));
    /* it is no workday */
    assert.deepStrictEqual([S.rounds, S.maxStress.office], [[], 3]);
    assert.strictEqual(document.getElementById('more')!.hidden, true, 'no overtime');
    /* a worse one does not replace the best one, better pay does */
    const best = S.week!;
    for (const [days, pay, kept] of [
      [3, best.pay + 1, best],
      [n, best.pay, best],
      [n, best.pay + 1, { days: n, pay: best.pay + 1 }],
    ] as const) {
      game.paid = pay;
      recordWeek(days);
      assert.deepStrictEqual(S.week, kept);
    }
    test.reset();
    assert.strictEqual(test.s.week, null);
    Object.assign(S, before);
  },
  'Work week: every unlocked floor comes once before one comes again'() {
    startAs('hero', { achievements: ['manager', 'update'] });
    test.reset(null, 'week');
    const choices = (...places: PlaceId[]) => {
      game.week!.places = places;
      game.place = places.at(-1)!;
      return test.floors;
    };
    assert.deepStrictEqual(choices('office'), ['server', 'canteen']);
    assert.deepStrictEqual(choices('office', 'canteen'), ['server']);
    assert.deepStrictEqual(choices('office', 'canteen', 'server'), ['office', 'canteen']);
    assert.deepStrictEqual(choices('office', 'canteen', 'server', 'office'), ['server', 'canteen']);
    assert.deepStrictEqual(test.S.achievements.includes(WEEK.requires), true);
  },
  'Work week: one call a day, over before the boss comes, and one find spot'() {
    const longest = RINGING + Math.max(...Object.values(REQUESTS).map((o) => o.t)),
      { from, to, last } = WEEK.call;
    assert(from < to && to <= last && last + longest <= WEEK.length);
    startAs('hero', { achievements: ['manager', 'update'], materials: {} });
    test.reset(null, 'week');
    const { calls } = game.week!;
    assert.strictEqual(new Set(calls.map((o) => o.k)).size, WEEK.days.length);
    for (let i = 0; i < 2; i++) {
      const start = game.T;
      assert.strictEqual(game.calls.length, 1);
      assert.strictEqual(game.calls[0]!.k, calls[i]!.k);
      assert(game.calls[0]!.t >= start + from && game.calls[0]!.t <= start + to);
      game.spawnT = game.rushT = game.evT = 1e9;
      game.p.w = {};
      game.T = start + WEEK.findAt;
      step();
      assert.strictEqual(game.find?.k, DAYS.PLACES[game.place].material);
      assert.strictEqual(game.find?.n, WEEK.days[i]!.find);
      game.find = null;
      step();
      assert.strictEqual(game.find, null, 'only one a day');
      game.state = 'evening';
      test.chooseFloor(test.floors[0]!);
    }
  },
  'Work week: locked doors also hold here, an ability ends in the evening and recharges further'() {
    startAs('janitor', { achievements: ['manager', 'update'] });
    test.reset(null, 'week');
    const { p } = game;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    test.useAbility();
    step();
    game.foes = [];
    for (let i = 0; i < 60; i++) {
      game.spawnT = 0;
      step();
    }
    assert.strictEqual(game.foes.length, 0);
    const { wait, left } = p.ability;
    assert(left > 0);
    game.state = 'evening';
    test.useAbility();
    assert(!p.ability.start, 'not while choosing the floor');
    test.chooseFloor(test.floors[0]!);
    assert.deepStrictEqual(p.ability, { wait, left: 0, start: false });
    game.spawnT = 0;
    step();
    assert(game.foes.length, 'the next day starts with open doors');
  },
  'Performance target: the stake is gone at the start and only comes back doubled after a win'() {
    const { S } = test;
    /* The pay interferes with the calculation, so only the difference to the same run without a target counts */
    const money = (goal: Goal | null, win: boolean) => {
      Object.assign(S, { money: 1000, goal });
      startIdle();
      const start = S.money;
      assert.strictEqual(S.goal, null);
      test.finish(win);
      return [start, S.money];
    };
    const [, lost] = money(null, false),
      [, won] = money(null, true);
    const goal: Goal = { k: 'weapons', stake: 250 };
    assert.deepStrictEqual(money(goal, false), [750, lost! - 250]);
    assert.deepStrictEqual(money(goal, true), [750, won! + 250]);

    /* Overtime does not settle again and can no longer spoil anything */
    test.finish(false);
    assert.strictEqual(S.money, won! + 250);
    /* only agreed for one day */
    startIdle();
    assert.strictEqual(game.goal, null);

    S.maxDay = 0;
    /* The stake is already saved if the page reloads in the middle of the run */
    Object.assign(S, { money: 1000, goal });
    startIdle();
    const reloaded = loadCareer();
    assert.deepStrictEqual([reloaded.money, reloaded.goal], [750, null]);
  },
  'Performance target: every target can be hit and missed'() {
    const { S } = test;
    const outcome = (k: GoalId, change: (p: Player) => unknown) => {
      Object.assign(S, { money: 1000, goal: { k, stake: 100 } });
      const p = startIdle();
      change(p);
      test.update(1 / 30);
      test.finish(true);
      return game.goal!.status;
    };
    const many = (n: number, level: number) =>
      Object.fromEntries(
        Object.keys(WEAPONS.WEAP)
          .slice(0, n)
          .map((k) => [k, level]),
      );
    const { limit } = GOALS.early;
    for (const [k, reach, miss] of [
      ['weapons', (p: Player) => (p.w = many(2, 6)), (p: Player) => (p.w = many(3, 1))],
      [
        'weapons',
        (p: Player) => (p.p = { fruit: 3, magnet: 1 }),
        (p: Player) => (p.p = { fruit: 5 }),
      ],
      ['gear', (p: Player) => (p.p = { fruit: 1 }), (p: Player) => (p.p = { fruit: 2 })],
      ['health', (p: Player) => (p.hp = p.mh * 0.76), (p: Player) => (p.hp = p.mh * 0.74)],
      ['early', () => (game.T = limit - 1), () => (game.T = limit)],
      ['promotions', (p: Player) => (p.w = many(4, 6)), (p: Player) => (p.w = many(3, 6))],
    ] as const) {
      assert.strictEqual(outcome(k, reach), 'done', k);
      assert.strictEqual(outcome(k, miss), 'failed', k);
    }
    assert.strictEqual(Object.keys(GOALS).length, 5);
  },
  'Performance target: a single weapon on Casual Friday leaves gear free'() {
    startAs('hero', { money: 1000, day: 3, goal: { k: 'weapons', stake: 100 } });
    game.p.p = { fruit: 1, magnet: 1, caffeine: 1 };
    test.update(1 / 30);
    assert.strictEqual(game.goal!.status, 'open');
    assert(!goalText('weapons', CAREER.CHARACTERS.hero, DAYS.DAY_TYPES[3]).includes('2'));
  },
  'Performance target: once missed stays missed, after the final boss nothing can go wrong any more'() {
    const { S } = test;
    for (const won of [false, true]) {
      Object.assign(S, { money: 1000, goal: { k: 'health', stake: 100 } });
      const p = startIdle();
      game.won = won;
      p.hp = 10;
      test.update(1 / 30);
      p.hp = p.mh;
      test.finish(true);
      assert.strictEqual(game.goal!.status, won ? 'done' : 'failed');
    }
  },
  'Performance target: the daily shift and too little money cost no stake'() {
    const { S } = test,
      goal = { k: 'early', stake: 500 };
    Object.assign(S, { money: 600, goal });
    test.reset(day(2027, 3, 3));
    assert.deepStrictEqual([S.money, S.goal, game.goal], [600, goal, null]);
    S.money = 499;
    startIdle();
    assert.deepStrictEqual([S.money, game.goal], [499, null]);

    const load = (goal: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, goal }) }).goal;
    assert.deepStrictEqual(load(goal), goal);
    for (const bad of [{ k: 'toString', stake: 100 }, { k: 'early', stake: -100 }, 'early'])
      assert.strictEqual(load(bad), null);
    assert(STAKES.every((n) => load({ k: 'early', stake: n })));
  },
  'New enemies: thief and copier appear one at a time and with a pause, otherwise a sticky note comes'() {
    startIdle();
    for (const k of ['thief', 'copier'] as const) {
      const first = spawn(k, 900, 900);
      assert.strictEqual(first.k, k);
      assert.strictEqual(spawn(k, 900, 900).k, 'note');
      hit(first, 1e9);
      assert.strictEqual(spawn(k, 900, 900).k, 'note');
      game.T += FOE[k].pause!;
      assert.strictEqual(spawn(k, 900, 900).k, k);
    }
  },
  'Floors: every enemy from the office has a counterpart there with the same values'() {
    const everywhere =
      'consultant chatterbox sneezer micromanager racer auditor council report'.split(' ');
    /* others who stand in for these, without the same values */
    const others: Partial<Record<FoeId, FoeId[]>> = {
      report: ['drive', 'tureen'],
      birthday: ['sysadmin', 'queuejumper', 'chatterbox'],
    };
    for (const [place, ...thieves] of [
      ['server', 'octopus', 'error'],
      ['canteen', 'cutlery', 'pea'],
      ['mailroom', 'pigeon', 'stamp'],
      ['archive', 'mouse', 'indexcard'],
      ['executive', 'piggybank', 'card'],
    ] as const) {
      startIdle();
      game.place = place;
      for (const k of new Set<FoeId>([...DAYS.DAY.flat(), 'mini'])) {
        const seen = new Set<FoeId>();
        for (let i = 0; i < 80; i++) {
          game.lastSpawn = {};
          game.foes = [];
          seen.add(spawn(k, 900, 900).k);
        }
        const replaced = [...seen].some((id) => others[k]?.includes(id));
        assert.strictEqual(seen.has(k), everywhere.includes(k) && !replaced, k);
        for (const id of seen)
          if (id !== 'virus' && !replaced) assert.strictEqual(FOE[id].like || id, k);
      }
      /* including whoever steps in for a second thief */
      game.lastSpawn = {};
      game.foes = [];
      assert.deepStrictEqual(
        [1, 2].map(() => spawn('thief', 900, 900).k),
        thieves,
      );
    }
  },
  'Canteen: cake and menu board fall apart into pieces of their own, the tureen leaves soup'() {
    startIdle();
    game.place = 'canteen';
    const kinds = (list: { k: string }[]) => [...new Set(list.map((o) => o.k))];
    hit(spawn('menu', 600, 0), 1e9);
    assert.deepStrictEqual(kinds(game.bad), ['price']);
    hit(spawn('gateau', 600, 0), 1e9);
    assert.deepStrictEqual(kinds(game.foes.filter((e) => !e.dead)), ['slice']);
    assert.strictEqual(game.soup.length, 0);
    hit(spawn('tureen', 600, 0), 1e9);
    const [q] = game.soup;
    assert.deepStrictEqual([q!.x, q!.y, q!.r, q!.water], [600, 0, FOE.tureen.spill, false]);
    run(5.1);
    assert.strictEqual(game.soup.length, 0);
  },
  'Server room: counterparts behave like the original'() {
    startIdle();
    const kinds = (list: { k: string }[]) => [...new Set(list.map((o) => o.k))];
    spawn('router', 300, 0);
    run(2.5);
    assert.deepStrictEqual(kinds(game.bad), ['ring']);
    game.foes = [];
    game.bad = [];
    hit(spawn('log', 600, 0), 1e9);
    assert.deepStrictEqual(kinds(game.bad), ['logline']);
    hit(spawn('ad', 600, 0), 1e9);
    game.foes = game.foes.filter((e) => !e.dead);
    assert.deepStrictEqual(kinds(game.foes), ['miniad']);
    game.foes = [];
    const thief = spawn('octopus', 300, 0);
    game.gems = [{ x: 330, y: 0, v: 3, k: 'clip2', go: 0, t: 0 }];
    run(1);
    assert.deepStrictEqual(thief.loot, [3]);
    game.foes = [];
    const backup = spawn('backup', 400, 0);
    spawn('packet', 420, 40);
    run(3.2);
    assert.strictEqual(game.foes.find((o) => o.by === backup)?.k, 'packet');
  },
  'Daily shift: enemies only bring points until 17:00, bosses and a quick win also later'() {
    startIdle();
    const points = (T: number) => {
      game.T = T;
      hit(spawn('note', 900, 900), 1e9);
      const { countedKills: kills, bonus } = game;
      return [game.kills, dailyPoints({ time: T, kills, bonus, won: false })];
    };
    game.kills = game.countedKills = game.bonus = 0;
    assert.deepStrictEqual(points(CLOSING - 1), [1, (CLOSING - 1) * 10 + 1]);
    assert.deepStrictEqual(points(CLOSING), [2, CLOSING * 10 + 1]);
    assert.deepStrictEqual(points(CLOSING + 100), [3, CLOSING * 10 + 1]);
    const at = (time: number) => dailyPoints({ time, kills: 0, bonus: 0, won: true });
    assert.strictEqual(at(500) - at(510), 100);
  },
  'Leaderboard: the service accepts the conditions of every shift and every suggested name'() {
    for (const character of Object.keys(CAREER.CHARACTERS))
      for (const place of Object.keys(DAYS.PLACES))
        for (let day = 0; day < DAYS.REGULAR_DAYS; day++)
          checkConditions(conditions({ character, place, day }));
    for (const { ranking } of Object.values(LANGUAGES))
      assert.strictEqual(checkName(ranking.suggestion(999)), ranking.suggestion(999));
  },
  'Virus mail: it stays where it is, is triggered nearby and hits everyone around'() {
    const p = startIdle();
    const lit = () => {
      game.foes = [];
      game.lastSpawn = {};
      Object.assign(p, { x: 0, y: 0, inv: 0 });
      return spawn('virus', VIRUS.near - 10, 0);
    };
    const far = spawn('virus', 300, 0);
    run(3);
    assert.deepStrictEqual([far.x, far.y, far.fuse], [300, 0, undefined]);
    /* whoever stays is hit, other enemies too */
    let e = lit();
    const other = spawn('binder', e.x + 60, 0);
    other.v = 0;
    let { hits } = p;
    const { kills } = game;
    run(VIRUS.warn - 0.2);
    assert.deepStrictEqual([!!e.dead, p.hits], [false, hits]);
    run(0.4);
    assert.deepStrictEqual([e.dead, p.hits, game.kills], [1, hits + 1, kills + 1]);
    assert(other.dead);
    /* whoever runs away or destroys it beforehand is not */
    e = lit();
    ({ hits } = p);
    run(0.3);
    p.x = -VIRUS.r;
    run(1);
    assert.deepStrictEqual([e.dead, p.hits], [1, hits]);
    e = lit();
    run(0.3);
    hit(e, 1e9);
    run(1);
    assert.strictEqual(p.hits, hits);
  },
  'Thief: collects experience, flees with it and returns it doubled when defeated'() {
    const p = startIdle();
    const e = spawn('thief', 300, 0);
    for (let i = 0; i < 12; i++)
      game.gems.push({ x: 330 + i * 5, y: 0, v: 3, k: 'clip2', go: 0, t: 0 });
    run(3);
    assert.strictEqual(e.loot.length, THEFT.max);
    assert.strictEqual(game.gems.length, 12 - THEFT.max);
    /* so close to the player that they flee: slower than the player, even when driven on */
    Object.assign(e, { x: 100, y: 0, haste: 1 });
    run(0.5);
    assert(e.x > 110, 'does not flee');
    assert(e.x - 100 < p.v * 0.5, 'too fast');
    game.gems = [];
    hit(e, 1e9);
    const back = game.gems.filter((q) => q.safe);
    assert.deepStrictEqual(
      back.map((q) => q.v),
      Array(THEFT.max).fill(3 * THEFT.back),
    );
    /* the next thief leaves the returned experience alone */
    game.gems = back;
    game.T += FOE.thief.pause!;
    const next = spawn('thief', back[0]!.x + 5, back[0]!.y);
    run(1);
    assert.strictEqual(next.loot.length, 0);
  },
  'Thief: stays within reach with the loot even without being chased'() {
    startIdle();
    const e = spawn('thief', 200, 0);
    e.loot = [1, 1];
    for (let i = 0; i < 40; i++) {
      run(1);
      assert(!e.dead && e.loot.length === 2);
      assert(Math.abs(e.x) < 900 && Math.abs(e.y) < 800, `after ${i} s at ${e.x}, ${e.y}`);
    }
  },
  'Copier: copies are limited, give nothing and disappear with it'() {
    startIdle();
    const e = spawn('copier', 400, 0),
      copies = () => game.foes.filter((o) => o.by === e && !o.dead);
    const cal = spawn('cal', 420, 40);
    let most = 0;
    for (let i = 0; i < 60; i++) {
      /* the original stays next to the copier */
      Object.assign(cal, { x: 420, y: 40 });
      Object.assign(e, { x: 400, y: 0 });
      for (const o of copies()) Object.assign(o, { x: 420, y: 60 });
      run(1);
      most = Math.max(most, copies().length);
    }
    assert.strictEqual(most, COPY.max);
    assert(copies().every((o) => o.k === 'cal' && o.mh < cal.mh));
    /* the fragments of a copy are copies too */
    game.gems = [];
    const { kills } = game;
    for (let i = 0; i < 3; i++) for (const o of copies()) hit(o, 1e9);
    assert.deepStrictEqual([game.gems.length, game.kills, copies().length], [0, kills, 0]);
    spawn('note', 400, 50, e);
    hit(e, 1e9);
    assert.strictEqual(copies().length, 0);
    assert.strictEqual(game.kills, kills + 1);
    assert(!cal.dead);
  },
  'Colleague with a cold: she announces the sneeze, the cloud hurts the player and other enemies'() {
    const p = startIdle();
    const e = spawn('sneezer', 100, 0),
      binder = spawn('binder', 0, 60),
      boss = spawn('printer', 40, -90);
    Object.assign(boss, { v: 0, act: 1e9 });
    e.act = 0;
    step();
    assert(e.inhale);
    const { x } = e;
    /* Whoever heeds the warning is not hit, because the direction is fixed */
    p.x = 0;
    p.y = 400;
    binder.v = 0;
    for (let i = 0; i < 40 && !game.clouds.length; i++) {
      assert(Math.abs(e.x - x) < 0.01, 'does not stand still');
      step();
    }
    assert.strictEqual(game.clouds.length, 1);
    assert(Math.abs(game.clouds[0]!.x - (x - SNEEZE.ahead)) < 1);
    run(0.5);
    assert.strictEqual(p.hits, 0);
    assert(binder.hp < binder.mh);
    assert.deepStrictEqual([e.hp, boss.hp], [e.mh, boss.mh]);
    /* Whoever walks into it is */
    game.foes = [];
    Object.assign(p, { x: game.clouds[0]!.x, y: game.clouds[0]!.y });
    step();
    assert.strictEqual(p.hits, 1);
    run(SNEEZE.last);
    assert.strictEqual(game.clouds.length, 0);
  },
  'Micromanager: weapons reload more slowly in her gaze, but not beside it or during events'() {
    const p = startIdle();
    const e = spawn('micromanager', 200, 0),
      loaded = () => {
        Object.assign(e, { x: 200, y: 0 });
        step();
        p.w = { punch: 1 };
        p.cd.punch = 10;
        step();
        p.w = {};
        return (10 - p.cd.punch) * 30;
      },
      near = (a: number, b: number) => assert(Math.abs(a - b) < 1e-6, `${a} instead of ${b}`);
    near(loaded(), GAZE.reload);
    /* two do not slow you down more than one */
    const second = spawn('micromanager', -200, 0);
    near(loaded(), GAZE.reload);
    second.dead = 1;
    /* she only turns slowly: whoever walks around her escapes the gaze, whoever stands still does not */
    Object.assign(p, { x: 200, y: 200 });
    run(0.2);
    near(loaded(), 1);
    for (let i = 0; i < 120; i++) loaded();
    near(loaded(), GAZE.reload);
    game.ev = { k: 'dark', t: 9, n: 9, beep: 0, hits: 0 };
    run(0.2);
    near(loaded(), 1);
    /* slower than the player at the usual distance */
    assert(GAZE.turn < p.v / 230);
  },
  'New colleagues: they appear on every floor, at most two of each kind'() {
    for (const place of Object.keys(DAYS.PLACES)) {
      startIdle();
      game.place = place;
      for (const k of ['sneezer', 'micromanager'] as const) {
        assert(DAYS.DAY.some((kinds) => kinds.includes(k)));
        assert.deepStrictEqual([spawn(k).k, spawn(k).k], [k, k]);
        assert.notStrictEqual(spawn(k).k, k);
      }
    }
  },
  'Colleagues of one floor: everyone else appears everywhere, those three only at home'() {
    const homes = { birthday: 'office', sysadmin: 'server', queuejumper: 'canteen' },
      listed = (place: PlaceId) => foesOf(place).map((o) => o.k);
    for (const place of Object.keys(DAYS.PLACES)) {
      for (const k of ['racer', 'auditor', 'council'] as const)
        assert(listed(place).includes(k), k);
      for (const k of Object.keys(homes))
        assert.strictEqual(listed(place).includes(k), homes[k] === place, k);
    }
  },
  'Internship report: every hit makes it smaller and faster'() {
    startIdle();
    const e = spawn('report', 400, 0),
      way = () => {
        const { x } = e;
        step();
        return x - e.x;
      },
      slow = way();
    assert.strictEqual(e.r, FOE.report.r);
    e.hp = e.mh / 2;
    const middle = way();
    e.hp = 0.001;
    const fast = way();
    assert(middle > slow * 1.4 && fast > middle * 1.2, [slow, middle, fast].join());
    assert(Math.abs(e.r - FOE.report.r * REPORT.size) < 0.01);
    /* even then you can run away from it */
    assert(FOE.report.v * 1.12 * (1 + REPORT.haste) < BASE.speed);
  },
  'Swivel chair racer: announces the line, races along it, bounces off furniture and is dizzy'() {
    const p = startIdle();
    const e = spawn('racer', 300, 0);
    e.act = 0;
    step();
    assert((e.windup || 0) > 0);
    p.y = 400;
    run(RACE.warn + 0.1);
    assert((e.race as number) > 0 && Math.abs(e.y) < 1);
    assert(e.x > 300, 'does not take a run-up');
    /* the table is at the left */
    const { x } = e;
    game.blocks = [];
    game.tapes = [{ x: x - 120, y: 60, w: 5, h: 120, upright: true, warn: 0, t: 9 }];
    run(0.6);
    assert(Math.cos(e.ang!) > 0.99 && e.x > x - 120, 'does not bounce off');
    run(RACE.last);
    assert(!((e.race as number) > 0) && (e.dizzy || 0) > 0);
    const rest = e.x;
    step();
    assert(Math.abs(e.x - rest) < 0.01);
  },
  'Tax auditor: only hits from behind, puddles and plants get through, and you can run around the shield'() {
    const p = startIdle();
    const e = spawn('auditor', 100, 0);
    step();
    const hurts = (src: string, kx?: number, ky?: number) => {
      const { hp } = e;
      hit(e, 1, src, kx, ky);
      return e.hp < hp;
    };
    assert(!hurts('stapler', 75, 0) && !hurts('mail', 330, 0) && !hurts('sticky'));
    assert(hurts('stapler', -75, 0) && hurts('briefcase', -1e-6, 0));
    assert(hurts('spill') && hurts('plant', -30, 0));
    /* what happens on the floor hurts him like everyone else */
    assert(hurts('cable') && hurts('car', 460, 0));
    /* aiming prefers whoever can be hit */
    const other = spawn('binder', 300, 0);
    assert.strictEqual(target(), other);
    other.dead = 1;
    game.foes = [e];
    assert.strictEqual(target(), e);
    e.v = 0;
    /* running in a circle at arm's length with the usual speed */
    let behind = 0;
    for (let i = 0, a = Math.PI; i < 150; i++) {
      a += BASE.speed / 30 / 70;
      Object.assign(p, { x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 70, inv: 9 });
      step();
      if (!shielded(e, Math.atan2(p.y - e.y, p.x - e.x))) behind++;
    }
    assert(behind > 30, String(behind));
  },
  'Works council: the first hit on everyone nearby bounces off, once per enemy and not for bosses'() {
    startIdle();
    const e = spawn('council', 400, 0),
      [near, far] = [spawn('binder', 450, 0), spawn('binder', 400 + COUNCIL.r + 80, 0)],
      boss = spawn('printer', 400, 90);
    Object.assign(boss, { act: 1e9 });
    for (const o of game.foes) o.v = 0;
    run(0.1);
    for (const o of [e, near, far, boss]) hit(o, 1, 'stapler', 75, 0);
    assert.deepStrictEqual(
      [e, near, far, boss].map((o) => o.hp < o.mh),
      [true, false, true, true],
    );
    run(0.1);
    hit(near, 1, 'stapler', 75, 0);
    assert(near.hp < near.mh);
  },
  'Birthday colleague: cake heals enemies nearby, but only if the player does not snatch it'() {
    for (const snatch of [false, true]) {
      const p = startIdle();
      const e = spawn('birthday', 500, 0),
        binder = spawn('binder', 500, 60),
        boss = spawn('printer', 560, 0);
      Object.assign(boss, { act: 1e9, hp: 10 });
      for (const o of game.foes) o.v = 0;
      binder.hp = 1;
      e.act = 0;
      step();
      const [q] = game.treats;
      assert.strictEqual(game.treats.length, 1);
      if (snatch) {
        Object.assign(p, { x: q!.x, y: q!.y, hp: 50, inv: 9 });
        step();
        assert(p.hp >= 50 + TREAT.bite && p.hp < 51 + TREAT.bite);
      } else run(TREAT.last + 0.1);
      assert.strictEqual(game.treats.length, 0);
      assert.strictEqual(binder.hp > 1, !snatch);
      assert.strictEqual(boss.hp, 10);
      /* nobody gets fat from it */
      Object.assign(p, { x: -900, y: 0 });
      for (let i = 0; i < 20; i++) {
        e.act = 0;
        step();
      }
      assert.strictEqual(e.n, TREAT.count);
    }
  },
  'System administrator: the tape blocks the way ahead, a dodge roll gets through and it disappears'() {
    const p = startIdle();
    game.place = 'server';
    const e = spawn('sysadmin', 300, 0);
    Object.assign(p, { dx: 1, dy: 0 });
    Object.assign(e, { act: 0, v: 0 });
    step();
    const [q] = game.tapes;
    assert(q!.upright && q!.h > 60 && Math.abs(q!.x - p.x - TAPE.ahead) < 1);
    /* only announced so far */
    const at = (more?: object) => ({ x: q!.x, y: q!.y - q!.h / 2, r: 14, ...more });
    assert(!solid(at()));
    run(TAPE.warn + 0.1);
    assert(solid(at()) && !solid(at({ roll: {} })));
    run(TAPE.last);
    assert.strictEqual(game.tapes.length, 0);
    assert(TAPE.last < TAPE.every);
  },
  'System administrator: the tape ends at the racks'() {
    for (let i = 0; i < 60; i++) {
      const p = startIdle();
      game.place = 'server';
      Object.assign(p, { x: i * 37, y: i * 53, dx: i % 2, dy: 1 - (i % 2) });
      solid(p);
      Object.assign(spawn('sysadmin', p.x + 250, p.y), { act: 0, v: 0 });
      step();
      for (const q of game.tapes)
        for (const [u, w] of [
          [0, 0],
          [-1, 0],
          [1, 0],
        ] as const)
          assert(
            !furnitureAt(
              q.x + u! * (q.w - 8) * +!q.upright,
              q.y - q.h / 2 + (q.upright ? u! * (q.h / 2 - 8) : w),
            ),
          );
    }
  },
  'Queue jumper: charges along the announced line and shoves others aside, away from it'() {
    const p = startIdle();
    game.place = 'canteen';
    const e = spawn('queuejumper', 250, 0),
      [above, below] = [spawn('pea', 100, -12), spawn('pea', 60, 12)];
    above.v = below.v = 0;
    e.act = 0;
    step();
    assert(e.tele > 0);
    /* whoever steps aside is not hit */
    p.y = 300;
    run(JUMP.warn + 0.6);
    assert(e.x < 0 && Math.abs(e.y) < 20);
    assert(above.y < -40 && below.y > 40, `${above.y} ${below.y}`);
    assert.strictEqual(p.hits, 0);
  },
  'Fire alarm: racer and queue jumper do not start a run-up'() {
    startIdle();
    game.ev = { k: 'fire', t: 9, n: 9, beep: 0, hits: 0 };
    for (const k of ['racer', 'queuejumper'] as const) {
      const e = spawn(k, 200, 0);
      e.act = 0;
      run(0.2);
      assert(!((e.windup || 0) > 0) && !(e.tele > 0), k);
    }
  },
  'Power cut: every enemy has eyes glowing within its drawing'() {
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k in FOE) {
      const [w, h, paint] = ART[k]!;
      for (let frame = 0; frame <= STEPS; frame++) {
        const found = findEyes(() => posed(framePose(frame, true), (f) => paint(canvas!, f)));
        assert(found.length >= 2, k);
        for (const { x, y, r } of found)
          assert(Math.abs(x) + r <= w / 2 && y + r <= 0 && y - r >= -h, k + ' ' + frame);
      }
      const shut = findEyes(() =>
        posed(framePose(frameAt(null, true), true), (f) => paint(canvas!, f)),
      );
      assert(shut.length >= 2 && shut.every((o) => o.shut), k);
    }
  },
  'Movement: Walking runs through all frames, standing and reduced motion stay calm'() {
    const cycle = (shut: boolean) =>
      Array.from({ length: 600 }, (_, i) => frameAt((i / 100) * Math.PI * 2, shut));
    assert.strictEqual(new Set(cycle(false)).size, STEPS);
    assert.strictEqual(new Set(cycle(true)).size, STEPS / 2);
    assert(!cycle(false).includes(frameAt(null)));
    assert.strictEqual(frameAt(null), 0);
    for (const frame of cycle(true)) assert(framePose(frame, true).shut);
    for (const frame of cycle(false)) {
      const { f, sway, bounce, shut } = framePose(frame, false);
      assert(Math.abs(f) <= 1 && !shut);
      assert(sway === 0 && bounce === 0);
    }
    const { f, lift, sway, bounce } = framePose(0, true);
    assert.deepStrictEqual([f, lift, sway, bounce], [0, 0, 0, 0]);
    /* eyes are closed for a small part of the time only */
    const closed = Array.from({ length: 11100 }, (_, i) => blinks(i / 1000)).filter(Boolean).length;
    assert(closed > 300 && closed < 600, String(closed));
  },
  'Achievements: each shows its weapon or a picture of its own'() {
    const rewarded = Object.entries(CAREER.ACHIEVEMENTS).filter(([, o]) => !o.w);
    assert.deepStrictEqual(
      Object.keys(BADGES),
      rewarded.map(([k]) => k),
    );
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k of Object.keys(BADGES)) (BADGES[k] as Drawing)(canvas);
  },
  'Door sign and contract: every event and every performance target has a picture'() {
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k of Object.keys(texts.events))
      ((SIGNS[k] || BADGES[k as 'cake']) as Drawing)(canvas);
    (SIGNS.call as Drawing)(canvas);
    assert.deepStrictEqual(Object.keys(GOAL_ICONS), Object.keys(GOALS));
    for (const k of Object.keys(GOAL_ICONS)) assert(ART[GOAL_ICONS[k]], k);
  },
  'Workday tab: no stress and every stress level have a picture of their own'() {
    assert.deepStrictEqual(Object.keys(STRESS_CARDS), ['none', ...DAYS.STRESS.map((o) => o.k)]);
    const canvas = document.createElement('canvas').getContext('2d');
    for (const paint of Object.values(STRESS_CARDS)) (paint as Drawing)(canvas);
  },
  'Abilities: every character has one, it works once and then recharges'() {
    for (const k of Object.keys(CAREER.CHARACTERS)) {
      const p = startAs(k),
        o = abilityOf(k);
      Object.assign(p, { w: {}, hp: 1e9, mh: 1e9, need: 1e9 });
      test.useAbility();
      step();
      assert.strictEqual(p.ability.wait, o.every, k);
      assert(ART[o.i], k);
      assert(o.last < o.every);
      test.useAbility();
      step();
      assert(p.ability.wait < o.every, k + ' twice');
      p.ability.wait = 0;
      test.useAbility();
      step();
      assert.strictEqual(p.ability.wait, o.every, k);
    }
  },
  'Abilities: the office clerk takes no damage, but walks more slowly'() {
    const way = (ability: boolean) => {
      const p = startAs('hero');
      p.w = {};
      const right = (): Direction => [1, 0];
      right.manual = true;
      test.bot(right);
      if (ability) test.useAbility();
      step();
      const { x, hp } = p;
      hurt(20);
      assert.strictEqual(p.hp < hp, !ability);
      for (let i = 0; i < 10; i++) step();
      return p.x - x;
    };
    assert(Math.abs(way(true) / way(false) - ABILITIES.hero.speed) < 0.01);
    const p = game.p;
    p.ability.left = 0;
    p.inv = 0;
    const { hp } = p;
    hurt(20);
    assert(p.hp < hp, 'afterwards it hurts again');
  },
  'Abilities: the coffee of the barista scalds all around, bosses only half as much'() {
    const p = startAs('barista');
    p.cd.spill = 1e9;
    test.useAbility();
    step();
    const { n, ring, boss } = ABILITIES.barista;
    assert.strictEqual(game.pools.length, n);
    const lost = (k: FoeId) => {
      const p = startAs('barista');
      Object.assign(p, { inv: 1e9, crit: 0 });
      p.cd.spill = 1e9;
      test.useAbility();
      step();
      const o = game.pools[0]!;
      game.pools = [o];
      const e = Object.assign(spawn(k, o.x, o.y), { hp: 1e6, mh: 1e6, act: 1e6, v: 0 });
      o.tick = 0;
      step();
      return [1e6 - e.hp, Math.hypot(o.x - p.x, o.y - p.y)] as const;
    };
    const average = (k: FoeId) => {
      let sum = 0;
      for (let i = 0; i < 40; i++) sum += lost(k)[0];
      return sum / 40;
    };
    assert(Math.abs(lost('binder')[1] - ring) < 1);
    assert(average('manager') < average('binder') * (boss + 0.25));
  },
  'Abilities: when the janitor locks up, nobody comes in and those nearby stand still'() {
    const p = startAs('janitor'),
      { reach, last } = ABILITIES.janitor;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    const near = spawn('binder', 150, 0),
      far = spawn('binder', reach + 200, 0),
      boss = spawn('manager', 0, 200);
    boss.act = 1e9;
    test.useAbility();
    step();
    game.spawnT = 0;
    const [x, away] = [near.x, far.x];
    for (let i = 0; i < 30; i++) step();
    assert.strictEqual(game.foes.length, 3);
    assert(near.locked && near.x === x && far.x < away);
    assert(!boss.frozen && boss.slow > 0);
    for (let i = 0; i < last * 30; i++) step();
    assert(near.x < x);
    assert(game.foes.length > 3);
  },
  'Abilities: the developer gets back to where they were, never with less health'() {
    const p = startAs('developer'),
      { back } = ABILITIES.developer;
    Object.assign(p, { w: {}, need: 1e9 });
    const right = (): Direction => [1, 0];
    right.manual = true;
    test.bot(right);
    const at: number[] = [];
    for (let i = 0; i < (back + 2) * 30; i++) {
      step();
      at.push(p.x);
    }
    p.hp = 10;
    p.tied = 1;
    test.useAbility();
    step();
    assert(Math.abs(p.x - at.at(-back * 30)!) < 15, `${p.x}`);
    assert(p.hp > 60 && !p.tied);
    p.hp = p.mh;
    p.ability.wait = 0;
    for (const q of game.past) q.hp = 5;
    test.useAbility();
    step();
    assert.strictEqual(p.hp, p.mh);
    /* the way back never leads to another floor of the marathon */
    clearRoom();
    assert.strictEqual(game.past.length, 0);
  },
  'Abilities: the waiting area of the receptionist lures enemies, but no bosses'() {
    const p = startAs('receptionist'),
      { last, seat } = ABILITIES.receptionist;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    test.useAbility();
    step();
    p.x = 300;
    const e = spawn('note', -200, 0),
      boss = spawn('manager', 100, 300);
    boss.act = 1e9;
    for (let i = 0; i < 120; i++) step();
    assert(Math.hypot(e.x, e.y) < seat + e.r + 5, `${e.x} ${e.y}`);
    assert(boss.x > 150);
    for (let i = 0; i < last * 30; i++) step();
    assert(!game.lounge && e.x > 60);
  },
  'Abilities: in the good old days of the retiree everyone walks backwards, except bosses'() {
    const p = startAs('retiree'),
      { last } = ABILITIES.retiree;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    const [e, phone, racer, boss] = (
      [
        ['binder', 150, 0],
        ['phone', -190, 0],
        ['racer', 0, 200],
        ['manager', 0, -300],
      ] as const
    ).map(([k, x, y]) => spawn(k, x, y));
    racer!.act = 0;
    boss!.act = 1e9;
    test.useAbility();
    step();
    const away = () => [e, phone, racer, boss].map((o) => Math.hypot(o!.x - p.x, o!.y - p.y)),
      before = away();
    for (let i = 0; i < 30; i++) step();
    const after = away();
    for (let i = 0; i < 3; i++) assert(after[i]! > before[i]!, `${i}: ${after[i]}`);
    assert(after[3]! < before[3]!);
    assert(!racer!.race && !racer!.windup);
    for (let i = 0; i < last * 30; i++) step();
    const { x } = e!;
    for (let i = 0; i < 30; i++) step();
    assert(e!.x < x);
  },
  'Abilities: the intern attracts all clips, but nothing else'() {
    const p = startAs('intern');
    Object.assign(p, { w: {}, need: 1e9 });
    game.gems.push(
      { x: 900, y: 0, v: 1, k: 'clip1', go: 0, t: 0 },
      { x: -900, y: 0, k: 'bread', go: 0, t: 0 },
    );
    test.useAbility();
    for (let i = 0; i < 60; i++) step();
    assert.deepStrictEqual(
      game.gems.map((q) => q.k),
      ['bread'],
    );
    assert(p.xp > 0);
  },
  'Abilities: at the cash audit of the accountant enemies nearby bring twice the experience'() {
    const p = startAs('accountant'),
      { reach, last, xp } = ABILITIES.accountant;
    p.w = {};
    const value = (x: number) => {
      game.gems = [];
      const e = spawn('binder', x, 0);
      hit(e, 1e9, 'test');
      return game.gems.find((q) => q.v)!.v! / e.f.xp;
    };
    assert.strictEqual(value(100), 1);
    test.useAbility();
    step();
    assert.strictEqual(value(100), xp);
    assert.strictEqual(value(reach + 50), 1);
    for (let i = 0; i <= last * 30; i++) step();
    assert.strictEqual(value(100), 1);
  },
  'Abilities: the restart of the IT colleague loads all weapons and removes projectiles'() {
    const p = startAs('it');
    p.w = { mail: 1, punch: 1 };
    p.cd = { mail: 3, punch: 3 };
    shoot('sheet', 300, 0, 0, 10, 5);
    test.useAbility();
    step();
    assert.strictEqual(game.bad.length, 0);
    assert(game.waves.length && game.shots.length);
  },
  'Abilities: when the department head delegates, enemies hurt each other and not the player'() {
    const p = startAs('lead'),
      { last } = ABILITIES.lead;
    Object.assign(p, { w: {}, need: 1e9 });
    const [a, b, c] = [spawn('binder', 0, 0), spawn('binder', 60, 0), spawn('binder', 450, 0)],
      boss = spawn('manager', 0, -400),
      { hp } = p;
    boss.act = 1e9;
    test.useAbility();
    step();
    p.hp = hp;
    p.inv = 0;
    const { x } = c;
    for (let i = 0; i < 60; i++) step();
    assert(a.hp < a.mh && b.hp < b.mh);
    assert(p.hp >= hp);
    assert.strictEqual(boss.hp, boss.mh);
    assert(Math.abs(c.x - x) < 1, 'nobody to quarrel with');
    for (let i = 0; i < last * 30; i++) step();
    assert(c.x < x);
  },
  'Abilities: the apprentice rolls three times in a row, the normal roll stays charged'() {
    const p = startAs('apprentice'),
      { hops } = ABILITIES.apprentice;
    p.w = {};
    test.useAbility();
    step();
    for (let i = 0; i < 60; i++) step();
    assert.strictEqual(p.rolled, hops);
    assert(!p.roll && p.rollWait === 0);
    test.roll();
    step();
    assert(p.roll && p.rollWait > 0);
  },
  'Abilities: the vines of the gardener and the cold of the building engineer hold enemies nearby'() {
    for (const k of ['gardener', 'technician'] as const) {
      const p = startAs(k),
        { reach, last } = ABILITIES[k];
      Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
      const near = spawn('binder', 100, 0),
        far = spawn('binder', reach + 200, 0),
        boss = spawn('manager', 0, 200);
      for (const e of [near, far, boss]) e.hp = e.mh = 1e6;
      /* also whoever has just thawed */
      near.warmUntil = 1e9;
      boss.act = 1e9;
      test.useAbility();
      for (let i = 0; i < 45; i++) step();
      const { x } = near;
      step();
      assert(near.frozen! > 0 && Math.abs(near.x - x) < 0.5, k);
      assert.strictEqual(!!near.vines, k === 'gardener');
      assert(!far.frozen && !boss.frozen && boss.slow > 0, k);
      for (let i = 0; i < last * 30; i++) step();
      assert(near.x < x, k);
    }
  },
  'Abilities: the caffeine rush of the working student makes weapons fire more often'() {
    const shots = (ability: boolean) => {
      const p = startAs('student');
      Object.assign(p, { w: { mail: 1 }, cd: {} });
      if (ability) test.useAbility();
      let n = 0;
      for (let i = 0; i < ABILITIES.student.last * 30; i++) {
        const before = game.waves.at(-1);
        step();
        if (game.waves.length && game.waves.at(-1) !== before) n++;
      }
      return n;
    };
    assert(shots(true) >= shots(false) * 2);
  },
  'Abilities: top priority of the project manager goes to the strongest enemy and then to the next one'() {
    const p = startAs('projectlead'),
      { mark, last } = ABILITIES.projectlead;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    const weak = spawn('binder', 150, 0),
      strong = spawn('binder', 250, 0),
      boss = spawn('manager', 0, 300);
    strong.hp = strong.mh = 1e6;
    weak.hp = weak.mh = 1e5;
    boss.act = 1e9;
    boss.hp = 10;
    test.useAbility();
    step();
    assert.strictEqual(game.priority, boss, 'bosses first');
    boss.dead = 1;
    step();
    assert.strictEqual(game.priority, strong);
    const lost = (e: Foe) => {
      const { hp } = e;
      for (let i = 0; i < 400; i++) hit(e, 10, 'test');
      return hp - e.hp;
    };
    const ratio = lost(strong) / lost(weak);
    assert(ratio > mark * 0.8 && ratio < mark * 1.25, `${ratio}`);
    for (let i = 0; i <= last * 30; i++) step();
    assert.strictEqual(game.priority, null);
  },
  'Abilities: the eraser clears the way ahead, bosses only take damage'() {
    const p = startAs('designer'),
      { way, wide } = ABILITIES.designer;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9, dx: 1, dy: 0 });
    const [ahead, end, behind, beside] = (
      [
        [80, 0],
        [way - 20, wide - 10],
        [-120, 0],
        [200, wide + 90],
      ] as const
    ).map(([x, y]) => Object.assign(spawn('binder', x, y), { v: 0, hp: 1e6, mh: 1e6 }));
    const boss = Object.assign(spawn('manager', 250, 0), { act: 1e9, v: 0 });
    shoot('sheet', 150, 0, 0, 0, 5);
    test.useAbility();
    for (let i = 0; i < 20; i++) step();
    assert(ahead!.dead && end!.dead && !behind!.dead && !beside!.dead);
    assert(!boss.dead && boss.hp < boss.mh);
    assert(!game.bad.length && !game.eraser);
  },
  'Abilities: enemies slide away on the wet floor of the cleaner, except bosses'() {
    const p = startAs('cleaner'),
      { reach, last } = ABILITIES.cleaner;
    Object.assign(p, { w: {}, inv: 1e9, need: 1e9 });
    const e = spawn('binder', 60, 0),
      boss = Object.assign(spawn('manager', 0, 140), { act: 1e9 });
    test.useAbility();
    for (let i = 0; i < last * 30 - 10; i++) step();
    assert(e.x > reach * 0.8, `${e.x}`);
    assert(boss.y < 140);
    for (let i = 0; i < 90; i++) step();
    assert(!game.slick && e.x < reach * 0.7);
  },
  'Abilities: the company doctor heals and makes enemies nearby drowsy'() {
    const p = startAs('doctor'),
      { heal, reach } = ABILITIES.doctor;
    p.w = {};
    p.hp = 10;
    const near = spawn('binder', 200, 0),
      far = spawn('binder', reach + 100, 0);
    test.useAbility();
    step();
    assert(Math.abs(p.hp - 10 - p.mh * heal) < 0.2);
    assert(near.drowsy! > 7 && !far.drowsy);
    p.hp = p.mh - 1;
    p.ability.wait = 0;
    test.useAbility();
    step();
    assert.strictEqual(p.hp, p.mh);
  },
  'Abilities: the bag check of the security guard dazzles everyone in the picture'() {
    const p = startAs('guard');
    p.w = {};
    const near = spawn('binder', 200, 0),
      far = spawn('binder', field()[0] + 100, 0);
    test.useAbility();
    step();
    assert(near.dazzled! > 4 && !far.dazzled);
  },
  'Abilities: the sample case of the sales rep brings a weapon for a while, which counts nowhere'() {
    const { last, least } = ABILITIES.salesrep;
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const p = startAs('salesrep', {
        achievements: Object.keys(CAREER.ACHIEVEMENTS).filter((k) => CAREER.ACHIEVEMENTS[k].w),
      });
      Object.assign(p, { hp: 1e9, mh: 1e9, need: 1e9 });
      spawn('binder', 150, 0);
      test.useAbility();
      step();
      const { k, level } = p.sample!;
      assert(k !== 'briefcase' && level === least);
      assert.deepStrictEqual(p.w, { briefcase: 1 });
      seen.add(k);
      if (!['duck', 'typewriter', 'flashlight', 'pen'].includes(k)) continue;
      for (let j = 0; j <= last * 30; j++) step();
      assert(!p.sample && !game.ducks.length && !game.typewriters.length, k);
      assert(!game.beams.length && !game.ink.length, k);
    }
    assert(seen.size > 10);
    /* nothing that is still locked */
    const p = startAs('salesrep');
    test.useAbility();
    step();
    assert(isUnlocked(WEAPONS.WEAP[p.sample!.k]));
    /* the same for everyone in the daily shift */
    const shift = { ...day(2026, 12, 30), character: 'salesrep' as const };
    const drawn = () => {
      startAs('salesrep', {}, shift);
      test.useAbility();
      step();
      return game.p.sample!.k;
    };
    assert.strictEqual(drawn(), drawn());
  },
  'Seminars: three levels for money, the last one only after a win with the character'() {
    const { S } = test;
    Object.assign(S, { money: 1e6, seminars: {}, winners: [], owned: ['hero', 'barista'] });
    assert(buySeminar('barista') && buySeminar('barista'));
    assert(!buySeminar('barista'), 'not without a win');
    S.winners = ['barista'];
    assert(buySeminar('barista') && !buySeminar('barista'));
    assert.deepStrictEqual(S.seminars, { barista: 3 });
    assert.strictEqual(S.money, 1e6 - SEMINARS.p.reduce((a, b) => a + b));
    S.money = SEMINARS.p[0]! - 1;
    assert(!buySeminar('hero'), 'not without money');
    /* round prices like in the office shop */
    for (const n of SEMINARS.p) assert.strictEqual(n % (n < 1000 ? 50 : 500), 0);
    const load = (seminars: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ seminars }) }).seminars;
    assert.deepStrictEqual(load({ hero: 99, it: -1, nobody: 2, lead: 'x', guard: 2 }), {
      hero: 3,
      guard: 2,
    });
    assert.deepStrictEqual(load(7), {});
    Object.assign(test.S, { money: 0, winners: [], owned: ['hero'] });
  },
  'Seminars: the ability of the selected character stands above them, with everything that is booked'() {
    const { name, text } = texts.abilities.developer,
      shown = (level: number) => {
        Object.assign(test.S, { character: 'developer', seminars: { developer: level } });
        test.office();
        return document.getElementById('seminarAbility')!.innerHTML;
      },
      { back, every } = ABILITIES.developer;
    for (const [level, wait] of [
      [0, every],
      [3, every - SEMINARS.sooner],
    ] as const) {
      const html = shown(level);
      for (const part of [name, text(String(back)), texts.seminars.recharge(String(wait))])
        assert(html.includes(part), part);
    }
  },
  'Seminars: level 1 recharges faster, level 2 improves one value, and they do not count in the daily shift'() {
    for (const k of Object.keys(CAREER.CHARACTERS)) {
      const at = (level: number) => {
        startAs(k, { seminars: { [k]: level } });
        test.useAbility();
        step();
        return game.p.ability.wait;
      };
      const { every } = ABILITIES[k];
      assert.strictEqual(at(0), every, k);
      for (const level of [1, 2, 3]) {
        assert.strictEqual(at(level), every - SEMINARS.sooner, k);
        assert.strictEqual(at(level) % 5, 0, 'no odd recharge times');
        const o = abilityAt(k, level);
        assert(o.last < o.every, k);
      }
      assert.strictEqual(Object.keys(BETTER[k]).length, 1, k);
      /* the special effect only replaces speed and time, and the description stays in seconds or percent */
      const [two, three] = [abilityAt(k, 2), abilityAt(k, 3)];
      assert.deepStrictEqual({ ...three, speed: 0, last: 0 }, { ...two, speed: 0, last: 0 }, k);
      if (k !== 'intern') assert.strictEqual(abilityNumber(two), abilityNumber(three), k);
      const [now, before] = improvement(k);
      assert(now > before, k);
      startAs(k, { seminars: { [k]: 3 } }, { ...day(2026, 12, 30), character: k });
      assert.strictEqual(game.seminar, 0);
      assert(!mastered(k), k);
    }
  },
  'Seminars: office clerk, barista, janitor and company doctor'() {
    const right = (): Direction => [1, 0];
    right.manual = true;
    let p = expert('hero');
    test.bot(right);
    step();
    const before = p.x;
    step();
    const normal = p.x - before;
    test.useAbility();
    step();
    const { x } = p;
    step();
    assert(Math.abs(p.x - x - normal) < 0.01);

    p = expert('barista');
    p.mh = 100;
    p.hp = 10;
    step();
    const dry = p.hp - 10;
    game.pools.push({ x: p.x, y: p.y, r: 60, R: 60, d: 1, t: 9, n: 9, tick: 9, slow: false, a: 0 });
    p.hp = 10;
    step();
    assert(Math.abs(p.hp - 10 - dry - SPECIAL.barista.heal / 30) < 1e-6);

    p = expert('janitor');
    const [near, far] = [dummy(150), dummy(900)];
    test.useAbility();
    step();
    const lost = (e: Foe) => {
      const { hp } = e;
      for (let i = 0; i < 2000; i++) hit(e, 10, 'test');
      return hp - e.hp;
    };
    const ratio = lost(near) / lost(far);
    assert(Math.abs(ratio - SPECIAL.janitor.more) < 0.15, `${ratio}`);

    p = expert('doctor');
    p.hp = p.mh = 100;
    test.useAbility();
    step();
    const { reserve } = p;
    assert(Math.abs(reserve - 40) < 0.1);
    p.inv = 0;
    hurt(10);
    assert(p.hp > 99.9 && p.reserve < reserve);
    p.inv = 0;
    p.reserve = 1;
    hurt(10);
    assert(p.hp < 95 && p.reserve === 0);
    p.reserve = 5;
    p.ability.left = 0;
    step();
    assert.strictEqual(p.reserve, 0);
  },
  'Seminars: developer, receptionist, retiree and department head'() {
    let p = expert('developer');
    for (let i = 0; i < 10; i++) step();
    p.x = 500;
    test.useAbility();
    step();
    assert(p.x < 1 && game.decoy!.x === 500);
    const e = spawn('binder', 400, 0);
    for (let i = 0; i < 30; i++) step();
    assert(e.x > 400, 'goes to the copy');
    for (let i = 0; i < SPECIAL.developer.last * 30; i++) step();
    assert(!game.decoy);

    p = expert('receptionist');
    const guest = dummy(30),
      passer = dummy(400),
      boss = Object.assign(spawn('manager', 0, 60), { act: 1e6, v: 0 });
    test.useAbility();
    step();
    p.ability.left = 0.01;
    step();
    step();
    assert(guest.hp < guest.mh && passer.hp === passer.mh && boss.hp === boss.mh);
    assert(!game.lounge);

    p = expert('retiree');
    const [a, b, alone] = [dummy(200), dummy(205), dummy(-400)];
    test.useAbility();
    for (let i = 0; i < 30; i++) step();
    assert(a.hp < a.mh && b.hp < b.mh && alone.hp === alone.mh);

    const value = (src: string) => {
      expert('lead');
      hit(spawn('binder', 200, 0), 1e9, src);
      return game.gems.find((q) => q.v)!.v!;
    };
    assert.strictEqual(value('quarrel') / value('test'), SPECIAL.lead.xp);
  },
  'Seminars: intern, accountant, IT colleague and apprentice'() {
    let p = expert('intern');
    const clip = (x: number) => {
      game.gems.push({ x, y: 0, v: 10, k: 'clip3', go: 0, t: 0 });
      return game.gems.at(-1)!;
    };
    const first = clip(900);
    test.useAbility();
    step();
    const second = clip(900);
    for (let i = 0; i < 5; i++) step();
    assert(first.go > 0 && second.go > 0);
    assert(Math.abs(first.v! - 12) < 1e-9 && Math.abs(second.v! - 12) < 1e-9, 'only once');

    expert('accountant');
    hit(spawn('binder', 100, 0), 1e9, 'test');
    assert.strictEqual(game.audited, 0);
    test.useAbility();
    step();
    hit(spawn('binder', 100, 0), 1e9, 'test');
    hit(spawn('binder', 900, 0), 1e9, 'test');
    assert.strictEqual(game.audited, 1);
    const pay = work();
    game.audited = SPECIAL.accountant.limit;
    assert(work() > pay);
    hit(spawn('binder', 100, 0), 1e9, 'test');
    assert.strictEqual(game.audited, SPECIAL.accountant.limit);

    p = expert('it');
    const [sender, other] = [dummy(300), dummy(-300)];
    step();
    shoot('sheet', 300, 0, 0, 10, 5);
    test.useAbility();
    step();
    assert(sender.hp < sender.mh && other.hp === other.mh && !game.bad.length);

    p = expert('apprentice');
    Object.assign(p, { dx: 1, dy: 0 });
    const [above, below] = [dummy(60, -15), dummy(60, 15)];
    step();
    test.roll();
    for (let i = 0; i < 20; i++) step();
    assert(above.y < -60 && below.y > 60, `${above.y} ${below.y}`);
  },
  'Seminars: gardener, working student, project manager and building engineer'() {
    let p = expert('gardener');
    const [held, free] = [dummy(100), dummy(700)];
    test.useAbility();
    for (let i = 0; i < 30; i++) step();
    assert(held.hp < held.mh && free.hp === free.mh);

    p = expert('student');
    test.useAbility();
    step();
    const { left } = p.ability;
    for (let i = 0; i < 100; i++) hit(spawn('note', 300, 0), 1e9, 'test');
    assert(Math.abs(p.ability.left - left - SPECIAL.student.most) < 1e-9);

    expert('projectlead');
    const [target, next, away] = [dummy(300), dummy(350), dummy(-300)];
    target.mh = target.hp = 2e6;
    test.useAbility();
    step();
    step();
    assert.strictEqual(game.priority, target);
    hit(target, 1e9, 'test');
    assert(next.hp < next.mh && away.hp === away.mh);

    expert('technician');
    const [ice, beside, distant] = [dummy(300), dummy(350), dummy(-300)];
    step();
    ice.frozen = 2;
    hit(ice, 1e9, 'test');
    assert(beside.hp < beside.mh && beside.slow > 0 && distant.hp === distant.mh);
  },
  'Seminars: graphic designer, cleaner and security guard'() {
    const p = expert('designer');
    Object.assign(p, { dx: 1, dy: 0 });
    test.useAbility();
    for (let i = 0; i < 30; i++) step();
    assert(!game.eraser && game.strip);
    const late = dummy(200);
    step();
    assert(late.slow > 0);
    for (let i = 0; i < SPECIAL.designer.stay * 30; i++) step();
    assert(!game.strip);

    expert('cleaner');
    game.slick = { x: 0, y: 0 };
    const e = dummy(100);
    e.kx = 260;
    assert(!slammed(e) && e.hp < e.mh);
    const { hp } = e;
    slammed(e);
    assert.strictEqual(e.hp, hp, 'not again right away');

    expert('guard');
    const drop = (dazzled: number) => {
      game.gems = [];
      for (let i = 0; i < 100; i++)
        hit(Object.assign(spawn('note', 200, 0), { dazzled }), 1e9, 'test');
      return game.gems.filter((q) => q.v).length;
    };
    assert.strictEqual(drop(0), 100);
    assert(drop(5) > 100);
  },
  'Seminars: the sales rep chooses from two weapons'() {
    const p = expert('salesrep'),
      { rolls, vetoes } = game;
    p.w = { briefcase: 1 };
    test.useAbility();
    step();
    assert.strictEqual(test.s.state, 'level');
    assert.strictEqual(test.deal.length, SPECIAL.salesrep.cards);
    const [a, b] = test.deal.map((o) => o.k);
    assert(a !== b && !p.sample);
    test.decline();
    test.strike(0);
    assert.strictEqual(test.s.state, 'level', 'one of them has to be the sample');
    test.choose(1);
    assert.strictEqual(test.s.state, 'play');
    assert.deepStrictEqual(p.sample, { k: b, level: ABILITIES.salesrep.least });
    assert.deepStrictEqual([game.rolls, game.vetoes, p.w], [rolls, vetoes, { briefcase: 1 }]);
    step();
    assert.strictEqual(test.s.state, 'play');
  },
  'Requests: the phone rings three times, never about the same, and always early enough before the next boss'() {
    const longest = RINGING + Math.max(...Object.values(REQUESTS).map((o) => o.t)),
      bosses = Object.keys(DAYS.BOSSES).map((m) => +m * 60);
    for (const { from, to, last } of CALLS) {
      assert(from < to && to <= last);
      const next = bosses.find((t) => t > from)!;
      assert(last + longest <= next, `${last} is too close to ${next}`);
    }
    test.reset();
    assert.strictEqual(game.calls.length, CALLS.length);
    assert.strictEqual(new Set(game.calls.map((o) => o.k)).size, CALLS.length);
    test.reset(null, 'marathon');
    assert.deepStrictEqual(game.calls, [], 'not in the marathon');
  },
  'Requests: in the daily shift they depend only on the date'() {
    const callsOn = (t: number) => {
      test.reset(day(2026, 12, t));
      return JSON.stringify(game.calls);
    };
    assert.strictEqual(callsOn(27), callsOn(27));
    const days = new Set(Array.from({ length: 20 }, (_, i) => callsOn(i + 1)));
    assert.strictEqual(days.size, 20);
  },
  'Requests: the boss waits while another boss is around, and gives up when it gets too late'() {
    const p = startIdle();
    game.calls = [{ k: 'rush', t: 10, last: 40 }];
    game.T = 20;
    game.boss = spawn('printer', 900, 0);
    Object.assign(game.boss, { v: 0, act: 1e9 });
    p.inv = 1e9;
    step();
    assert.strictEqual(game.request, null);
    game.foes = [];
    game.boss = null;
    step();
    assert.strictEqual(game.request!.status, 'ringing');
    game.request = null;
    game.calls = [{ k: 'rush', t: 10, last: 15 }];
    step();
    assert.deepStrictEqual([game.request, game.calls], [null, []]);
  },
  'Requests: whoever accepts all three calls and survives the day gets an achievement'() {
    const earned = (answers: boolean[], win = true) => {
      startIdle();
      test.S.achievements = [];
      for (const yes of answers) {
        game.request = { k: 'hurry', status: 'asking', t: 1, n: 1, hits: 0 };
        answerRequest(yes);
        game.request = null;
      }
      Object.assign(game, { won: win });
      test.finish(win);
      return test.S.achievements.includes('yesboss');
    };
    assert(earned([true, true, true]));
    assert(!earned([true, true, false]), 'one refused');
    assert(!earned([true, true, true], false), 'lost');
    assert(!earned([true, true]), 'the count starts again with every run');
  },
  'Requests: refusing changes nothing, not even the pay'() {
    const p = callAbout('austerity');
    const before = [p.hp, game.rolls, game.vetoes, game.tips];
    test.reply(false);
    assert.strictEqual(test.s.state, 'play');
    assert.deepStrictEqual([p.hp, game.rolls, game.vetoes, game.tips], before);
    assert.strictEqual(game.request, null);
    for (const k of ['crowd', 'speed', 'load', 'noRoll', 'dm'] as const)
      assert.strictEqual(demand(k), undefined);
  },
  'Requests: every reward arrives, and only at the end'() {
    for (const k of Object.keys(REQUESTS)) {
      const p = callAbout(k);
      p.hp = 1;
      p.inv = 1e9;
      const { rolls, vetoes } = game,
        { t, elite, reward } = REQUESTS[k],
        rewards = () => ({
          note: test.s.state === 'level',
          lunch: p.hp === p.mh,
          pay: game.tips === REWARD.pay,
          shuffles: game.rolls === rolls + REWARD.rolls && game.vetoes === vetoes + REWARD.vetoes,
        });
      test.reply(true);
      run(t - 1);
      const open = { note: false, lunch: false, pay: false, shuffles: false };
      assert.deepStrictEqual(rewards(), open, k + ' too early');
      if (elite) game.request!.foe!.dead = 1;
      for (let i = 0; i < 40 && game.request; i++) step();
      assert.deepStrictEqual(rewards(), { ...open, [reward]: true }, k);
      if (reward === 'note') test.decline();
      assert.strictEqual(test.s.state, 'play');
    }
  },
  'Requests: the reward in pay is worth what the boss promised'() {
    const payFor = (tips: number) => {
      startAs('hero', { place: 'canteen', day: 1, money: 0, goal: null });
      game.tips = tips;
      const promised = requestPay();
      test.finish(false);
      return [test.S.money, promised] as const;
    };
    const [without] = payFor(0),
      [paid, promised] = payFor(REWARD.pay);
    assert(promised > REWARD.pay);
    assert(Math.abs(paid - without - promised) <= 1);
  },
  'Requests: zero defects hurts twice as much and ends with the first hit'() {
    const loss = (accept: boolean) => {
      const p = callAbout('spotless');
      p.hp = p.mh = 1000;
      test.reply(accept);
      p.inv = 0;
      hurt(10);
      return 1000 - p.hp;
    };
    const usual = loss(false);
    assert(Math.abs(loss(true) - usual * REQUESTS.spotless.dm!) < 0.01);
    step();
    assert.deepStrictEqual([game.request, test.s.state], [null, 'play'], 'no reward');
  },
  'Requests: the difficult client has to be defeated in time'() {
    const p = callAbout('client');
    p.inv = 1e9;
    test.reply(true);
    const { foe } = game.request!;
    assert(foe!.elite && !foe!.f.boss);
    foe!.v = 0;
    run(REQUESTS.client.t + 0.1);
    assert.deepStrictEqual([game.request, test.s.state], [null, 'play'], 'no reward');
    assert(!foe!.dead, 'it stays');
  },
  'Requests: no dodge roll, slower weapons, faster and more enemies while they run'() {
    callAbout('sitting');
    test.reply(true);
    test.roll();
    step();
    assert.strictEqual(game.p.rolled, 0);
    game.request = null;
    test.roll();
    step();
    assert.strictEqual(game.p.rolled, 1);

    const loaded = (accept: boolean) => {
      const p = callAbout('austerity');
      test.reply(accept);
      p.w = { stapler: 1 };
      p.cd.stapler = 10;
      run(1);
      return 10 - p.cd.stapler;
    };
    assert(Math.abs(loaded(true) - loaded(false) * REQUESTS.austerity.load!) < 0.01);

    const way = (accept: boolean) => {
      const p = callAbout('hurry');
      p.inv = 1e9;
      test.reply(accept);
      const e = Object.assign(spawn('note', 400, 0), { v: 60, t: 0, side: 1 });
      run(1);
      return 400 - Math.hypot(e.x - p.x, e.y - p.y);
    };
    assert(way(true) > way(false) * 1.15);

    const crowd = (accept: boolean) => {
      const p = callAbout('rush');
      p.inv = 1e9;
      test.reply(accept);
      game.spawnT = 0;
      for (let i = 0; i < 30 * 40; i++) {
        game.T = 50;
        test.update(1 / 30);
      }
      return game.foes.length;
    };
    assert(crowd(true) > crowd(false) * 1.6);
  },
  'Outfits and floor coverings: paid once, then freely selectable, floor coverings per floor'() {
    const { S } = test;
    Object.assign(S, {
      money: 400,
      place: 'office',
      looks: {
        owned: [],
        outfit: '',
        floors: {},
        companion: '',
        chair: '',
        gilding: '',
        title: '',
      },
    });
    assert.strictEqual(pickLook('outfit', 'crown'), null);
    assert.strictEqual(currentLook('outfit'), '');
    assert.strictEqual(pickLook('outfit', 'headband'), 'bought');
    assert.strictEqual(pickLook('outfit', ''), 'chosen');
    assert.strictEqual(pickLook('outfit', 'headband'), 'chosen');
    assert.strictEqual(pickLook('floor', 'chess'), 'bought');
    assert.strictEqual(S.money, 0);
    S.place = 'server';
    assert.strictEqual(currentLook('floor'), '');
    assert.strictEqual(pickLook('floor', 'chess'), 'chosen');
    assert.strictEqual(S.money, 0);
    const looks: Partial<Career['looks']> = {
      owned: ['headband', 'chess'],
      outfit: 'headband',
      companion: '',
      chair: '',
      gilding: '',
      title: '',
    };
    looks.floors = { office: 'chess', server: 'chess' };
    assert.deepStrictEqual(S.looks, looks);
    S.place = 'office';

    /* items not bought and unknown ones are dropped when loading */
    const load = (looks: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, looks }) }).looks;
    assert.deepStrictEqual(load(looks), looks);
    assert.deepStrictEqual(
      load({
        owned: ['cape', 'gone'],
        outfit: 'crown',
        floors: { office: 'lawn', server: 'cape', gone: 'chess' },
      }),
      { owned: ['cape'], outfit: '', floors: {}, companion: '', chair: '', gilding: '', title: '' },
    );
    S.looks = {
      owned: [],
      outfit: '',
      floors: {},
      companion: '',
      chair: '',
      gilding: '',
      title: '',
    };
  },
  'Looks from achievements: not for sale, also for an earlier achievement, gone without it'() {
    const { S } = test,
      before = S.achievements,
      load = (achievements: unknown, looks: unknown) =>
        loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, achievements, looks }) }).looks,
      chosen = {
        owned: [],
        outfit: 'mothwings',
        floors: { office: 'tiles' },
        companion: 'cat',
        chair: 'shoppingcart',
        gilding: 'goldweapon',
        title: 'fireproof',
      };
    const none: Career['looks'] = {
      owned: [],
      outfit: '',
      floors: {},
      companion: '',
      chair: '',
      gilding: '',
      title: '',
    };
    const items = Object.entries(LOOKS).flatMap(([kind, o]) =>
      Object.entries(o as Record<LookId, Look>).map(([id, data]) => ({ kind, id, ...data })),
    );
    /* one list of what is owned, so no id may appear twice, and an achievement brings one item at most */
    assert.strictEqual(new Set(items.map((o) => o.id)).size, items.length);
    const earned = items.filter((o) => o.by);
    assert.strictEqual(new Set(earned.map((o) => o.by)).size, earned.length);
    S.money = 1e6;
    S.looks = { ...none, owned: [], floors: {} };
    for (const { kind, id, by, p, k, still } of items) {
      assert(!by !== !p, id);
      if (!by) continue;
      /* the message and the list name both */
      assert(CAREER.ACHIEVEMENTS[by].g! > 0 && !CAREER.ACHIEVEMENTS[by].w, by);
      assert.deepStrictEqual(lookFrom(by), [kind, id]);
      if (kind === 'companion') assert(ART[k!] && ART[still!], id);
      if (kind === 'chair') assert(ART[k!], id);
      S.achievements = [];
      assert(!ownsLook(id), id);
      assert.strictEqual(pickLook(kind, id), null);
      S.achievements = [by];
      assert.strictEqual(pickLook(kind, id), 'chosen');
      assert.strictEqual(currentLook(kind), id);
    }
    assert.strictEqual(S.money, 1e6);
    assert.deepStrictEqual(S.looks.owned, []);
    assert.deepStrictEqual(
      load(['moth', 'canteen', 'allstaff', 'ambitious', 'masterpiece', 'smokebreak'], chosen),
      chosen,
    );
    assert.deepStrictEqual(load([], chosen), none);
    /* nobody owns them through the list of purchases */
    assert.deepStrictEqual(load([], { ...chosen, owned: ['mothwings', 'tiles', 'cat'] }), none);
    Object.assign(S, { achievements: before, looks: none, money: 0 });
  },
  'Dodge roll: every chair from an achievement has a drawing, none is the chair of the weapon'() {
    const { S } = test;
    assert.strictEqual(rollingChair(), 'rollchair');
    for (const [id, { k }] of Object.entries(LOOKS.chair)) {
      S.looks.chair = id;
      assert.strictEqual(rollingChair(), k);
      assert(ART[k!] && !['chair', 'throne', 'rollchair'].includes(k!), k);
    }
    S.looks.chair = '';
  },
  'Workshop: every variant has a drawing of its own, before and during a run, and so has what it shoots'() {
    const { S } = test;
    for (const [w, variants] of Object.entries(WEAPONS.VARIANTS)) {
      const { i } = WEAPONS.WEAP[w];
      S.variants = { owned: [], chosen: {} };
      const p = mastery().master(w);
      game.tier = 0;
      assert.strictEqual(weaponDrawing(w), i);
      assert.strictEqual(chosenDrawing(w), i);
      assert.strictEqual(shotDrawing(w, 'staple'), 'staple');
      for (const [id, { c, shot }] of Object.entries(variants as Record<VariantId, Variant>)) {
        S.variants.chosen = { [w]: id };
        game.variant = id;
        assert.strictEqual(chosenDrawing(w), id);
        assert.strictEqual(weaponDrawing(w), id);
        assert(ART[id] && ART[id] !== ART[i], id);
        /* in its own colours, only the shared drawing of the super weapon is recoloured */
        assert.strictEqual(weaponTint(w), undefined);
        const shared = WEAPONS.EI[w];
        assert.strictEqual(weaponDrawing(w, true), shared || id);
        assert.strictEqual(weaponTint(w, true), shared && c);
        assert(!shot || ART[shot], shot);
        assert.strictEqual(shotDrawing(w, 'staple'), shot || 'staple');
      }
      assert(p.w[w]);
      const other = Object.keys(WEAPONS.WEAP).find((k) => k !== w)!;
      assert.strictEqual(weaponDrawing(other), WEAPONS.WEAP[other].i);
    }
    S.variants = { owned: [], chosen: {} };
    S.tiers = {};
  },
  'Gold: only on the starting weapon at the highest tier, its shots need the second achievement'() {
    const { S } = test,
      before = S.achievements;
    startIdle();
    S.achievements = [];
    const w = game.character.w,
      other = Object.keys(WEAPONS.WEAP).find((k) => k !== w);
    game.tier = TIERS.length;
    assert(!isGolden(w) && weaponTint(w) === undefined);
    /* put on right away */
    earn('masterpiece');
    assert.strictEqual(S.looks.gilding, 'goldweapon');
    assert(isGolden(w) && !hasGoldenShots(w) && !isGolden(other!));
    assert.strictEqual(weaponTint(w), GOLD.tint);
    assert.strictEqual(shotTint(w), undefined);
    earn('armoury');
    assert(hasGoldenShots(w) && !hasGoldenShots(other!));
    assert.strictEqual(shotColor(w, '#fff'), GOLD.color);
    assert.strictEqual(shotColor(other!, '#fff'), '#fff');
    for (game.tier = 0; game.tier < TIERS.length; game.tier++)
      assert(!isGolden(w) && !hasGoldenShots(w));
    /* the same weapons as before in the daily shift */
    game.tier = 0;
    S.looks.gilding = '';
    S.achievements = before;
  },
  'Mementos: one per boss, only with its achievement, and none beside another look'() {
    const { S } = test,
      before = S.achievements,
      canvas = document.createElement('canvas').getContext('2d'),
      looks = Object.values(LOOKS).flatMap(Object.values);
    assert.strictEqual(new Set(Object.values(MEMENTOS)).size, Object.keys(MEMENTOS).length);
    for (const [id, by] of Object.entries(MEMENTOS)) {
      const { g, boss } = CAREER.ACHIEVEMENTS[by];
      assert((g || 0) > 0 && boss, id);
      assert(!looks.some((o) => o.by === by), id);
      assert.deepStrictEqual(lookFrom(by), ['memento', id]);
      S.achievements = [];
      assert(!ownsMemento(id), id);
      S.achievements = [by];
      assert(ownsMemento(id), id);
      (PAINT_MEMENTO[id] as Drawing)(canvas);
    }
    S.achievements = before;
    /* every boss leaves something: a weapon, a look or a memento */
    for (const [k, { boss, w }] of Object.entries(CAREER.ACHIEVEMENTS))
      if (boss) assert(w || lookFrom(k), k);
  },
  'Companions: they walk where the player walked, sit down later and change nothing in the run'() {
    const { S } = test,
      before = S.achievements;
    startIdle();
    step();
    assert.strictEqual(game.companion, null);
    S.achievements = ['allstaff'];
    S.looks.companion = 'cat';
    const { p } = game;
    step();
    assert(Math.hypot(p.x - game.companion!.x, p.y - game.companion!.y) <= FOLLOW.beside + 0.01);
    /* around a corner: it stays on the way of the player instead of cutting across */
    const [x0, y0] = [p.x, p.y];
    const move = (dx: number, dy: number, n: number) => {
      for (let i = 0; i < n; i++) {
        p.x += dx;
        p.y += dy;
        updateCompanion(1 / 30);
        const { x, y, path } = game.companion!;
        assert(Math.abs(y - y0) < 0.01 || Math.abs(x - x0 - 200) < 0.01, `${x} ${y}`);
        assert(path.length < 12);
      }
    };
    move(4, 0, 50);
    assert(!companionWaits(game.companion!));
    move(0, 4, 30);
    assert(Math.abs(p.y - game.companion!.y - FOLLOW.gap) < 0.01);
    for (let i = 0; i < 20; i++) updateCompanion(1 / 30);
    assert(companionWaits(game.companion!));
    /* after the lift of the marathon it is there right away */
    p.x += 3000;
    updateCompanion(1 / 30);
    assert(Math.hypot(p.x - game.companion!.x, p.y - game.companion!.y) <= FOLLOW.beside + 0.01);
    S.looks.companion = '';
    updateCompanion(1 / 30);
    assert.strictEqual(game.companion, null);
    S.achievements = before;
  },
  'Outfits and floor coverings: they do not change the values of the character'() {
    const { S } = test,
      start = () => {
        test.reset();
        return JSON.stringify(game.p);
      };
    const plain = start();
    S.achievements = ['allstaff'];
    S.looks = {
      owned: ['cape', 'lawn'],
      outfit: 'cape',
      floors: { office: 'lawn' },
      companion: 'cat',
    } as Career['looks'];
    assert.strictEqual(start(), plain);
    S.looks = {
      owned: [],
      outfit: '',
      floors: {},
      companion: '',
      chair: '',
      gilding: '',
      title: '',
    };
  },
  'Floor coverings: they are as light as the built-in ones, so that dangers stay recognisable'() {
    const brightness = (hex: string) =>
      [0.2126, 0.7152, 0.0722].reduce((sum, w, i) => {
        const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
        return sum + w * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      }, 0);
    /* Server room 0.12, open-plan office 0.16 */
    for (const [k, { c }] of Object.entries(LOOKS.floor))
      for (const q of c!) assert(brightness(q) > 0.1 && brightness(q) < 0.21, k + ' ' + q);
  },
  'Materials: every floor has its own, and all have a drawing'() {
    const used = Object.values(DAYS.PLACES).map((o) => o.material);
    assert.deepStrictEqual([...used, 'goldstamp'], Object.keys(MATERIALS));
    for (const k in MATERIALS) assert(ART[k], k);
  },
  'Materials: a find spot needs some seconds inside, brings its share once and is kept after a loss'() {
    startIdle();
    const { S } = test;
    S.materials = {};
    game.T = FINDS[1]!.t - 0.01;
    game.findCount = 1;
    step();
    const { find } = game;
    assert.strictEqual(find!.k, 'clips');
    /* leaving keeps the progress */
    Object.assign(game.p, { x: find!.x, y: find!.y });
    for (let i = 0; i < 45; i++) step();
    game.p.x += FIND.far;
    for (let i = 0; i < 90; i++) step();
    assert(game.find && find!.held > 1.4 && find!.held < 1.6, String(find!.held));
    game.p.x = find!.x;
    for (let i = 0; i < 45; i++) step();
    assert.strictEqual(game.find, null);
    assert.deepStrictEqual(S.materials, { clips: 2 });
    test.finish(false);
    assert.deepStrictEqual(S.materials, { clips: 2 });
    assert.deepStrictEqual(loadCareer().materials, { clips: 2 }, 'saved');
    S.materials = {};
  },
  'Materials: a find spot disappears after a while and never lasts until the final boss'() {
    for (const { t } of FINDS) {
      assert(t + 5 < FIND.end);
      startIdle();
      game.findCount = FINDS.findIndex((o) => o.t === t);
      game.T = t;
      step();
      assert(game.find);
      Object.assign(game.p, { x: game.find.x + 5000, y: game.find.y });
      const from = game.T;
      while (game.find) step();
      assert(game.T - from <= FIND.last + 0.1 && game.T <= FIND.end + 0.1, String(game.T));
    }
  },
  'Materials: bosses leave some behind once, final bosses golden stamps only from stress 3 on'() {
    const { S } = test;
    for (const [place, material] of [
      ['office', 'clips'],
      ['executive', 'goldleaf'],
    ] as const)
      for (const stress of [0, 2, 3, 5, 6]) {
        startAs('hero', { place, stress, maxStress: { [place]: stress } });
        S.materials = {};
        const bosses = DAYS.PLACES[place!].bosses || { printer: 'printer', meeting: 'meeting' };
        game.p.w = {};
        for (const k of [bosses.printer, bosses.printer, bosses.meeting])
          hit(spawn(k!, 300, 0), 1e6, 'mail');
        const boss = spawn(place === 'office' ? 'manager' : 'ceo', 300, 0);
        for (const e of boss.board?.members || [boss]) hit(e, 1e7, 'mail');
        for (const e of game.foes) if (e.f.boss && !e.dead) hit(e, 1e7, 'mail');
        assert(game.won, place);
        step();
        assert.deepStrictEqual(
          S.materials,
          stress < 3 ? { [material]: 4 } : { [material]: 4, goldstamp: stress < 6 ? 1 : 2 },
          place! + stress,
        );
      }
    Object.assign(S, { materials: {}, stress: 0, maxStress: {}, place: 'office' });
  },
  'Materials: none in the daily shift, in the marathon and in overtime'() {
    const { S } = test;
    S.materials = {};
    const empty = (name: string) => {
      game.p.w = {};
      game.p.hp = game.p.mh = 1e9;
      game.T = FINDS[0]!.t;
      step();
      assert.strictEqual(game.find, null, name);
      hit(spawn('printer', 300, 0), 1e6, 'mail');
      step();
      assert.deepStrictEqual(S.materials, {}, name);
    };
    startAs('hero', {}, day(2026, 12, 25));
    empty('daily shift');
    startAs('hero', {});
    test.reset(null, 'marathon');
    empty('marathon');
    startAs('hero', {});
    game.won = true;
    game.findCount = FINDS.length;
    empty('overtime');
  },
  'Materials: a find spot can be reached on every floor and lies clear of dangers'() {
    startIdle();
    for (const place of Object.keys(DAYS.PLACES)) {
      game.place = place;
      for (let i = 0; i < 12; i++) {
        const start = { x: (i - 6) * 610, y: i * 370, r: 13 };
        solid(start);
        Object.assign(game.p, { x: start.x, y: start.y });
        const q = findPlace();
        assert(q, place);
        const d = Math.hypot(q.x - start.x, q.y - start.y);
        assert(d >= FIND.near && d <= FIND.far);
        if (place === 'carpark') assert(!onLane(q.y, FIND.r));
        /* spreads out in steps of 20 pixels from the player until it gets into the circle */
        const seen = new Set(['0,0']);
        let edge: Direction[] = [[0, 0]],
          reached = false;
        while (edge.length && !reached) {
          const next: Direction[] = [];
          for (const [a, b] of edge)
            for (const [m, n] of [
              [a! + 1, b],
              [a! - 1, b],
              [a, b! + 1],
              [a, b! - 1],
            ]) {
              const o = { x: start.x + m! * 20, y: start.y + n! * 20, r: 13 };
              if (Math.abs(m!) > 60 || Math.abs(n!) > 60 || seen.has(m + ',' + n)) continue;
              seen.add(m + ',' + n);
              if (solid(o)) continue;
              if (Math.hypot(o.x - q.x, o.y - q.y) < 30) reached = true;
              next.push([m!, n!]);
            }
          edge = next;
        }
        assert(reached, `${place}: ${start.x}, ${start.y}`);
      }
    }
    game.place = 'office';
  },
  'Tiers: bought one after the other with two materials, broken saves are repaired'() {
    const { S } = test;
    assert.deepStrictEqual(Object.keys(TIER_MATERIALS), Object.keys(WEAPONS.WEAP));
    for (const list of Object.values(TIER_MATERIALS)) {
      assert.strictEqual(new Set(list).size, 2);
      assert(list.every((k) => MATERIALS[k] && k !== 'goldstamp'));
    }
    /* over all weapons, every floor's material is needed more than that of the next floor */
    const floors = Object.values(DAYS.PLACES).map((o) => o.material);
    const demand = floors.map(() => 0);
    for (const list of Object.values(TIER_MATERIALS))
      for (const { price } of TIERS)
        list.forEach((k, i) => (demand[floors.indexOf(k)]! += price[i]!));
    for (let i = 1; i < floors.length; i++)
      assert(
        demand[i]! < demand[i - 1]!,
        `${floors[i]} ${demand[i]}, ${floors[i - 1]} ${demand[i - 1]}`,
      );
    for (const [w, [first, second]] of Object.entries(TIER_MATERIALS))
      assert(floors.indexOf(first) < floors.indexOf(second), `${w}: earlier floor first`);
    Object.assign(S, { tiers: {}, materials: { clips: 9, cable: 50 } });
    assert.strictEqual(buyTier('stapler'), false, 'one piece short');
    S.materials.clips = 30;
    assert(buyTier('stapler'));
    assert.deepStrictEqual(S.materials, { clips: 20, cable: 50 });
    assert(buyTier('stapler'));
    assert.deepStrictEqual(S.materials, { clips: 5, cable: 35 });
    S.materials = { clips: 20, cable: 20, goldstamp: 2 };
    assert.strictEqual(buyTier('stapler'), false, 'one golden stamp short');
    S.materials.goldstamp = 3;
    assert(buyTier('stapler'));
    assert.deepStrictEqual(S.materials, { clips: 0, cable: 0, goldstamp: 0 });
    S.materials = { clips: 999, cable: 999, goldstamp: 999 };
    assert.strictEqual(tierPrice('stapler'), null);
    assert.strictEqual(buyTier('stapler'), false, 'highest tier');
    assert.deepStrictEqual(S.tiers, { stapler: 3 });
    const load = (tiers: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, tiers }) }).tiers;
    assert.deepStrictEqual(load({ stapler: 99, mugs: -1, punch: 'x', sword: 1 }), {
      stapler: TIERS.length,
    });
    assert.deepStrictEqual(load(null), {});
    Object.assign(S, { tiers: {}, materials: {} });
  },
  'Materials trader: only what was found before, every piece doubles the price of its material'() {
    const { S } = test;
    const floors = Object.values(DAYS.PLACES).map((o) => o.material);
    Object.assign(S, { money: 1e6, materials: {}, trader: {} });
    for (const k of Object.keys(MATERIALS)) {
      assert.strictEqual(materialPrice(k), null, k + ' has never been found');
      assert.strictEqual(buyMaterial(k), false);
    }
    assert.deepStrictEqual([S.money, S.materials], [1e6, {}]);
    /* used up counts as found, golden stamps are never for sale */
    S.materials = Object.fromEntries(Object.keys(MATERIALS).map((k) => [k, 0]));
    assert.strictEqual(materialPrice('goldstamp'), null);
    assert.strictEqual(buyMaterial('goldstamp'), false);
    /* higher floors cost more, all prices are round and rise with every piece */
    for (const [i, k] of floors.entries()) {
      if (i) assert(materialPrice(k)! > materialPrice(floors[i - 1]!)!, k);
      S.trader = {};
      let last = 0;
      for (let n = 0; n <= 8; n++) {
        S.trader[k] = n;
        const price = materialPrice(k)!;
        assert.strictEqual(price % (price < 1000 ? 50 : 500), 0, `${k} ${price}`);
        assert(price > last, `${k}: ${price} after ${last}`);
        last = price;
      }
      S.trader = {};
    }
    const first = materialPrice('clips')!,
      cable = materialPrice('cable');
    assert.strictEqual(first, TRADER.first);
    S.money = first * 3 - 1;
    assert(buyMaterial('clips'));
    assert.deepStrictEqual([S.materials.clips, materialPrice('clips')], [1, first * 2]);
    assert.strictEqual(materialPrice('cable'), cable, 'other materials keep their price');
    assert.strictEqual(buyMaterial('clips'), false, 'one euro short');
    assert.deepStrictEqual([S.money, S.materials.clips], [first * 2 - 1, 1]);
    Object.assign(S, { money: 0, materials: {}, trader: {} });
  },
  'Materials trader: every shift halves the prices once, quitting early does not'() {
    const { S } = test;
    const shift = (t: number, ...ends: boolean[]) => {
      startAs('hero', { materials: { clips: 0 } });
      game.T = t;
      for (const win of ends) test.finish(win);
    };
    S.trader = { clips: 3, cable: 1 };
    shift(TRADER.minTime - 1, false);
    assert.deepStrictEqual(S.trader, { clips: 3, cable: 1 }, 'quit early');
    shift(TRADER.minTime, false);
    assert.deepStrictEqual(S.trader, { clips: 2 });
    shift(480, true, false);
    assert.deepStrictEqual(S.trader, { clips: 1 }, 'overtime is no second shift');
    assert.strictEqual(materialPrice('clips'), TRADER.first * 2);
    shift(480, true);
    shift(480, true);
    assert.strictEqual(materialPrice('clips'), TRADER.first, 'never below the first price');
    const load = (trader: unknown) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, trader }) }).trader;
    assert.deepStrictEqual(load({ clips: 2, cable: -1, steel: 'x', gold: 3, oil: 1e9 }), {
      clips: 2,
      oil: TRADER.most,
    });
    assert.deepStrictEqual(load(null), {});
    Object.assign(S, { materials: {}, trader: {} });
  },
  'Tiers: they only strengthen the own starting weapon, with every variant, and not in the daily shift'() {
    const { S } = test;
    S.tiers = { stapler: 2, mugs: 1 };
    const dmg = (k: WeaponId) => weaponLevel(k, 6)[WEAPONS.WEAP[k].fields.indexOf('dmg')];
    try {
      startAs('hero');
      assert.strictEqual(dmg('stapler'), 22 * 1.3);
      assert.strictEqual(dmg('mugs'), 30, 'weapon of someone else');
      S.variants = { owned: ['plier'], chosen: { stapler: 'plier' } };
      startAs('hero');
      assert(Math.abs(dmg('stapler')! - 22 * 0.58 * 1.3) < 1e-9);
      startAs('hero', {}, { ...day(2026, 12, 25), character: 'hero' });
      assert.strictEqual(dmg('stapler'), 22, 'daily shift');
      test.reset(null, 'marathon');
      assert(dmg('stapler')! > 22 * 0.58, 'marathon');
    } finally {
      Object.assign(S, { tiers: {}, variants: { owned: [], chosen: {} } });
    }
  },
  'Tiers: every weapon hits harder and more often, and the shown values match'() {
    const { S } = test;
    for (const [character, { w }] of Object.entries(CAREER.CHARACTERS)) {
      const { fields } = WEAPONS.WEAP[w];
      for (let tier = 1; tier <= TIERS.length; tier++) {
        S.tiers = { [w]: tier };
        const p = startAs(character);
        assert.strictEqual(boughtTier(w), tier);
        for (let level = 1; level < 7; level++) {
          p.w[w] = level;
          const plain = weaponLevel(w, level, 0),
            values = weaponLevel(w, level);
          fields.forEach((field, i) => {
            if (plain[i] === undefined) return;
            const wanted =
              plain[i] * ((TIERS[tier - 1] as Partial<Record<WeaponField, number>>)[field] ?? 1);
            assert(Math.abs(values[i]! - wanted) < 1e-9, w + field);
          });
          /* in the pause menu the tier counts as a bonus */
          const { base, value } = weaponValues(w).find((o) => o.field === 'dmg')!;
          assert(Math.abs(value / base - TIERS[tier - 1]!.dmg * mulD()) < 1e-9, w);
        }
        if (WEAPONS.WEAP[w].pause)
          assert(
            Math.abs(weaponPause(w) / weaponPause(w, 0, 0) - (TIERS[tier - 1]!.cd ?? 1)) < 1e-9,
          );
        assert.strictEqual(tierBonuses(w, tier).length, Math.min(tier, 2), w);
        assert(tierBonuses(w, tier).every((o) => o.good));
        run(3);
      }
    }
    S.tiers = {};
  },
  'Achievements: six for materials and tiers, also if everything has been used up'() {
    startIdle();
    const { S } = test,
      earned = () => S.achievements.splice(0).join();
    const materials = Object.values(DAYS.PLACES).map((o) => o.material);
    const boss = (stress: number) => {
      startAs('hero');
      Object.assign(game, { stress, fallen: [{ role: 'manager', x: 0, y: 0 }] });
      step();
      return earned();
    };
    S.materials = {};
    assert.strictEqual(boss(0), '');
    assert.strictEqual(boss(3), 'sealed');
    /* used up materials count, also after loading */
    S.materials = Object.fromEntries(materials.map((k) => [k, 0]));
    assert.deepStrictEqual(
      loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, materials: S.materials }) }).materials,
      S.materials,
    );
    assert.strictEqual(boss(0), 'inventory');
    game.find = { x: 0, y: 0, k: 'clips', n: 1, held: 99, t: 9 };
    game.T = 100;
    game.findCount = 3;
    step();
    assert(earned().includes('finder'));
    const rich = () => Object.fromEntries(Object.keys(MATERIALS).map((k) => [k, 999]));
    S.tiers = {};
    S.materials = rich();
    const list = [];
    for (const w of Object.keys(TIER_MATERIALS))
      for (const _ of TIERS) {
        assert(buyTier(w));
        list.push(S.achievements.length);
      }
    assert.deepStrictEqual(list.slice(0, 4), [1, 1, 2, 2]);
    assert.deepStrictEqual(list.slice(-2), [2, 3]);
    assert.strictEqual(earned(), 'upgraded,masterpiece,armoury');
    Object.assign(S, { tiers: {}, materials: {} });
  },
  'Highest tier: every weapon has its own effect, but only as the starting weapon with that tier'() {
    const { S } = test;
    assert.deepStrictEqual(Object.keys(SPECIALS), Object.keys(WEAPONS.WEAP));
    for (const texts of Object.values(LANGUAGES))
      assert.deepStrictEqual(Object.keys(texts.tiers.effects), Object.keys(WEAPONS.WEAP));
    S.tiers = { stapler: 3, mugs: 2 };
    startAs('hero');
    assert.strictEqual(special('stapler'), SPECIALS.stapler);
    assert.strictEqual(special('mugs'), null);
    startAs('hero', {}, { ...day(2026, 12, 25), character: 'hero' });
    assert.strictEqual(special('stapler'), null, 'daily shift');
    S.tiers = {};
  },
  'Highest tier: every fourth swing of the mop goes all the way round, wet floor lasts longer'() {
    const { master, foe } = mastery(),
      p = master('mop'),
      { nth, wet } = SPECIALS.mop;
    const front = foe('binder', 50),
      behind = foe('binder', -70);
    const hits = [];
    for (let i = 0; i < nth * 2; i++) {
      for (const [e, x] of [
        [front, 50],
        [behind, -70],
      ] as const)
        Object.assign(e, { x, y: 0, kx: 0, ky: 0, hp: 1e6 });
      p.cd.mop = 0;
      step();
      p.cd.mop = 1e6;
      run(WEAPONS.MOP.sweep + 0.05);
      assert(front.hp < 1e6);
      hits.push(behind.hp < 1e6);
    }
    assert.deepStrictEqual(
      hits,
      hits.map((_, i) => i % nth === nth - 1),
    );
    p.w.mop = 6;
    p.cd.mop = 0;
    step();
    assert(wet > WEAPONS.MOP.wet);
    assert.strictEqual(game.wet[0]!.n, wet);
    test.S.tiers = {};
  },
  'Highest tier: every third throw of the desk bell bursts once more, the gong too'() {
    const { master, foe } = mastery(),
      { nth, more } = SPECIALS.bell;
    for (const [level, rings] of [
      [1, 1],
      [6, WEAPONS.BELL.rings],
    ]) {
      const p = master('bell');
      p.w.bell = level;
      foe('binder', 80);
      const left = [];
      for (let i = 0; i < nth * 2; i++) {
        test.bells.length = 0;
        p.cd.bell = 0;
        step();
        p.cd.bell = 1e6;
        assert(test.bells.every((q) => q.left === test.bells[0]!.left));
        left.push(test.bells[0]!.left);
      }
      assert.deepStrictEqual(
        left,
        left.map((_, i) => rings! + (i % nth === nth - 1 ? more : 0)),
      );
      /* the last throw had one more, all bells are gone in the end */
      run(WEAPONS.BELL.fly + WEAPONS.BELL.last + (rings! + more) * WEAPONS.BELL.again + 0.5);
      assert.strictEqual(test.bells.length, 0);
    }
    test.S.tiers = {};
  },
  'Highest tier: every sixth throw of the syringe is a booster, every eighth hit of the flashlight the high beam'() {
    const { master, foe } = mastery();
    let p = master('syringe');
    foe('binder', 100);
    const boosted = [];
    for (let i = 0; i < SPECIALS.syringe.nth * 2; i++) {
      game.shots = [];
      p.cd.syringe = 0;
      fire(0);
      boosted.push(game.shots[0]!.booster);
      const [, dmg, , , heal] = weaponLevel('syringe', 1),
        o = SPECIALS.syringe,
        [s] = game.shots;
      assert.strictEqual(s!.d, dmg * (s!.booster ? o.dmg : 1));
      assert.strictEqual(s!.heal, heal * (s!.booster ? o.heal : 1));
    }
    assert.deepStrictEqual(
      boosted,
      boosted.map((_, i) => i % SPECIALS.syringe.nth === SPECIALS.syringe.nth - 1),
    );
    p = master('flashlight');
    const reach = weaponLevel('flashlight', 1)[3],
      far = foe('binder', reach * 1.4),
      hits = [];
    for (let i = 0; i < SPECIALS.flashlight.nth * 2; i++) {
      far.hp = 1e6;
      p.cd.flashlight = 0;
      p.highBeam = 0;
      step();
      hits.push(far.hp < 1e6);
    }
    assert.deepStrictEqual(
      hits,
      hits.map((_, i) => i % SPECIALS.flashlight.nth === SPECIALS.flashlight.nth - 1),
    );
    test.S.tiers = {};
  },
  'Highest tier: in every third line of the typewriter each letter flies twice, the teleprinter too'() {
    const { master, foe } = mastery();
    for (const level of [1, 6]) {
      const p = master('typewriter'),
        letters: number[] = [],
        length = level > 5 ? WEAPONS.TYPE.tape : WEAPONS.TYPE.line;
      p.w.typewriter = level;
      foe('manager', 200);
      step();
      const [q] = test.typewriters;
      let n = 0;
      while (letters.length < 6) {
        step();
        if (q!.typed === 0 && q!.n > n) {
          letters.push(q!.n - n);
          n = q!.n;
        }
      }
      /* several machines share the count of the lines */
      if (level === 1)
        assert.deepStrictEqual(letters, [length, length, length * 2, length, length, length * 2]);
      else assert(letters.includes(length) && letters.includes(length * 2));
    }
    test.S.tiers = {};
  },
  'Highest tier: runs with every weapon and variant, normal and promoted'() {
    const { S } = test,
      { master } = mastery();
    for (const [w, variants] of Object.entries(WEAPONS.VARIANTS))
      for (const id of ['', ...Object.keys(variants)] as (VariantId | '')[])
        for (const level of [2, 6]) {
          S.variants = { owned: [id as VariantId], chosen: id ? { [w]: id } : {} };
          const p = master(w);
          assert.strictEqual(game.variant, id);
          p.w[w] = level;
          p.cd[w] = 0;
          for (let i = 0; i < 12; i++) spawn('note', 60 + i * 12, 40 - i * 8).hp = 12;
          for (let i = 0; i < 20; i++) spawn('binder', -60 - i * 10, 40 - i * 8);
          run(6);
          assert((game.dealt[w] || 0) > 0, w + id);
        }
    Object.assign(S, { tiers: {}, variants: { owned: [], chosen: {} } });
  },
  'Highest tier: stapler, briefcase, rubber band and chair hit harder at the right moment'() {
    const { foe, damage, master } = mastery(),
      { crit } = BASE;
    /* no critical hits, they would double the damage by chance */
    BASE.crit = -100;
    /* stapler: the tenth staple pins, a boss takes double damage */
    for (const k of ['binder', 'manager'] as const) {
      const p = master('stapler'),
        e = foe(k, 100);
      const hits = [];
      for (let i = 0; i < 20; i++) {
        p.cd.stapler = 0;
        hits.push(damage(e, () => run(0.3)));
        assert.strictEqual((e.frozen || 0) > 0, k === 'binder' && i % 10 === 9, k + i);
        assert(!(e.frozen! > SPECIALS.stapler.hold));
        e.frozen = 0;
        Object.assign(e, { x: p.x + 100, y: p.y, kx: 0, ky: 0 });
      }
      const factor = k === 'binder' ? 1 : SPECIALS.stapler.boss;
      assert(Math.abs(hits[9]! / hits[8]! - factor) < 1e-6);
      assert(Math.abs(hits[19]! / hits[18]! - factor) < 1e-6);
    }
    /* briefcase: two enemies on the way out add 10% on the way back */
    {
      const p = master('briefcase');
      const [e] = [foe('binder', 80), foe('binder', 130)],
        hits = [];
      e.v = 0;
      for (let i = 0; i < 45; i++) {
        const d = damage(e, () => run(1 / 30));
        if (d) hits.push(d);
        p.cd.briefcase = 1e6;
      }
      assert.strictEqual(hits.length, 2);
      assert(Math.abs(hits[1]! / hits[0]! - 1 - 2 * SPECIALS.briefcase.gain) < 1e-6);
    }
    /* rubber band: three jumps between two enemies, the last with triple damage */
    {
      const p = master('rubberband');
      const e = foe('binder', 60),
        hits = [];
      for (let i = 0; i < 30; i++) {
        const d = damage(e, () => run(1 / 30));
        if (d) hits.push(d);
        p.cd.rubberband = 1e6;
      }
      assert.strictEqual(hits.length, 1);
      game.bands.push({
        x: 0,
        y: 0,
        e,
        d: 10,
        j: 1,
        h: [],
        t: 4,
        rot: 0,
      } as unknown as Game['bands'][number]);
      assert.strictEqual(
        damage(e, () => run(0.3)),
        10 * mulD() * SPECIALS.rubberband.dmg,
      );
    }
    /* chair: 20% more with every bounce */
    {
      const p = master('chair');
      p.w.chair = 3;
      p.cd.chair = 0;
      step();
      p.cd.chair = 1e6;
      const [c] = game.chairs,
        first = c!.d,
        bounces = c!.b;
      /* straight to the side, in a corner it would bounce off both edges at once */
      Object.assign(c!, { vx: 390, vy: 0 });
      while (c!.b === bounces) step();
      assert(Math.abs(c!.d / first - 1 - SPECIALS.chair.gain) < 1e-9);
    }
    BASE.crit = crit;
    test.S.tiers = {};
  },
  'Highest tier: hole punch, coffee, plant and sticky notes make use of whoever they defeat'() {
    const { foe, master } = mastery();
    const weak = (x: number, y = 0) => Object.assign(foe('note', x, y), { hp: 0.1 });
    /* hole punch: six scraps, and only one burst at a time */
    {
      master('punch');
      for (const y of [0, 1]) weak(100, y);
      for (const y of [0, 1])
        game.shots.push({
          k: 'dot',
          src: 'punch',
          x: 100,
          y,
          vx: 1,
          vy: 0,
          d: 9,
          pc: 0,
          t: 1,
          r: 1,
          size: 1,
          rot: 0,
          h: [],
        });
      step();
      assert.strictEqual(game.shots.length, SPECIALS.punch.count);
    }
    /* coffee: small puddles, at most six of them */
    {
      master('spill');
      for (let i = 0; i < 9; i++) weak(300 + i, 300);
      game.pools.push({ x: 304, y: 300, r: 60, R: 60, d: 90, t: 9, n: 9, tick: 0, a: 0 } as Pool);
      step();
      const small = game.pools.filter((o) => o.small);
      assert.strictEqual(small.length, SPECIALS.spill.limit);
      assert.strictEqual(small[0]!.r, 60 * SPECIALS.spill.size);
      run(SPECIALS.spill.last + 0.1);
      assert.strictEqual(game.pools.filter((o) => o.small).length, 0);
    }
    /* plant: the tenth enemy eaten heals 1 health */
    {
      const p = master('plant');
      p.hp = 10;
      const eat = (n: number) => {
        for (let i = 0; i < n; i++) weak(300, 300);
        game.plants.push({
          x: 300,
          y: 300,
          R: 90,
          d: 90,
          t: 0.1,
          tick: 0,
          targets: 99,
        } as Game['plants'][number]);
        step();
        game.plants.length = 0;
      };
      eat(9);
      assert(p.hp < 10.1);
      eat(1);
      assert(Math.abs(p.hp - 10 - SPECIALS.plant.heal) < 0.1);
    }
    /* sticky notes: one new note after a defeat, none after that and none without a defeat */
    for (const [hp, notes] of [
      [0.1, 1],
      [1e6, 0],
    ] as const) {
      master('sticky');
      const e = Object.assign(foe('note', 200), { hp });
      for (const x of [340, 345]) foe('binder', x);
      game.notes.push({
        x: 200,
        y: 0,
        d: 50,
        R: 30,
        e,
        t: 0.01,
        u: 0,
        v: 0,
        k: 'pinknote',
        rot: 0,
        pop: 0,
      } as Game['notes'][number]);
      step();
      const flying = game.notes.filter((q) => !q.pop);
      assert.strictEqual(flying.length, notes);
      if (!notes) continue;
      const [q] = flying;
      while (!q!.e) step();
      q!.e.hp = 0.1;
      run(WEAPONS.STICKY.fuse + 0.1);
      assert.strictEqual(game.notes.filter((o) => !o.pop).length, 0, 'does not spread again');
    }
    test.S.tiers = {};
  },
  'Highest tier: mugs, email, laser, blaster and fan add something every few uses or seconds'() {
    const { foe, master } = mastery();
    /* mugs: out and back again */
    {
      master('mugs');
      const { every, last, further } = SPECIALS.mugs;
      run(every - last - 0.1);
      assert.strictEqual(mugReach(100), 100);
      let most = 0;
      for (let i = 0; i < last * 30; i++) {
        run(1 / 30);
        most = Math.max(most, mugReach(100));
      }
      assert(Math.abs(most - 100 * (1 + further)) < 1);
      run(0.2);
      assert.strictEqual(mugReach(100), 100);
    }
    const use = (p: Player, w: WeaponId) => {
      p.cd[w] = 0;
      step();
      p.cd[w] = 1e6;
    };
    /* email: the fifth wave has a weaker one behind it */
    {
      const p = master('mail');
      for (const n of [1, 1, 1, 1, 2]) {
        game.waves.length = 0;
        use(p, 'mail');
        assert.strictEqual(game.waves.length, n);
      }
      const [first, second] = game.waves;
      assert.strictEqual(second!.d, first!.d * SPECIALS.mail.dmg);
      const e = foe('binder', 40);
      run(0.3);
      assert(!second!.h.has(e));
      run(0.6);
      assert(second!.h.has(e));
    }
    /* laser: confuses for a second, then only again after five */
    {
      const p = master('laser');
      p.w.laser = 6;
      const start = game.T,
        dazzling = [];
      for (let i = 0; i < 70; i++) {
        game.T = start + i / 10;
        step();
        dazzling.push(isDazzling());
      }
      assert.strictEqual(dazzling.filter((o) => o).length, 20);
      assert(dazzling[5] && !dazzling[15] && !dazzling[45] && dazzling[55]);
    }
    /* blaster: the fourth burst has twice the darts, promoted the fourth shot */
    {
      const p = master('blaster');
      const bursts = [];
      for (let i = 0; i < 4; i++) {
        p.salvo = 0;
        use(p, 'blaster');
        bursts.push(p.salvo + 1);
      }
      assert.deepStrictEqual(bursts, [3, 3, 3, 6]);
      p.w.blaster = 6;
      const shots = [];
      for (let i = 0; i < 4; i++) {
        game.shots.length = 0;
        use(p, 'blaster');
        shots.push(game.shots.length);
      }
      assert.deepStrictEqual(shots, [5, 5, 5, 10]);
    }
    /* fan: the fourth gust freezes briefly, those of the air conditioning longer than usual */
    {
      const p = master('fan');
      foe('binder', 60);
      const { freeze, evo } = SPECIALS.fan;
      for (const [level, wanted] of [
        [1, [0, 0, 0, freeze]],
        [6, [evo, evo]],
      ] as const) {
        p.w.fan = level;
        for (const seconds of wanted!) {
          game.gusts.length = 0;
          use(p, 'fan');
          assert(game.gusts.length);
          assert(game.gusts.every((w) => w.freeze === seconds));
        }
      }
    }
    /* duck: the fifth squeak also reaches whoever stands too far away for the others */
    {
      const p = master('duck');
      const [, , , reach] = weaponLevel('duck', 1);
      foe('binder', 60);
      const { nth, reach: times } = SPECIALS.duck;
      const loud = [];
      for (let i = 0; i < 4000 && loud.length < 2 * nth; i++) {
        game.foes[0]!.hp = 1e6;
        const [q] = game.ducks;
        if (q) q.R = 0;
        test.update(1 / 60);
        if (game.ducks[0]?.R) loud.push(game.ducks[0].R / (reach * rangeFactor()));
      }
      loud.forEach((x, i) =>
        assert(Math.abs(x - ((i + 1) % nth ? 1 : times)) < 1e-9, `squeak ${i}`),
      );
      assert.strictEqual(loud.length, 2 * nth);
    }
    /* pen: the tenth hit of the trail is stronger, pulses without an enemy don't count */
    {
      const p = master('pen');
      p.cd.pen = 0;
      run(2);
      assert(game.ink.length);
      assert(!game.special.pen);
      const { crit } = BASE;
      /* no critical hits, they would double the damage by chance */
      BASE.crit = -100;
      const e = foe('binder', 0);
      const { nth, dmg } = SPECIALS.pen;
      const hits: number[] = [];
      for (let i = 0; i < 4000 && hits.length < nth; i++) {
        Object.assign(e, { x: p.x, y: p.y, hp: 1e6 });
        p.hp = p.mh;
        test.update(1 / 60);
        if (e.hp < 1e6) hits.push(1e6 - e.hp);
      }
      BASE.crit = crit;
      assert.strictEqual(hits.length, nth);
      hits.forEach((d, i) => assert(Math.abs(d / hits[0]! - (i === nth - 1 ? dmg : 1)) < 1e-6));
    }
    test.S.tiers = {};
  },
  'Languages: all have the same texts'() {
    const de = outline(LANGUAGES.de);
    assert(!de.some((k: string) => k.endsWith('empty')));
    for (const [k, texts] of Object.entries(LANGUAGES)) {
      assert.deepStrictEqual(outline(texts).sort(), [...de].sort(), k);
      /* nothing left over from the German original */
      if (k !== 'de') assert.doesNotMatch(JSON.stringify(texts), /[äÄöÖß„]/, k);
    }
  },
  'Languages: every break in a long name belongs to a character'() {
    /* A break for a renamed character would have no effect, and the name would stick out of its tile */
    for (const [k, texts] of Object.entries(LANGUAGES)) {
      const words = Object.values(texts.characters).flatMap((c) => c.name.split(' '));
      for (const word of texts.office.breaks.split(' ')) {
        assert.match(word, /^[^|]+\|[^|]+$/, k);
        assert(words.includes(word.replace('|', '')), `${k}: ${word}`);
      }
    }
  },
  'Languages: Spanish and French keep signs together with the word next to them'() {
    /* A normal space there could start a new line with the sign alone. Only the texts count, not the code around them */
    const read = (k: string) =>
      readFileSync(new URL(`../src/lang/${k}.ts`, import.meta.url), 'utf8');
    const strings = (k: string) => read(k).match(/'(?:\\.|[^'\\\n])*'/g);
    for (const [k, wrong] of [
      ['es', / [%€]/],
      ['fr', / [:;!?%€»]|« |[a-zà-ÿ]\\'/],
    ] as const)
      assert.deepStrictEqual(
        strings(k)!.filter((q) => wrong!.test(q)),
        [],
        k,
      );
  },
  'Modules: they do not import each other in a circle'() {
    const src = new URL('../src/', import.meta.url),
      done = new Set();
    const visit = (url: string, path: string[]) => {
      assert(!path.includes(url), [...path, url].join(' -> ').replaceAll(src.href, ''));
      if (done.has(url)) return;
      /* types are gone when the game runs, so they may refer to each other */
      const text = readFileSync(new URL(url), 'utf8').replace(/^import type [^;]*;/gm, '');
      for (const [, file] of text.matchAll(/from '(\.[^']+\.[jt]s)'/g))
        visit(new URL(file!, url).href, [...path, url]);
      done.add(url);
    };
    visit(new URL('main.ts', src).href, []);
  },
  'Languages: there are texts for all game data and labels'() {
    const { de } = LANGUAGES,
      same = (texts: object, data: object) =>
        assert.deepStrictEqual(Object.keys(texts), Object.keys(data));
    same(de.weapons, WEAPONS.WEAP);
    for (const k of Object.keys(WEAPONS.WEAP))
      assert.strictEqual(
        !!(de.weapons[k] as { units?: unknown }).units,
        WEAPONS.WEAP[k].fields.includes('count'),
        k,
      );
    same(de.gear, WEAPONS.PASS);
    same(de.characters, CAREER.CHARACTERS);
    same(de.upgrades, CAREER.UPGRADES);
    same(de.achievements, CAREER.ACHIEVEMENTS);
    same(de.places, DAYS.PLACES);
    same(de.goals, GOALS);
    same(de.materials, MATERIALS);
    same(de.variants, Object.assign({}, ...Object.values(WEAPONS.VARIANTS)));
    same(WEAPONS.VARIANTS, WEAPONS.WEAP);
    same(de.looks.outfit, { none: 0, ...LOOKS.outfit });
    same(de.looks.floor, { none: 0, ...LOOKS.floor });
    same(de.looks.companion, { none: 0, ...LOOKS.companion });
    same(de.looks.chair, { none: 0, ...LOOKS.chair });
    same(de.looks.gilding, { none: 0, ...LOOKS.gilding });
    same(de.looks.title, { none: 0, ...LOOKS.title });
    same(de.looks.memento, MEMENTOS);
    same(PAINT_MEMENTO, MEMENTOS);
    same(de.looks.reward, { ...LOOKS, memento: 0 });
    same(de.looks.active, LOOKS);
    same(OUTFITS, LOOKS.outfit);
    same(de.events, DAYS.EVENT);
    same(de.days, DAYS.DAY_TYPES);
    same(de.hours, DAYS.DAY);
    assert.deepStrictEqual(
      Object.keys(de.bosses).sort(),
      Object.keys(FOE)
        .filter((k) => FOE[k].boss && !FOE[k].part)
        .sort(),
    );
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    for (const [, k] of html.matchAll(/data-(?:text|label)="(\w+)"/g))
      assert(de.ui[k as keyof typeof de.ui], k);
  },
  'Changelog: development and links are dropped, text is output safely'() {
    const text = [
      '# Changelog',
      '## [0.1.2] - 2026-12-25 18:00 UTC - Only a test',
      '### Added',
      '- Only a test (for development). ([#2](https://example.org/2))',
      '## [0.1.1] - 2026-12-24 09:30 UTC - Bold & new',
      '<!-- pictures: character hero, place office -->',
      '### Added',
      '- **New** <b> & `code`. ([#1](https://example.org/1))',
      '### Changed',
      '- Tools (for development).',
    ].join('\n');
    const versions = parseChangelog(text);
    assert.deepStrictEqual(versions, [
      {
        version: '0.1.1',
        time: '2026-12-24T09:30Z',
        title: 'Bold & new',
        pictures: [
          ['character', 'hero'],
          ['place', 'office'],
        ],
        groups: [{ kind: 'added', title: 'Added', entries: ['**New** <b> & `code`.'] }],
      },
    ]);
    assert.strictEqual(
      entryHtml(versions[0]!.groups[0]!.entries[0]!),
      '<b>New</b> &lt;b&gt; &amp; code.',
    );
  },
  'Changelog: CHANGELOG.de.md contains everything players notice'() {
    const read = (file: string) =>
      parseChangelog(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
    const TITLES: Record<string, string> = {
      Added: 'Neu',
      Changed: 'Geändert',
      Fixed: 'Behoben',
      Removed: 'Entfernt',
    };
    /* one line per version, so that the message shows right away what is missing */
    const lines = (versions: ReturnType<typeof read>, title: (k: string) => string | undefined) =>
      versions.map(
        ({ version, time, groups }) =>
          `${version} (${time}) ` +
          groups.map((g) => `${title(g.title)}: ${g.entries.length}`).join(', '),
      );
    const en = read('CHANGELOG.md');
    assert(en.length > 0);
    assert.deepStrictEqual(
      lines(read('CHANGELOG.de.md'), (k) => k),
      lines(en, (k) => TITLES[k]),
      'CHANGELOG.de.md does not match CHANGELOG.md: version, time, group or number of entries',
    );
  },
  'Changelog: every version has a title and a time, the newest comes first'() {
    for (const file of ['CHANGELOG.md', 'CHANGELOG.de.md']) {
      const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
      let before = Date.now() + 5 * 60 * 1000;
      for (const heading of text.match(/^## .*$/gm)!) {
        const [, date, time] =
          heading.match(/^## \[\d+\.\d+\.\d+\] - (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC - \S.*$/) || [];
        assert(
          date,
          `${file}: "${heading}" must look like "## [0.1.2] - 2026-12-25 18:00 UTC - Title"`,
        );
        const at = Date.parse(`${date}T${time}Z`);
        assert(
          at <= before,
          `${file}: "${heading}" is later than the version above it, or than now`,
        );
        before = at;
      }
      for (const [, name] of text.matchAll(/^### (.*)$/gm)) assert(KINDS[name!.trim()], name);
    }
  },
  'Changelog: the pictures exist'() {
    const known: Record<string, object> = {
      character: CAREER.CHARACTERS,
      boss: FOE,
      place: DAYS.PLACES,
      icon: ART,
    };
    const text = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
    for (const { version, pictures } of parseChangelog(text))
      for (const [kind, k] of pictures)
        assert(Object.hasOwn(known[kind!] || {}, k), `${version}: ${kind} ${k}`);
    assert.strictEqual(
      text.match(/^<!--/gm)!.length,
      text.match(/^<!-- (pictures: .+|highlight) -->$/gm)!.length,
    );
  },
  'Changelog: softcapgames.com gets the newest versions marked as a highlight'() {
    const read = (file: string) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    const en = read('CHANGELOG.md'),
      de = read('CHANGELOG.de.md');
    const times = (text: string) => highlights(en, text).map(({ time }) => time);
    assert.strictEqual(times(en).length, 3);
    assert.deepStrictEqual(times(de), times(en));
    assert(!de.includes(HIGHLIGHT), 'highlights are only marked in CHANGELOG.md');
    assert.strictEqual(
      en.split(HIGHLIGHT).length - 1,
      en.match(/^## .*\n<!-- highlight -->$/gm)!.length,
      'the mark belongs directly below the heading',
    );
    const version = (n: number, mark = '') =>
      `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n${mark}### Added\n- **A** [b](c) ${n}\n\n`;
    const text = `# Title\n\n${version(3)}${version(2, HIGHLIGHT + '\n')}${version(1)}`;
    assert.deepStrictEqual(highlights(text, text), [
      { time: '2026-12-24T09:32Z', title: 'V2', text: 'A b 2' },
    ]);
  },
  'Website texts: a new entry under "Added" needs changed texts or a reason'() {
    const version = (n: number, entries: string[], group = 'Added') =>
      `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n\n### ${group}\n` +
      entries.map((entry) => `- ${entry}\n`).join('');
    const before = version(1, ['A cat', 'A dog']),
      after = version(2, ['A phone']) + before,
      other = ['CHANGELOG.md', 'src/main.ts'],
      reason = 'Website texts: not affected, because the phone is only a detail';
    /* no new entry */
    for (const text of [
      before,
      version(1, ['A big cat', 'A dog']),
      version(1, ['A dog']),
      version(2, ['Faster'], 'Changed') + before,
      version(2, ['A tool (for development).']) + before,
    ])
      assert.strictEqual(reminder(before, text, other, ''), null, text);
    /* a new entry, but someone has thought of the texts */
    assert.strictEqual(reminder(before, after, [...other, TEXTS], ''), null);
    assert.strictEqual(reminder(before, after, other, `Adds a phone.\r\n\r\n${reason}\r\n`), null);
    /* otherwise the message has everything needed */
    const message = reminder(before, after, other, 'Adds a phone.')!;
    for (const part of ['0.1.2: A phone', TEXTS, '\nWebsite texts: not affected, because <reason>'])
      assert(message.includes(part), part);
    assert(!message.includes('A cat'));
    /* also in a version that already exists */
    assert.deepStrictEqual(newEntries(before, version(1, ['A cat', 'A bird', 'A dog'])), [
      '0.1.1: A bird',
    ]);
  },
  'Website texts: only a line of its own with a real reason counts'() {
    const line = 'Website texts: not affected, because';
    assert(hasReason(`${line} only the sound changes`));
    for (const text of [
      '',
      line,
      `${line} <reason>`,
      `${line} ...`,
      `${line} TODO`,
      `${line}\nonly the sound changes`,
      `Note: ${line} only the sound changes`,
      `<!--\n${line} only the sound changes\n-->`,
    ])
      assert(!hasReason(text), text);
  },
  'Changelog: versions are compared by number'() {
    assert(newer('0.1.100', '0.1.99'));
    assert(newer('0.2.0', '0.1.140'));
    assert(!newer('0.1.99', '0.1.100'));
    assert(!newer('0.1.9', '0.1.9'));
  },
  'Languages: the first preferred language with a translation is the default, otherwise English'() {
    for (const [preferred, expected] of [
      [['de-AT', 'en'], 'de'],
      [['en-GB', 'de'], 'en'],
      [['it-IT', 'it', 'DE', 'en'], 'de'],
      [['it', 'es-MX'], 'es'],
      [['fr-CA', 'en'], 'fr'],
      [['it', 'pl'], 'en'],
      [[], 'en'],
    ] as const)
      assert.strictEqual(preferredLanguage(preferred), expected, preferred!.join());
  },
  'Languages: the choice is saved and does not change the daily shift'() {
    const shift = day(2027, 3, 3),
      offers = offersFor(shift);
    try {
      setLanguage('en');
      assert.strictEqual(storage['cubicle-survivors-language'], 'en');
      assert.deepStrictEqual(day(2027, 3, 3), shift);
      assert.strictEqual(offersFor(shift), offers);
    } finally {
      setLanguage('de');
    }
  },
  'Camera: the closer views change what is visible, but no rule'() {
    const { innerWidth, innerHeight } = globalThis;
    const view = (camera: Camera) => {
      settings.camera = camera;
      resize();
      return vis();
    };
    try {
      test.reset();
      for (const [w, h, zoom] of [
        [1920, 1080, 1.3],
        [1280, 720, 1.3],
        [390, 844, 1.3],
        [844, 390, 1.3],
        [360, 740, 1.3],
        [320, 480, 1.3],
      ]) {
        const size = `${w} × ${h}`;
        Object.assign(globalThis, { innerWidth: w, innerHeight: h });
        const far = view('far');
        assert.deepStrictEqual(field(), far, size);
        /* a phone shows as much towards its narrow sides as a desktop */
        if (Math.min(w!, h!) < PHONE.below) assert.ok(Math.min(...far) >= PHONE.view - 1e-9, size);
        const medium = view('medium');
        assert.deepStrictEqual(field(), far, size);
        const near = view('near');
        assert.deepStrictEqual(field(), far, size);
        assert.ok(far[0] > medium[0] && medium[0] > near[0], size);
        assert.strictEqual(+(far[0] / near[0]).toFixed(2), zoom, size);
        /* foes that keep their distance stay in the picture */
        assert.ok(Math.min(...near) >= Math.min(NEAR.view, ...far) - 1e-9, size);
        for (let i = 0; i < 100; i++) {
          const [x, y] = rim(),
            { p } = test.s;
          assert.ok(Math.abs(x - p.x) > far[0] || Math.abs(y - p.y) > far[1], size);
        }
      }
      /* rules must use field(), never what the camera shows */
      const folder = path.join(import.meta.dirname, '..', 'src', 'game');
      for (const file of readdirSync(folder))
        for (const [, names] of readFileSync(path.join(folder, file), 'utf8').matchAll(
          /import \{([^}]*)\} from '\.\.\/canvas\.[jt]s'/g,
        ))
          assert.doesNotMatch(names!, /\b(vis|Z|W|H)\b/, file);
    } finally {
      Object.assign(globalThis, { innerWidth, innerHeight });
      view('far');
    }
  },
  'Arrows: bosses, racers and swarms of emails outside the picture get one, single emails do not'() {
    test.reset();
    const { p } = game,
      [A, B] = vis(),
      kinds = () => arrows().map((o) => o.k),
      place = (k: FoeId, x: number, y: number) => spawn(k, p.x + x, p.y + y);
    game.foes = [];
    game.find = null;
    assert.deepStrictEqual(kinds(), []);
    for (let i = 0; i < FAST.enough - 1; i++) place('mail', A + 60, i * 5);
    assert.deepStrictEqual(kinds(), []);
    place('mail', A + 60, 25);
    assert.deepStrictEqual(kinds(), ['fast']);
    /* the same number spread out in all directions is nothing special */
    game.foes.forEach((e, i) => {
      const q = (i / FAST.enough) * 2 * Math.PI;
      e.x = p.x + Math.cos(q) * (A + B);
      e.y = p.y + Math.sin(q) * (A + B);
    });
    assert.deepStrictEqual(kinds(), []);
    game.foes = [];
    const racer = place('racer', -A - 60, 0);
    const [arrow] = arrows();
    assert.strictEqual(arrow!.k, 'fast');
    assert(arrow!.x < 0 && Math.abs(arrow!.y) < 1);
    racer.x = p.x - A - FAST.reach - 10;
    assert.deepStrictEqual(kinds(), [], 'too far away');
    racer.x = p.x - A / 2;
    assert.deepStrictEqual(kinds(), [], 'in the picture');
    racer.x = p.x - A - 60;
    /* every boss, but only one arrow in the same place */
    for (const k of Object.keys(FOE).filter((k) => FOE[k].boss && !FOE[k].part)) {
      game.foes = [racer, place(k, -A - 60, 0)];
      assert.deepStrictEqual(kinds(), ['boss'], k);
      draw(1);
    }
    const [, boss] = game.foes;
    boss!.hide = 1;
    assert.deepStrictEqual(kinds(), ['fast'], 'nothing gives away the archivist');
    test.reset();
  },
  'Arrows: displays in the way move them closer to the player, in the same direction'() {
    test.reset();
    const { p } = game,
      to = (x: number, y: number) => {
        Object.assign(game.cake!, { x: p.x + x, y: p.y + y });
        return arrows().find((o) => o.k === 'cake')!;
      };
    game.foes = [];
    test.event('cake');
    try {
      setDisplays([]);
      const free = to(0, 5000),
        side = to(5000, 0),
        /* a door sign at the bottom */
        left = innerWidth / 2 - 250,
        top = innerHeight - 196;
      setDisplays([{ left, right: left + 500, top, bottom: top + 92 }]);
      const moved = to(0, 5000);
      assert(moved.y < free.y);
      assert(innerHeight / 2 + moved.y < top - 20, 'above the sign');
      assert(Math.abs(moved.x) < 1);
      assert.deepStrictEqual(to(5000, 0), side, 'nothing in the way');
      /* a display close to the player does not push the arrow onto them */
      setDisplays([{ left: 0, right: innerWidth, top: innerHeight / 2 + 10, bottom: innerHeight }]);
      assert.strictEqual(Math.round(to(0, 5000).y), 40);
    } finally {
      setDisplays([]);
      test.reset();
    }
  },
  'Arrows: each shows a picture of what it points to'() {
    test.reset();
    const { p } = game,
      arts = () => arrows().map((o) => [o.k, o.art]),
      far = { x: p.x, y: p.y + 5000 };
    game.find = null;
    test.event('cake');
    Object.assign(game.cake!, far);
    game.foes = [];
    assert.deepStrictEqual(arts(), [['cake', 'cake']]);
    game.cake = null;
    for (const k of Object.keys(MATERIALS)) {
      game.find = { ...far, k, n: 1, held: 0, t: 9 };
      assert.deepStrictEqual(arts(), [['find', k]]);
      assert(ART[k], k);
      draw(1);
    }
    game.find = null;
    const thief = spawn('thief', far.x, far.y);
    game.foes = [thief];
    assert.deepStrictEqual(arts(), [], 'without loot');
    thief.loot.push(1);
    assert.deepStrictEqual(arts(), [['thief', 'thief']]);
    for (const k of ['racer', 'queuejumper'] as const) {
      game.foes = [spawn(k, p.x - vis()[0] - 60, p.y)];
      assert.deepStrictEqual(arts(), [['fast', k]]);
      draw(1);
    }
    test.reset();
  },
  'Quips: every character has three lines of their own for every occasion in all languages'() {
    try {
      for (const language of Object.keys(LANGUAGES)) {
        setLanguage(language);
        assert.deepStrictEqual(Object.keys(texts.quips), Object.keys(CAREER.CHARACTERS), language);
        for (const [k, lines] of Object.entries(texts.quips))
          assert.deepStrictEqual(Object.keys(lines), [...Object.keys(QUIPS), 'win'], k);
        const all = Object.values(texts.quips).flatMap((lines) => Object.values(lines).flat());
        assert.strictEqual(all.length, Object.keys(CAREER.CHARACTERS).length * 6 * 3, language);
        assert.strictEqual(new Set(all).size, all.length, `${language}: a line comes twice`);
        for (const line of all) assert(line && line.length <= 45, `${language}: ${line}`);
      }
    } finally {
      setLanguage('de');
    }
  },
  'Quips: once per occasion, at most one a minute, never when switched off'() {
    const chances = structuredClone(QUIPS),
      always = (chance: number) => {
        for (const o of Object.values(QUIPS)) o.chance = chance;
      },
      said = () => {
        const k = game.quip?.k;
        Object.assign(game, { quip: null, quipNext: 0 });
        return k;
      };
    let p = startIdle();
    try {
      always(1);
      p.hp = p.mh * 0.2;
      updateQuips(0);
      assert.strictEqual(game.quip?.k, 'low');
      /* never the same line twice in a row */
      for (let i = 0, last = -1; i < 20; i++) {
        const n = nextLine('low');
        assert(n !== last && n >= 0 && n < 3);
        last = n;
      }
      /* it goes away, and the next one has to wait */
      updateQuips(QUIP.last);
      assert.strictEqual(game.quip, null);
      quip('boss');
      assert.strictEqual(game.quip, null);
      game.T += QUIP.gap;
      quip('boss');
      assert.strictEqual(said(), 'boss');
      /* low health counts again only after recovering */
      p.hp = p.mh * 0.4;
      updateQuips(0);
      p.hp = p.mh * 0.2;
      updateQuips(0);
      assert.strictEqual(said(), undefined);
      p.hp = p.mh;
      updateQuips(0);
      p.hp = p.mh * 0.2;
      updateQuips(0);
      assert.strictEqual(said(), 'low');
      /* a cake counts once the player is there */
      game.cake = { x: p.x + 300, y: p.y, hp: 60, t: 20 };
      updateQuips(0);
      assert.strictEqual(said(), undefined);
      game.cake.x = p.x + 50;
      updateQuips(0);
      assert.strictEqual(said(), 'cake');
      updateQuips(0);
      assert.strictEqual(said(), undefined);
      /* a boss comes and is defeated. After the last one the result has the line. */
      p = startIdle();
      enterBoss('printer');
      assert.strictEqual(said(), 'boss');
      hit(game.boss!, 1e9);
      assert.strictEqual(said(), 'beaten');
      enterBoss('manager');
      said();
      hit(game.boss!, 1e9);
      assert(game.won);
      assert.strictEqual(said(), undefined);
      /* not every time, and not at all when switched off */
      always(0);
      quip('promoted');
      assert.strictEqual(said(), undefined);
      always(1);
      settings.quips = false;
      quip('promoted');
      assert.strictEqual(said(), undefined);
    } finally {
      for (const k of Object.keys(QUIPS)) QUIPS[k].chance = chances[k].chance;
      settings.quips = true;
      test.reset();
    }
  },
  'Settings: invalid values are discarded, valid ones are kept'() {
    const KEY = 'cubicle-survivors-settings',
      read = (value: string) => {
        storage[KEY] = value;
        return loadSettings();
      },
      standard = {
        music: 100,
        sounds: 100,
        background: false,
        resolution: 100,
        camera: 'far',
        shake: null,
        effects: null,
        quips: true,
        dpad: false,
        seenVersion: '',
      };
    try {
      delete storage[KEY];
      assert.deepStrictEqual(loadSettings(), standard);
      for (const broken of [
        '{',
        'null',
        '7',
        '{"music":"laut","resolution":13,"camera":2,"shake":1,"effects":"viel","quips":0,"background":1,"dpad":"yes","seenVersion":"new"}',
      ])
        assert.deepStrictEqual(read(broken), standard, broken);
      assert.deepStrictEqual(
        read(
          '{"music":-5,"sounds":34,"resolution":50,"camera":"near","shake":false,"effects":"low","quips":false,"background":true,"dpad":true,"seenVersion":"0.1.9"}',
        ),
        {
          music: 0,
          sounds: 30,
          background: true,
          resolution: 50,
          camera: 'near',
          shake: false,
          effects: 'low',
          quips: false,
          dpad: true,
          seenVersion: '0.1.9',
        },
      );
    } finally {
      delete storage[KEY];
    }
  },
  'Effects: every enemy breaks into something, but people and animals never into pieces'() {
    const alive =
      'consultant chatterbox thief sneezer micromanager racer auditor council birthday sysadmin queuejumper octopus fly pea cutlery meeting moth hacker queue guest cook golfcart dog privacy pigeon bat mouse exhaust marten manager consultancy';
    assert.deepStrictEqual(Object.keys(DEBRIS).sort(), Object.keys(FOE).sort());
    for (const k of alive.split(' ') as FoeId[]) assert(!DEBRIS[k].cut, k);
    try {
      for (const level of EFFECT_LEVELS) {
        settings.effects = level;
        for (const k of Object.keys(FOE)) {
          startIdle();
          const e = spawn(k, 300, 0);
          if (k === 'companycar') e.foot = true;
          if (k === 'consultancy') e.firm = { members: [e] } as unknown as Firm;
          hit(e, e.hp + 1, 'mail');
          assert(game.bits.length > 0, level + '/' + k);
          assert.strictEqual(
            game.bits.some((b) => b.k === 'piece'),
            level !== 'off' && !!DEBRIS[e.k].cut,
            level + '/' + k,
          );
          for (let i = 0; i < 80; i++) updateBits(1 / 30);
          assert.strictEqual(game.bits.length + game.flares.length, 0, level + '/' + k);
        }
      }
    } finally {
      settings.effects = null;
    }
  },
  'Effects: every enemy that breaks apart can be drawn, also as a copy and at night'() {
    settings.effects = 'full';
    try {
      for (const place of Object.keys(DAYS.PLACES))
        for (const k of Object.keys(FOE))
          for (const by of [null, {}]) {
            startIdle();
            game.place = place;
            const e = spawn(k, 300, 0, by as Foe | null);
            if (k === 'companycar') e.foot = true;
            if (k === 'consultancy') e.firm = { members: [e] } as unknown as Firm;
            game.T = 500;
            game.boss = e.f.boss ? e : null;
            draw(1);
            hit(e, e.hp + 1, 'mail');
            /* enough sparks for every colour to occur */
            for (let i = 0; i < 5; i++) shatter(e, 60, ['#fff']);
            draw(1);
          }
    } finally {
      settings.effects = null;
    }
  },
  'Effects: stapler and foam blaster show a muzzle flash, but not when effects are off'() {
    try {
      for (const level of EFFECT_LEVELS)
        for (const [k, l, flashes] of [
          ['stapler', 1, 1],
          ['stapler', 6, 1],
          ['blaster', 1, 1],
          ['blaster', 6, WEAPONS.WEAP.blaster.s[5]![0]],
        ] as const) {
          const name = [level, k, l].join('/');
          settings.effects = level;
          startIdle();
          game.p.w = { [k]: l };
          game.p.cd = { [k]: 0 };
          spawn('note', 300, 0);
          fire(0.001);
          assert(game.shots.length > 0, name);
          assert.strictEqual(
            game.muzzles.flatMap((o) => o.angles).length,
            level === 'off' ? 0 : flashes,
            name,
          );
          draw(1);
          /* a second shot replaces the flash instead of adding one */
          game.p.cd[k!] = 0;
          fire(0.001);
          assert(game.muzzles.length <= 1, name);
          updateBits(0.2);
          assert.strictEqual(game.muzzles.length, 0, name);
        }
    } finally {
      settings.effects = null;
    }
  },
  'Effects: the slow motion when a boss appears does not change the clock and time step'() {
    startIdle();
    game.T = 179.99;
    game.hour = 2;
    step();
    assert(game.boss && game.slowT > 0);
    const before = game.T;
    step();
    assert(Math.abs(game.T - before - 1 / 30) < 1e-9, 'update takes full steps');
    /* only the game loop in the browser shortens them, and that stops by itself */
    let real = 0;
    while (game.slowT > 0 && real < 5) {
      const dt = slowed(1 / 60);
      assert(dt > 0 && dt <= 1 / 60);
      real += 1 / 60;
    }
    assert(Math.abs(real - SLOW.last) < 0.03, String(real));
    assert.strictEqual(slowed(1 / 60), 1 / 60);
  },
  'Effects: the promotion of every weapon can be drawn, one at a time, and then goes away'() {
    try {
      for (const level of EFFECT_LEVELS) {
        settings.effects = level;
        for (const k of Object.keys(WEAPONS.WEAP)) {
          startIdle();
          promote('mugs');
          promote(k);
          assert.deepStrictEqual(
            game.flares.map((o) => o.weapon),
            [k],
          );
          for (let t = 0; t < PROMOTION.last + 0.1; t += 0.1) {
            draw(1);
            updateBits(0.1);
          }
          assert.strictEqual(game.flares.length, 0, level + '/' + k);
        }
      }
    } finally {
      settings.effects = null;
    }
  },
  'Languages: the result of the daily shift appears in the selected language'() {
    const shift = { d: '2027-03-03', p: 6543, n: 3, run: { t: 490, k: 1234, won: true, n: 2 } };
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: JSON.stringify({ shift }) }).shift, shift);
    try {
      assert.match(
        shareText(shift),
        /^Feierabend: Cubicle Survivors\nTägliche Schicht 3\.3\.2027\n/,
      );
      assert.match(shareText(shift), /🟩{8}🏆\nFeierabend um 17:10 Uhr, 1\.234 erledigt\n6\.543 /u);
      setLanguage('en');
      assert.match(shareText(shift), /^Feierabend: Cubicle Survivors\nDaily shift, 3 Mar 2027\n/);
      assert.match(shareText(shift), /Clocked out at 17:10, 1,234 dealt with\n6,543 points/);
      setLanguage('es');
      assert.match(shareText(shift), /^Feierabend: Cubicle Survivors\nTurno diario, 3\/3\/2027\n/);
      assert.match(shareText(shift), /Salida a las 17:10, 1234 resueltos\n6543 puntos/);
      setLanguage('fr');
      assert.match(
        shareText(shift),
        /^Feierabend: Cubicle Survivors\nService du jour, 03\/03\/2027\n/,
      );
      assert.match(shareText(shift), /Fin de journée à 17:10, 1\s234 traités\n6\s543 points/);
    } finally {
      setLanguage('de');
    }
  },
  'Floors: each has its own texts, and a win brings the achievement of the floor'() {
    for (const [place, o] of Object.entries(DAYS.PLACES)) {
      assert(CAREER.ACHIEVEMENTS[o.achievement], place);
      for (const { places } of Object.values(LANGUAGES)) {
        assert(places[place].won, place);
        assert(!o.requires || (places[place] as { locked?: string }).locked, place);
      }
      for (const won of [false, true]) {
        Object.assign(test.S, { character: 'hero', day: 0, place, achievements: [], winners: [] });
        test.reset();
        test.finish(won);
        const earned = Object.values(DAYS.PLACES).filter((q) =>
          test.S.achievements.includes(q.achievement),
        );
        assert.deepStrictEqual(earned, won ? [o] : []);
      }
      /* Team spirit and Company outing only count in the open-plan office */
      assert.deepStrictEqual(test.S.winners, place === 'office' ? ['hero'] : []);
    }
  },
  'Floors: stored ones stay selected, locked and unknown ones do not'() {
    const load = (place: string, achievements: string[]) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ place, achievements }) }).place;
    for (const [place, { requires }] of Object.entries(DAYS.PLACES)) {
      assert.strictEqual(load(place, requires ? [requires] : []), place);
      if (requires) assert.strictEqual(load(place, []), 'office');
    }
    for (const place of ['roof', 'toString', null]) assert.strictEqual(load(place!, []), 'office');
  },
  'Canteen: player and enemies keep sliding in soup instead of turning immediately'() {
    fight('cook', 'canteen');
    game.foes = [];
    const { p } = game,
      moved = (soup: boolean) => {
        /* walk to the right, then steer to the left */
        let way = 1;
        const walk = (): Direction => [way, 0];
        walk.manual = true;
        test.bot(walk);
        Object.assign(p, { x: 0, y: 0, glide: null });
        game.soup = soup ? [{ x: 0, y: 0, r: 300, t: 60, n: 60 } as Soup] : [];
        run(0.2);
        way = -1;
        const { x } = p;
        run(0.2);
        return p.x - x;
      };
    assert(moved(false) < -20);
    assert(moved(true) > 10);
    test.bot(null);
    /* The enemy walks left into the puddle, then the player is suddenly to its right */
    const chase = (soup: boolean) => {
      game.foes = [];
      Object.assign(p, { x: 0, y: -60 });
      game.soup = soup ? [{ x: 200, y: -60, r: 150, t: 60, n: 60 } as Soup] : [];
      const e = spawn('note', 200, -60);
      run(0.1);
      p.x = 400;
      const { x } = e;
      run(0.4);
      return e.x - x;
    };
    assert(chase(false) > 10);
    assert(chase(true) < -10);
  },
  'Canteen: a tray hits the player once per trip and enemies too'() {
    fight('cook', 'canteen');
    game.foes = [];
    const { p } = game;
    let lane;
    for (let i = -20; !lane; i += 2) [lane] = props(i, 0).trays!;
    while (trayAt(lane).state !== 1) game.T += 1 / 30;
    p.x = p.y = 0;
    const before = p.hits;
    while (trayAt(lane).state === 1) game.T += 1 / 30;
    const o = trayAt(lane),
      e = spawn('binder', o.x + o.dir * 200, o.y);
    Object.assign(p, { x: o.x + o.dir * 60, y: o.y });
    const { hp } = e;
    run(1);
    assert.strictEqual(p.hits, before + 1);
    assert(e.hp <= hp - TRAY.foeDm);
  },
  'Dishwasher: it stands still before the steam, which only hits nearby and leaves puddles'() {
    for (const [x, hits] of [
      [STEAM.r - 20, 1],
      [STEAM.r + 40, 0],
    ]) {
      const { p, boss } = fight('dishwasher', 'canteen');
      Object.assign(boss, { x: -x!, y: 0, n: 1, act: 0 });
      step();
      const at = boss.x;
      run(STEAM.warn - 0.1);
      assert.strictEqual(boss.x, at);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      assert.strictEqual(game.soup.length, 3);
    }
  },
  'Queue: guests follow the head, pass damage on and leave from back to front'() {
    const { boss } = fight('queue', 'canteen');
    run(1.9);
    const guests = () => game.foes.filter((e) => e.head === boss);
    assert.strictEqual(guests().length, QUEUE.guests);
    /* lined up: the last one is clearly further away from the head than the first */
    const [first] = guests(),
      last = guests().at(-1),
      away = (e: Foe) => Math.hypot(e.x - boss.x, e.y - boss.y);
    assert(away(first!) < QUEUE.gap * 2);
    assert(away(last!) > away(first!));
    const kills = game.kills,
      before = boss.hp;
    hit(first!, 100);
    assert(boss.hp < before && !first!.dead);
    boss.hp = boss.mh * 0.5;
    step();
    assert.deepStrictEqual(
      guests().map((e) => e.place),
      Array.from({ length: Math.ceil(QUEUE.guests / 2) }, (_, i) => i + 1),
    );
    hit(boss, 1e9);
    step();
    assert.strictEqual(guests().length, 0);
    assert.strictEqual(game.kills, kills + 1);
    assert(test.S.achievements.includes('queue'));
  },
  'Head cook: the ladle strike only hits whoever stays in the circle, and leaves soup'() {
    for (const [x, hits] of [
      [0, 1],
      [LADLE.r + 40, 0],
    ]) {
      const { p } = fight('cook', 'canteen');
      game.foes = [];
      game.ladles = [{ x: 0, y: 0, t: LADLE.warn }];
      p.x = x!;
      run(LADLE.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      assert.deepStrictEqual([game.ladles.length, game.soup.length], [0, 1]);
    }
  },
  'Head cook: the soup wave hits once, but not in its gaps'() {
    for (const [a, hits] of [
      [0, 0],
      [Math.PI / SURF.gaps, 1],
    ] as const) {
      const { p } = fight('cook', 'canteen');
      game.foes = [];
      const w = { x: p.x - 120, y: p.y, r: 20, a };
      assert.strictEqual(inGap(w, 0), !hits);
      game.surf = [w];
      run(1.5);
      assert.strictEqual(p.hits, hits);
      run(3);
      assert.strictEqual(game.surf.length, 0);
    }
  },
  'Head cook: she attacks in turns, and defeating her ends the day'() {
    const { boss } = fight('cook', 'canteen');
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      /* keep a distance, otherwise the dumplings hit immediately and are never seen */
      boss.x = 300;
      step();
      for (const k of ['ladles', 'surf', 'bad'] as const) if (game[k].length) seen.add(k);
    }
    assert.deepStrictEqual([...seen], ['ladles', 'surf', 'bad']);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.ladles, game.surf, game.won], [[], [], true]);
    run(1.5);
    assert.strictEqual(test.s.state, 'end');
    assert(test.S.achievements.includes('canteen'));
  },
  'Mail room and archive: they lie between the canteen and the executive floor'() {
    const { canteen, mailroom, archive, executive } = DAYS.PLACES;
    assert.strictEqual(mailroom.requires, canteen.achievement);
    assert.strictEqual(archive.requires, mailroom.achievement);
    assert.strictEqual(executive.requires, archive.achievement);
    const places = Object.values(DAYS.PLACES);
    for (const k of ['money', 'dm', 'count'] as const)
      for (let i = 1; i < places.length; i++) assert(places[i]![k] >= places[i - 1]![k], k);
  },
  'Mail room: nothing stands on the belts, parcels only fall onto them'() {
    startIdle();
    game.place = 'mailroom';
    let chutes = 0;
    const directions = new Set();
    for (let i = -12; i < 12; i++)
      for (let j = -12; j < 12; j++) {
        const all = props(i, j);
        for (const { x, y, w, h, k } of all)
          for (const [u, v] of [
            [x, y],
            [x, y - h],
            [x, y - h / 2],
          ] as const)
            for (const s of [-w, w])
              assert(!beltAt({ x: u! + s, y: v, r: 0 }), `${k} in chunk ${i}, ${j}`);
        for (const q of all.chutes!) assert(beltAt({ ...q, r: 0 }));
        chutes += all.chutes!.length;
        directions.add(beltAt({ x: i * CS, y: j * CS, r: 0 }));
      }
    assert(chutes > 50);
    assert.deepStrictEqual([...directions].sort(), [-1, 0, 1]);
    assert(!beltAt(game.p));
  },
  'Mail room: belts carry the player and enemies, but not flying enemies, bosses or a rolling player'() {
    for (const [row, dir] of [
      [1, 1],
      [3, -1],
    ] as const) {
      const p = startIdle();
      game.place = 'mailroom';
      /* where no parcel falls */
      let i = 0;
      while ([-1, 0, 1, 2].some((j) => props(i + j, row).chutes!.length)) i++;
      const X = i * CS;
      Object.assign(p, { x: X, y: row! * CS - 8, inv: 1e9 });
      const [binder, mail, boss] = (['binder', 'mail', 'printer'] as const).map((k, i) => {
        const e = spawn(k, X + 120 + i * 140, row! * CS - 8);
        return Object.assign(e, { v: 0, act: 1e9 });
      });
      const from = [p, binder, mail, boss].map((o) => o!.x);
      run(1);
      const ways = [p, binder, mail, boss].map((o, i) => o!.x - from[i]!);
      for (const way of ways.slice(0, 2)) assert(Math.abs(way - dir! * BELT.v) < 6, `${ways}`);
      for (const way of ways.slice(2)) assert(Math.abs(way) < 1, `${ways}`);
      game.foes = [];
      Object.assign(p, { x: X, dx: dir, dy: 0 });
      test.roll();
      run(DAYS.ROLL.last);
      assert(Math.abs(Math.abs(p.x - X) - DAYS.ROLL.way) < 20, `${p.x}`);
    }
  },
  'Mail room: even the slowest character can walk against every belt while slowed down'() {
    const slowest = Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)),
      v = BASE.speed * slowest * 0.64;
    assert(BELT.v < v, `${v}`);
    assert(SORTER.lane.pull < v, `${v}`);
  },
  'Mail room: a parcel hits exactly where its shadow was, enemies too'() {
    const p = startIdle();
    game.place = 'mailroom';
    let chute;
    for (let i = 3; !chute; i++) [chute] = props(i, 1).chutes!;
    const land = (away: number) => {
      game.foes = [];
      const hits = p.hits;
      Object.assign(p, { inv: 0, x: chute.x + 25, y: chute.y + away });
      const e = spawn('binder', chute.x - 20, chute.y + away);
      Object.assign(e, { hp: 1e6, v: 0 });
      /* right before the parcel lands, so that the belt hardly moves anyone */
      test.at(game.T + chuteWait(chute) - 0.05);
      Object.assign(p, { inv: 0, hits });
      run(0.15);
      return [p.hits > hits, e.hp < 1e6];
    };
    const near = land(0),
      far = land(CHUTE.r + 60);
    assert(near[1]);
    assert(near[0]);
    assert.deepStrictEqual(far, [false, false]);
  },
  'Pneumatic tube: out of reach in the floor, back within 1.2 seconds through one of the openings'() {
    const { p, boss } = fight('tube', 'mailroom');
    game.foes = [boss];
    boss.act = 0;
    step();
    assert.strictEqual(game.bad.length, TUBE.fan.n);
    for (let round = 0; round < 6; round++) {
      Object.assign(boss, { act: 0, n: 1 });
      game.bad = [];
      p.inv = 0;
      step();
      const { holes } = boss,
        { hp } = boss,
        hits = p.hits;
      assert.strictEqual(holes!.length, TUBE.holes);
      for (const q of holes!) {
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        assert(d > TUBE.r + p.r, 'never right under the player');
      }
      /* the player stands where it disappeared */
      Object.assign(boss, { x: p.x, y: p.y });
      assert.strictEqual(target(), null);
      hit(boss, 100);
      let t = 0;
      for (; (boss.under || 0) > 0; t += 1 / 30) {
        assert.deepStrictEqual([boss.hp, p.hits, game.bad.length], [hp, hits, 0]);
        step();
      }
      assert(t <= 1.2, `${t}`);
      assert(holes!.some((q) => Math.hypot(q.x - boss.x, q.y - boss.y) < 1));
      assert.strictEqual(game.bad.length, TUBE.ring.n);
      hit(boss, 1);
      assert(boss.hp < hp);
    }
    hit(boss, 1e9);
    assert(test.S.achievements.includes('tube'));
  },
  'Guard dog: three leaps along the line shown, then it is out of breath and takes more damage'() {
    const { p, boss } = fight('dog', 'mailroom');
    const { leap, tired } = DOG;
    game.foes = [boss];
    boss.act = 0;
    const lines = [];
    let last: Foe['leap'] = null,
      start: { x: number; y: number; a: number | null } | undefined;
    for (let i = 0; i < 30 * 8 && !((boss.tired || 0) > 0); i++) {
      p.inv = 1;
      step();
      const q = boss.leap;
      if (last && q !== last) {
        const x = boss.x - start!.x,
          y = boss.y - start!.y,
          across = y * Math.cos(start!.a!) - x * Math.sin(start!.a!);
        lines.push([Math.hypot(x, y), across]);
      }
      if (q && q !== last) start = { x: boss.x, y: boss.y, a: null };
      if (q) start!.a = q.a;
      last = q;
    }
    assert.strictEqual(lines.length, leap.count);
    for (const [way, across] of lines) {
      assert(Math.abs(way! - leap.length) < 12, `${way}`);
      assert(Math.abs(across!) < 1, `${across}`);
    }
    /* many hits, so critical ones do not matter */
    const loss = () => {
      const { hp } = boss;
      boss.hp = 1e9;
      for (let i = 0; i < 4000; i++) hit(boss, 1);
      const lost = 1e9 - boss.hp;
      boss.hp = hp;
      return lost;
    };
    const { x } = boss,
      more = loss();
    run(tired.last - 0.1);
    assert.strictEqual(boss.x, x, 'it stands still');
    run(0.3);
    assert(!((boss.tired || 0) > 0));
    assert(Math.abs(more / loss() - tired.dm) < 0.08);
  },
  'Guard dog: its bark pushes everyone in the cone away, but nobody who is rolling'() {
    const { bark } = DOG;
    const scare = (x: number, y: number, roll?: boolean) => {
      const { p, boss } = fight('dog', 'mailroom');
      Object.assign(boss, { x: 0, y: 0, n: 1, act: 0, v: 0 });
      /* it aims at the player, the others stand around it */
      Object.assign(p, { x: 200, y: 0, rollWait: 0, dx: 0, dy: 1 });
      const foe = spawn('binder', x, y);
      foe.v = 0;
      step();
      const from = [p.x, foe.x];
      run(bark.warn - 0.1);
      assert.deepStrictEqual([p.x, foe.x], from, 'it only announces');
      if (roll) {
        run(0.1);
        test.roll();
        step();
        const before = p.x;
        step();
        return [p.x - before, 0];
      }
      run(bark.last + 0.2);
      return [p.x - from[0]!, foe.x - from[1]!];
    };
    const [player, foe] = scare(150, 40);
    assert(player! > 60, `${player}`);
    assert(foe! > 20, `${foe}`);
    assert(Math.abs(scare(-150, 40)[1]!) < 1, 'nobody behind it');
    assert(Math.abs(scare(-150, 40, true)[0]!) < 1);
  },
  'Guard dog: once defeated, it trots off and counts like the meeting'() {
    const { p, boss } = fight('dog', 'mailroom');
    hit(boss, 1e9);
    assert(test.S.achievements.includes('dog'));
    const [stray] = game.strays,
      { hits } = p;
    assert(stray);
    Object.assign(p, { x: stray.x + 40, y: stray.y, inv: 0 });
    game.gems = [];
    run(1);
    assert.strictEqual(p.hits, hits);
    assert(stray.x > boss.x + 100, 'away from the player');
    run(STRAY.last);
    assert.deepStrictEqual(game.strays, []);
  },
  'Sorting machine: it attacks in turns, and defeating it ends the day'() {
    const { boss } = fight('sorter', 'mailroom');
    const seen = new Set();
    for (let i = 0; i < 30 * 16; i++) {
      boss.x = 300;
      game.p.inv = 1;
      step();
      for (const k of ['lanes', 'fragile'] as const) if (game[k].length) seen.add(k);
      if (game.scan) seen.add('scan');
    }
    assert.deepStrictEqual([...seen], ['lanes', 'fragile', 'scan']);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.lanes, game.fragile, game.scan, game.won], [[], [], null, true]);
    run(1.5);
    assert.strictEqual(test.s.state, 'end');
    assert(test.S.achievements.includes('mailroom'));
  },
  'Sorting machine: its belts pull after the announcement, the space in between is safe'() {
    for (const [angle, pulled] of [
      [0, true],
      [Math.PI / 4, false],
    ] as const) {
      const { p, boss } = fight('sorter', 'mailroom');
      game.foes = [boss];
      Object.assign(boss, { x: 0, y: 0, act: 1e9 });
      Object.assign(p, { x: 250 * Math.cos(angle), y: 250 * Math.sin(angle), hits: 0 });
      const { lane } = SORTER;
      game.lanes = [{ by: boss, x: 0, y: 0, a: 0, t: lane.warn + lane.last, next: 0 }];
      const { x } = p;
      run(lane.warn - 0.1);
      assert.strictEqual(p.x, x, 'it only announces');
      run(1.5);
      assert.strictEqual(p.x < x - 40, pulled);
      assert.strictEqual(p.hits > 0, pulled, 'parcels roll outwards on the belts');
    }
  },
  'Sorting machine: fragile parcels hit when landing and burst into four shards'() {
    const { fragile } = SORTER;
    for (const [away, hits] of [
      [0, 1],
      [130, 0],
    ] as const) {
      const { p, boss } = fight('sorter', 'mailroom');
      Object.assign(boss, { x: 600, y: 0, act: 1e9, v: 0 });
      Object.assign(p, { x: 0, y: 0, hits: 0 });
      game.fragile = [{ x: away, y: 0, t: fragile.warn, a: Math.PI / 4 }];
      run(fragile.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      p.y = 300;
      run(fragile.rest);
      assert.strictEqual(game.bad.filter((b) => b.k === 'shard').length, 4);
      assert.deepStrictEqual(game.fragile, []);
    }
  },
  'Sorting machine: the beam hits once, only within its area, and you can roll through it'() {
    const { scan } = SORTER;
    const sweep = (x: number, y: number, roll?: boolean) => {
      const { p, boss } = fight('sorter', 'mailroom');
      Object.assign(boss, { x: 0, y: 0, act: 1e9, v: 0 });
      Object.assign(p, { x, y, hits: 0, rollWait: 0, dx: 0, dy: -1 });
      game.scan = { by: boss, x: 0, y: 0, from: -Math.PI / 4, dir: 1, t: -scan.warn };
      run(scan.warn - 0.05);
      assert.strictEqual(p.hits, 0);
      run(scan.last / 2 - 0.2);
      if (roll) test.roll();
      run(scan.last);
      assert.strictEqual(game.scan, null);
      return p.hits;
    };
    assert.strictEqual(sweep(200, 0), 1);
    assert.strictEqual(sweep(0, 200), 0);
    assert.strictEqual(sweep(scan.length + 60, 0), 0);
    assert.strictEqual(sweep(200, 0, true), 0);
  },
  'Archive: reading rooms have no shelves, and the starting place is clear'() {
    startIdle();
    game.place = 'archive';
    let shelves = 0;
    for (let i = -9; i < 9; i++)
      for (let j = -9; j < 9; j++) {
        const n = props(i, j).filter((q) => q.k === 'shelf').length;
        if (readingRoom(j)) assert.strictEqual(n, 0);
        shelves += n;
      }
    assert(shelves > 400);
    assert.strictEqual(props(0, 0).length, 0);
  },
  'Archive: from every aisle there is a way into the next one, wide enough for everyone who has to walk'() {
    startIdle();
    game.place = 'archive';
    const widest = Math.max(
        game.p.r,
        ...Object.values(FOE)
          .filter((f) => !f.boss && !f.fly)
          .map((f) => f.r),
      ),
      clear = (x: number, y: number) => !solid({ x, y, r: widest });
    for (let row = 0; row < 9; row++) {
      if (readingRoom(Math.floor(row / SHELF.rows))) continue;
      const base = Math.floor(row / SHELF.rows) * CS + ((row % SHELF.rows) - 1) * (CS / 3);
      /* the aisle below this row of shelves is free along its whole length */
      for (let x = 0; x < CS * 4; x += 10) assert(clear(x, base + CS / 6), `aisle ${row}, ${x}`);
      /* and nowhere is it far to the next way through the row */
      let blocked = 0;
      for (let x = 0; x < CS * 4; x += 10) {
        const open = [-30, -15, 0, 15, 30].every((v) => clear(x, base + v));
        blocked = open ? 0 : blocked + 10;
        assert(blocked <= SHELF.w * 2 + widest * 2 + 10, `row ${row}, ${x}`);
      }
    }
  },
  'Archive: enemies find their way through the aisles'() {
    const p = startIdle();
    game.place = 'archive';
    Object.assign(p, { x: 230, y: CS * 1.5, inv: 1e9 });
    const foes = Array.from({ length: 12 }, (_, i) => spawn('binder', i * 60 - 100, CS * 2.2));
    for (const e of foes) Object.assign(e, { v: 90, hp: 1e9 });
    run(20);
    const late = foes.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) > 170);
    assert(late.length <= 1, `${late.length} are stuck`);
  },
  'Archive: lamps notice the player, important enemies and bosses, and go out again'() {
    const lampsFor = (k: FoeId | null) => {
      const p = startIdle();
      game.place = 'archive';
      Object.assign(p, { x: 0, y: LAMPS.y / 2, inv: 1e9 });
      if (k) Object.assign(spawn(k, LAMPS.x, LAMPS.y), { v: 0, act: 1e9 });
      run(0.2);
      return game.lamps.length;
    };
    for (const k of ['thief', 'copier', 'consultant', 'chatterbox', 'sneezer', 'printer'] as const)
      assert.strictEqual(lampsFor(k), 1, k);
    for (const k of [null, 'note', 'mail', 'binder', 'phone', 'cal', 'xls'] as const)
      assert.strictEqual(lampsFor(k), 0, String(k));
    const p = startIdle();
    game.place = 'archive';
    run(0.1);
    assert.strictEqual(game.lamps.length, 1);
    p.y = LAMPS.y / 2;
    run(LAMPS.last - 0.3);
    assert.strictEqual(game.lamps.length, 1);
    run(0.5);
    assert.strictEqual(game.lamps.length, 0);
    p.y = 0;
    run(0.1);
    test.event('dark');
    run(0.1);
    assert.strictEqual(game.lamps.length, 0, 'power cut');
  },
  'Rolling shelf: every wall has a gap the player fits through, and it lies in the same aisle'() {
    const { wall } = ROLLSHELF,
      slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
    /* in the reading room, at the top, in the middle and at the bottom of an aisle */
    for (const y of [0, CS * 0.5 + 45, CS * 0.5 + 76, CS * 0.5 + 105])
      for (const up of [-1, 1])
        for (const side of [-1, 1]) {
          const { p } = fight('rollshelf', 'archive');
          game.foes = [];
          Object.assign(p, { x: 100, y });
          solid(p);
          startWall(side, up);
          startWall(-side, -up);
          const [q, next] = game.walls;
          assert(wall.gap > p.r * 2 + 20);
          for (const { gap } of [q!, next!]) {
            const reach = gap + Math.sign(p.y - gap) * (wall.gap / 2 - p.r);
            assert(!solid({ x: p.x, y: reach, r: p.r - 1 }), 'no shelf in the way');
            assert(Math.abs(gap - p.y) < slowest * (wall.warn + 1), 'close enough');
          }
          /* and from one gap to the next before the second wall is there */
          assert(
            Math.abs(q!.gap - next!.gap) - (wall.gap - p.r * 2) < slowest * (wall.every - 0.2),
          );
          for (const [spot, hits] of [
            [q!.gap, 0],
            [q!.gap + up * -wall.gap, 1],
          ] as const) {
            Object.assign(p, { y: spot, hits: 0, inv: 0 });
            startWall(side, up);
            const last = { ...game.walls.at(-1)!, y: q!.y, gap: q!.gap, hits: new Set<Foe>() };
            game.walls = [last];
            const from = p.x;
            for (let i = 0; i < 30 * 5; i++) {
              Object.assign(p, { x: from, y: spot });
              step();
              if ((last.t || 0) > 0) assert.strictEqual(p.hits, 0, 'only announced');
            }
            assert.strictEqual(Math.min(p.hits, 1), hits, `${y}, ${up}, ${side}`);
            assert.deepStrictEqual(game.walls, []);
          }
        }
  },
  'Rolling shelf: two walls from both sides, then files in a fan, and nothing is left once it is defeated'() {
    const { p, boss } = fight('rollshelf', 'archive'),
      { wall, fan } = ROLLSHELF;
    p.inv = 1e9;
    boss.act = 0;
    run(0.1);
    assert.strictEqual(game.walls.length, 1);
    run(wall.every);
    const [q, next] = game.walls;
    assert.strictEqual(q!.side, -next!.side);
    assert.strictEqual(Math.sign(q!.gap - q!.y), -Math.sign(next!.gap - next!.y));
    assert.deepStrictEqual(game.bad, []);
    boss.act = 0;
    step();
    assert.strictEqual(game.bad.length, fan.n);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.walls, game.bad], [[], []]);
    assert(test.S.achievements.includes('rollshelf'));
  },
  'Archive bosses: walls, bars and deadline of two bosses at once never overlap, but all of them still come'() {
    for (const [first, second] of [
      ['rollshelf', 'rollshelf'],
      ['rollshelf', 'privacy'],
      ['privacy', 'rollshelf'],
    ] as const) {
      const { p, boss } = fight(first, 'archive'),
        other = spawn(second, 500, 100),
        seen = { walls: 0, bars: 0, deadline: 0 };
      for (let i = 0; i < 30 * 90; i++) {
        Object.assign(p, { inv: 1e9, hp: p.mh });
        for (const e of [boss, other]) e.hp = e.mh;
        step();
        /* a shelf sends its two walls from both sides, more than two are from two shelves */
        assert(game.walls.length <= 2, 'one pair of walls');
        assert(!game.walls.length || (!game.bars.length && !game.deadline), 'walls alone');
        for (const k of Object.keys(seen))
          if (k === 'deadline' ? game.deadline : game[k].length) seen[k]++;
      }
      assert(seen.walls > 0, first + second);
      if (first !== second) assert(seen.bars > 0 && seen.deadline > 0, first + second);
    }
  },
  'Giant moth: it eats the light first, swoops along the lines shown, and then the light comes back'() {
    const { swoop, fade } = MOTH,
      { p, boss } = fight('moth', 'archive');
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * 0.64 * swoop.warn > boss.r * 0.75, 'time to get off the line');
    Object.assign(boss, { x: 0, y: 0, act: 0 });
    Object.assign(p, { x: 150, y: 0, inv: 1e6 });
    run(0.2);
    assert(game.lamps.length === 0 && (boss.dusk || 0) > 0 && !(boss as Foe).leap);
    run(fade);
    assert.strictEqual(boss.dusk, 1);
    let swoops = 0;
    while ((boss.swoops || 0) > 0) {
      const { x, y } = boss,
        leap = boss.leap as Foe['leap'];
      step();
      if (!leap || leap === boss.leap) continue;
      swoops++;
      assert(leap.left <= 0 && Math.hypot(boss.x - x, boss.y - y) > 0);
    }
    assert.strictEqual(swoops, swoop.count);
    run(fade + 0.1);
    assert.strictEqual(boss.dusk, 0);
    assert(game.lamps.length > 0);
  },
  'Giant moth: scales come in fans, defeating it brings the light back at once and has its own achievement'() {
    const { dust } = MOTH,
      { p, boss } = fight('moth', 'archive');
    Object.assign(boss, { x: 260, y: 0, act: 0, n: 1 });
    Object.assign(p, { x: 0, y: 0, inv: 1e6 });
    run(0.1);
    assert.strictEqual(game.bad.length, dust.n);
    run(dust.every);
    assert.strictEqual(game.bad.length, dust.n * dust.flaps);
    boss.act = 0;
    run(0.2);
    assert.strictEqual(game.lamps.length, 0);
    test.S.achievements = [];
    hit(boss, 1e9);
    run(0.1);
    assert(game.lamps.length > 0);
    assert(test.S.achievements.includes('moth'));
  },
  'Data protection officer: black bars announce themselves, stay for a while and can be left in time'() {
    const { bar } = PRIVACY,
      { p, boss } = fight('privacy', 'archive'),
      slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
    assert(bar.half + p.r < slowest * bar.warn);
    Object.assign(boss, { act: 0, x: 400 });
    run(0.1);
    assert.strictEqual(game.bars.length, 1);
    /* not every bar lies where the player is */
    Object.assign(p, { x: game.bars[0]!.x, y: game.bars[0]!.y });
    game.foes = [];
    run(bar.warn - 0.2);
    assert.strictEqual(p.hits, 0);
    run(0.2);
    assert.strictEqual(p.hits, 1);
    Object.assign(p, { y: p.y + bar.half + p.r, inv: 0 });
    run(bar.last - 0.3);
    assert.strictEqual(p.hits, 1, 'right next to it nothing happens');
    p.y = game.bars[0]!.y;
    step();
    assert.strictEqual(p.hits, 2);
    run(0.4);
    assert.deepStrictEqual(game.bars, []);
  },
  'Data protection officer: even the slowest character gets into the circle in time while slowed down'() {
    const { deadline } = PRIVACY,
      slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64,
      { p, boss } = fight('privacy', 'archive');
    game.foes = [];
    for (let i = 0; i < 1500; i++) {
      Object.assign(p, { x: (i * 37) % (CS * 4), y: (i * 53) % (CS * 6), inv: 0, hits: 0 });
      solid(p);
      solid(p);
      Object.assign(boss, { x: p.x + (i % 2 ? 150 : -150), y: p.y });
      startDeadline(boss);
      const q = game.deadline;
      /* reaction time of half a second, then straight there */
      for (let t = 0.5; t < deadline.warn; t += 1 / 30) {
        const a = Math.atan2(q!.y - p.y, q!.x - p.x);
        if (Math.hypot(q!.x - p.x, q!.y - p.y) < 5) break;
        p.x += (Math.cos(a) * slowest) / 30;
        p.y += (Math.sin(a) * slowest) / 30;
        solid(p);
      }
      const left = Math.hypot(q!.x - p.x, q!.y - p.y);
      assert(left < deadline.r, `${left} at ${p.x}, ${p.y}`);
    }
  },
  'Data protection officer: when time is up, only those in the circle are safe'() {
    const { deadline } = PRIVACY;
    for (const [far, hits] of [
      [deadline.r - 10, 0],
      [deadline.r + 10, 1],
    ]) {
      const { p, boss } = fight('privacy', 'archive');
      Object.assign(boss, { act: 0, n: 1, x: 420, v: 0 });
      step();
      const q = game.deadline;
      assert.deepStrictEqual(game.bars, []);
      Object.assign(p, { x: q!.x, y: q!.y + far! });
      const foes = [q!.x - 20, q!.x - 250].map((x) => spawn('binder', x, q!.y));
      for (const e of foes) Object.assign(e, { v: 0, hp: 1e3 });
      run(deadline.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      assert.strictEqual(game.deadline, null);
      assert.strictEqual(foes[0]!.hp, 1e3);
      assert(foes[1]!.hp < 1e3);
      boss.act = 0;
      run(0.1);
      assert(game.bars.length);
      hit(boss, 1e9);
      assert.deepStrictEqual([game.bars, game.deadline], [[], null]);
      assert(test.S.achievements.includes('privacy'));
    }
  },
  'Archivist: attacks take turns, and defeating the archivist ends the day'() {
    const { p, boss } = fight('archivist', 'archive');
    const seen = new Set();
    for (let i = 0; i < 30 * 16; i++) {
      p.inv = 1;
      step();
      if (game.bad.some((b) => b.due)) seen.add('cards');
      for (const k of ['topples', 'lanterns'] as const) if (game[k].length) seen.add(k);
    }
    assert.deepStrictEqual([...seen], ['cards', 'topples', 'lanterns']);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.topples, game.lanterns, game.bad, game.won], [[], [], [], true]);
    run(1.5);
    assert.strictEqual(test.s.state, 'end');
    assert(test.S.achievements.includes('archive'));
  },
  'Archivist: the cards fly out, come back and then are gone'() {
    const { cards } = ARCHIVIST,
      { p, boss } = fight('archivist', 'archive');
    Object.assign(p, { x: 550, y: 400, inv: 1e9 });
    Object.assign(boss, { x: 0, y: 0, v: 0, n: 0, act: 0 });
    const farthest = () => Math.max(...game.bad.map((b) => Math.hypot(b.x, b.y)));
    run(cards.every + 0.1);
    assert.strictEqual(game.bad.length, cards.n * cards.rings);
    boss.act = 1e9;
    run(cards.out - 0.1);
    const out = farthest();
    assert(Math.abs(out - cards.v * cards.out) < 25, `${out}`);
    run(cards.hold + 0.8);
    assert(farthest() < out - 50);
    run(2);
    assert.strictEqual(game.bad.length, 0);
  },
  'Archivist: falling shelves hit only their strip, and even the slowest character gets out in time'() {
    const { topple } = ARCHIVIST,
      slowest = Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)),
      way = BASE.speed * slowest * 0.64 * topple.warn;
    for (const a of [Math.PI / 2 - topple.tilt, Math.PI / 2, Math.PI / 2 + topple.tilt]) {
      const { p } = fight('archivist', 'archive');
      game.foes = [];
      const from = { x: p.x, y: p.y },
        out = { x: p.x + way, y: p.y };
      for (const [spot, hits] of [
        [from, 1],
        [out, 0],
      ]) {
        Object.assign(p, spot, { hits: 0, inv: 0 });
        game.topples = [{ ...from, a, t: topple.warn }];
        run(topple.warn - 0.1);
        assert.strictEqual(p.hits, 0);
        run(0.2);
        assert.strictEqual(p.hits, hits, `${a}`);
      }
      Object.assign(p, from);
      assert(underShelf(game.topples[0]!, p));
      run(0.1);
      assert(p.slow > 0, 'the files slow you down');
      run(topple.rest);
      assert.deepStrictEqual(game.topples, []);
    }
  },
  'Archivist: only the real lantern can be hit, the false ones burst into cards'() {
    const { hide } = ARCHIVIST,
      { p, boss } = fight('archivist', 'archive');
    Object.assign(p, { x: 0, y: 0, inv: 1e9 });
    Object.assign(boss, { x: 600, y: 0, n: 2, act: 0 });
    run(0.1);
    assert.strictEqual(game.lanterns.length, hide.lanterns - 1);
    /* all equally far away, so the distance gives nothing away */
    const away = [boss, ...game.lanterns].map((o) => Math.hypot(o.x, o.y));
    assert(Math.max(...away) - Math.min(...away) < 2, `${away}`);
    assert.deepStrictEqual(game.lamps, []);
    assert.deepStrictEqual(game.foes, [boss]);
    const { hp } = boss;
    hit(boss, 10);
    assert(boss.hp < hp);
    run(hide.last - 0.2);
    assert.strictEqual(game.bad.length, 0);
    run(0.3);
    assert.strictEqual(game.bad.length, (hide.lanterns - 1) * hide.burst);
    assert.deepStrictEqual(game.lanterns, []);
  },
  'Executive floor: furniture never stands on the marble, revolving doors always do'() {
    startIdle();
    game.place = 'executive';
    let doors = 0;
    for (let i = -12; i < 12; i++)
      for (let j = -12; j < 12; j++) {
        const all = props(i, j);
        for (const { x, y, w, h, k } of all)
          for (const [u, v] of [
            [x - w, y],
            [x + w, y],
            [x - w, y - h],
            [x + w, y - h],
            [x, y - h / 2],
          ] as const)
            assert(!onMarble({ x: u, y: v }), `${k} in chunk ${i}, ${j}`);
        for (const q of all.doors!) assert(onMarble(q));
        doors += all.doors!.length;
      }
    assert(doors > 50);
    assert(!onMarble(game.p));
    assert(DOOR.r < MARBLE.half);
  },
  'Executive floor: player and enemies are faster on marble'() {
    const way = (y: number) => {
      const p = startIdle(),
        right = (): Direction => [1, 0];
      right.manual = true;
      test.bot(right);
      game.place = 'executive';
      Object.assign(p, { x: 620, y });
      const e = spawn('binder', 1050, y);
      Object.assign(e, { v: 50 });
      run(0.5);
      return [p.x - 620, 1050 - e.x];
    };
    /* once on a lane, once between two lanes, without doors or furniture in between */
    const [fast, slow] = [way(CS - 60), way(CS - 205)];
    for (const i of [0, 1]) assert(Math.abs(fast[i]! / slow[i]! - 1.2) < 0.02, `${fast} ${slow}`);
  },
  'Executive floor: the revolving door lets you out on the other side, hurts enemies, but not the player'() {
    const p = startIdle();
    game.place = 'executive';
    let door;
    for (let i = 0; !door; i++) [door] = props(i, 1).doors!;
    Object.assign(p, { x: door.x - DOOR.r + 2, y: door.y });
    run(DOOR.turn + 0.1);
    assert(p.x > door.x + DOOR.r && Math.abs(p.y - door.y) < 20, `${p.x - door.x}`);
    assert.strictEqual(p.hits, 0);
    /* inside, nothing can hurt the player */
    Object.assign(p, { x: door.x - 30, y: door.y, doorUntil: 0 });
    step();
    hurt(10);
    assert.strictEqual(p.hits, 0);
    run(DOOR.turn + 0.1);
    const x = p.x;
    run(0.5);
    assert.strictEqual(p.x, x);
    /* Enemies are thrown out, flying ones and bosses are left alone */
    p.x = door.x + 500;
    p.y = door.y + 150;
    const [binder, mail, boss] = (['binder', 'mail', 'printer'] as const).map((k) =>
      spawn(k, door.x - DOOR.r + 2, door.y),
    );
    const { hp } = binder!;
    run(0.1);
    assert(binder!.door && !mail!.door && !boss!.door);
    run(DOOR.turn);
    assert(binder!.hp <= hp - DOOR.foeDm);
    /* the dodge roll gets you out */
    Object.assign(p, { x: door.x - 30, y: door.y, doorUntil: 0, door: null });
    game.foes = [];
    step();
    assert(p.door);
    test.roll();
    step();
    assert(!p.door && p.roll);
  },
  'Paper shredder: It pulls in the player, enemies and XP, and gives back all of the XP'() {
    for (const defeated of [false, true]) {
      const { p, boss } = fight('shredder', 'executive');
      p.need = 1e9;
      /* on the vertical lane, away from doors and furniture */
      Object.assign(boss, { x: 0, y: 230, n: 1, act: 0 });
      Object.assign(p, { x: 0, y: -20 });
      const foe = spawn('binder', 200, 230);
      foe.v = 0;
      game.gems = Array.from({ length: 12 }, (_, i) => ({
        x: 90 + i * 8,
        y: 330,
        v: i + 1,
        k: 'clip1',
        go: 0,
        t: 0,
      }));
      const total = () => p.xp + game.gems.reduce((sum, q) => sum + (q.v || 0), 0);
      const { y } = p;
      run(SHRED.warn - 0.1);
      assert.strictEqual(p.y, y, 'it only announces');
      const before = total() + foe.f.xp;
      run(SHRED.last - 0.3);
      assert(p.y > y + 20, 'the player is pulled in');
      assert(foe.dead, 'the enemy falls apart');
      assert(boss.belly!.length >= 12);
      if (defeated) {
        hit(boss, 1e9);
        assert.strictEqual(total(), before + boss.f.xp);
        assert(test.S.achievements.includes('shredder'));
      } else {
        run(0.5);
        assert.strictEqual(total(), before);
      }
    }
  },
  'Paper shredder: Anyone can walk away from the suction'() {
    const { p, boss } = fight('shredder', 'executive');
    const down = (): Direction => [0, 1];
    down.manual = true;
    Object.assign(boss, { x: 0, y: -100, suck: SHRED.last });
    Object.assign(p, { x: 0, y: -20 });
    test.bot(down);
    run(1.5);
    assert(p.y > 60);
    assert.strictEqual(p.hits, 0);
  },
  'Golf cart: It runs over enemies, stops for the stroke, and balls bounce off the edge once'() {
    const { p, boss } = fight('golfcart', 'executive');
    p.x = 5000;
    Object.assign(boss, { x: 5400, y: p.y, heading: Math.PI, act: 9 });
    const foe = spawn('binder', 5340, p.y);
    Object.assign(foe, { v: 0, hp: 500 });
    step();
    assert(foe.hp <= 500 - GOLF.foeDm);
    /* only steers slowly */
    Object.assign(boss, { x: 5300, heading: 0 });
    step();
    assert(boss.heading !== 0 && Math.abs(boss.heading!) <= GOLF.turn / 30 + 1e-9);
    game.foes = [boss];
    Object.assign(boss, { x: 5300, y: p.y, act: 0 });
    step();
    const { x } = boss;
    run(GOLF.warn - 0.1);
    assert.strictEqual(boss.x, x);
    assert.strictEqual(game.bad.length, 0);
    run(0.2);
    assert.strictEqual(game.bad.length, GOLF.balls);
    const [A] = field();
    game.foes = [];
    game.bad = [
      {
        k: 'ball',
        x: p.x + A - 20,
        y: p.y + 100,
        vx: 250,
        vy: 0,
        t: 9,
        bounce: 1,
        dm: 1,
      } as Game['bad'][number],
    ];
    const [ball] = game.bad;
    run(0.3);
    assert(ball!.vx < 0);
    run(9);
    assert(ball!.x < p.x - A, 'it does not bounce a second time');
    hit(boss, 1e9);
    assert(test.S.achievements.includes('golfcart'));
  },
  'Board: one member always has the floor, the others only take part of the damage'() {
    const { boss } = fight('ceo', 'executive');
    step();
    const { board } = boss;
    assert.deepStrictEqual(board!.members.map((e) => e.k).sort(), [...BOARD.members].sort());
    const speakers: FoeId[] = [];
    for (let i = 0; i < 30 * 22; i++) {
      step();
      assert.strictEqual(board!.members.filter((e) => !e.guarded).length, 1);
      if (speakers.at(-1) !== board!.speaker!.k) speakers.push(board!.speaker!.k);
    }
    assert.deepStrictEqual(new Set(speakers).size, 3);
    /* many hits, so critical ones do not matter */
    const loss = (e: Foe) => {
      const { hp } = e;
      e.hp = 1e9;
      for (let i = 0; i < 4000; i++) hit(e, 1);
      const lost = 1e9 - e.hp;
      e.hp = hp;
      return lost;
    };
    const ratio = loss(board!.members.find((e) => e.guarded)!) / loss(board!.speaker!);
    assert(Math.abs(ratio - BOARD.guard) < 0.03, `${ratio}`);
  },
  'Board: the day is only won once all three are defeated'() {
    for (const order of [
      ['ceo', 'cfo', 'chro'],
      ['chro', 'ceo', 'cfo'],
    ])
      for (const together of [false, true]) {
        const { boss } = fight('ceo', 'executive');
        test.S.achievements = [];
        /* another boss does not change that */
        const other = spawn('printer', 400, 300);
        step();
        const { members } = boss.board!;
        for (const [i, k] of order.entries()) {
          assert.strictEqual(game.won, false);
          hit(
            members.find((e) => e.k === k)!,
            1e9,
          );
          if (!together) step();
          if (i === 2) continue;
          assert(members.includes(game.boss!) && !game.boss!.dead);
          assert(!game.gems.some((q) => q.k === 'parcel'));
        }
        assert.strictEqual(game.won, true);
        assert.strictEqual(game.boss, other);
        assert(!other.dead);
        assert.strictEqual(game.gems.filter((q) => q.k === 'parcel').length, 1);
        run(1.5);
        assert.strictEqual(test.s.state, 'end');
        assert(test.S.achievements.includes('executive'));
      }
  },
  'Board: the last one left has no protection any more and keeps the floor'() {
    const { boss } = fight('ceo', 'executive');
    step();
    const [, cfo, last] = boss.board!.members;
    hit(boss, 1e9);
    hit(cfo!, 1e9);
    for (let i = 0; i < 300; i++) {
      step();
      assert(!last!.guarded && boss.board!.speaker === last);
    }
  },
  'Board: price line and red pencil hit once after the announcement and only on the line'() {
    for (const [y, hits] of [
      [0, 1],
      [BOARD.width + 30, 0],
    ] as const) {
      const { p } = fight('ceo', 'executive');
      game.foes = [];
      const points: Direction[] = [
        [-300, 0],
        [300, 0],
      ];
      game.strikes = [{ k: 'pen', points, t: BOARD.warn.strike }];
      p.y = y!;
      run(BOARD.warn.strike - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.6);
      assert.strictEqual(p.hits, hits);
      assert.strictEqual(game.strikes.length, 0);
    }
  },
  'Board: every member attacks in their own way, during restructuring everyone swaps places'() {
    const { p, boss } = fight('ceo', 'executive');
    step();
    const { board } = boss,
      seen = new Set();
    let swapped = false;
    for (let i = 0; i < 30 * 30; i++) {
      /* never run out of health */
      p.hp = p.mh;
      const before = board!.swap;
      step();
      for (const q of game.strikes) seen.add(q.k);
      for (const q of game.bad) seen.add(q.k);
      if (before && !board!.swap) {
        swapped = true;
        for (const { e, x, y } of before.spots) assert(Math.hypot(e.x - x, e.y - y) < 30);
        assert.strictEqual(new Set(before.spots.map((q) => q.x + ',' + q.y)).size, 3);
      }
    }
    assert(swapped);
    assert.deepStrictEqual([...seen].sort(), ['coin', 'course', 'notice', 'pen']);
  },
  'Desks: all three are the same size, so that the obstacle matches the picture'() {
    for (const k of ['desk2', 'desk3'])
      assert.deepStrictEqual(ART[k]!.slice(0, 2), ART.desk!.slice(0, 2), k);
  },
  'Drawings: no name is used twice, otherwise the second silently replaces the first'() {
    for (const file of ['art', 'badges', 'outfits', 'mementos']) {
      const url = new URL(`../src/graphics/${file}.ts`, import.meta.url),
        names = [...readFileSync(url, 'utf8').matchAll(/^ {2}(\w+)(?:: |\(.*\) \{$)/gm)].map(
          (m) => m[1],
        );
      assert(names.length > 5, file);
      assert.deepStrictEqual(
        names.filter((k, i) => names.indexOf(k) !== i),
        [],
        file,
      );
    }
  },
  'Portraits: Every character has one in every outfit, bosses without one show their figure'() {
    const c = document.createElement('canvas').getContext('2d');
    assert.deepStrictEqual(Object.keys(PORTRAITS).sort(), Object.keys(CAREER.CHARACTERS).sort());
    for (const k of Object.keys(PORTRAITS))
      for (const outfit of ['', ...Object.keys(LOOKS.outfit)] as const)
        for (const mood of [0, 1, 2] as const) paintPortrait(c!, k, outfit, 400, mood);
    for (const k of Object.keys(FOE)) if (FOE[k].boss) paintBoss(c!, k, 400);
    assert(hasPortrait('manager') && !hasPortrait('guest'));
  },
  'Title picture: it shows the boss, enemies and furniture of the selected floor'() {
    const stand = (place: PlaceId) => titleCast(place).map((o) => o.k);
    for (const place of Object.keys(DAYS.PLACES)) {
      for (const { k, q } of titleCast(place)) assert(ART[k] && q > 0, place + ' ' + k);
      assert(stand(place).includes(bossAt(8, place)!), place);
    }
    assert(stand('office').includes('note'));
    assert(stand('server').includes('error') && !stand('server').includes('note'));
    assert(stand('server').includes('drive') && !stand('server').includes('binder'));
    assert(stand('server').includes('rack') && !stand('server').includes('desk'));
  },
  'Car park: it comes after the executive floor, an earlier win there opens it'() {
    const { executive, carpark } = DAYS.PLACES;
    assert.strictEqual(carpark.requires, executive.achievement);
    assert.strictEqual(Object.keys(DAYS.PLACES).at(-1), 'carpark');
  },
  'Car park: nothing stands on the lanes, and the starting place is clear'() {
    startIdle();
    game.place = 'carpark';
    let parked = 0;
    for (let i = -9; i < 9; i++)
      for (let j = -9; j < 9; j++)
        for (const q of props(i, j)) {
          parked++;
          for (const y of [q.y, q.y - q.h]) assert(!onLane(y), `${q.k} ${i}, ${j}`);
          /* and there is room for everyone who has to walk between furniture and lane */
          assert(!onLane(q.y - q.h, 30) && !onLane(q.y, 30), `${q.k} ${i}, ${j}`);
        }
    assert(parked > 200);
    assert.strictEqual(props(0, 0).length, 0);
    const widest = Math.max(
      ...Object.values(FOE)
        .filter((f) => !f.boss && !f.fly)
        .map((f) => f.r),
    );
    assert(BAY.x - 88 > widest * 2, 'between two parked cars');
  },
  'Car park: cars wait at closed barriers, and a yellow light comes before they drive'() {
    startIdle();
    game.place = 'carpark';
    for (const cy of [-1, 1, 3]) {
      const dir = laneRow(cy);
      let before = null,
        drove = 0,
        yellow = 0;
      for (let i = 0; i < 40 * 30; i++) {
        game.T = 5 + i / 30;
        const { state } = barrierState(cy),
          cars = carsOn(cy, -3000, 3000);
        assert(cars.length > 1);
        for (const q of cars) {
          assert.strictEqual(q.dir, dir);
          if (state === 1) assert.strictEqual(q.v, 0);
          /* nobody drives through an arm that is down */
          for (let k = -3; k < 4; k++)
            if (state !== 2) assert(Math.abs(q.x - barrierX(k)) > TRAFFIC.w, `${cy} ${game.T}`);
          /* the same car never jumps */
          const last = before?.find((o) => o.id === q.id);
          if (last) assert(Math.abs(q.x - last.x) <= TRAFFIC.v / 30 + 0.01);
          if (q.v > 0) drove++;
        }
        if (state === 1) yellow++;
        before = cars;
      }
      assert(drove > 0);
      assert(Math.abs(yellow / 1200 - TRAFFIC.warn / TRAFFIC.every) < 0.06);
    }
  },
  'Car park: the headlights leave even the slowest character enough time to get off the lane'() {
    const p = startIdle(),
      slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
    assert(slowest * TRAFFIC.look > TRAFFIC.h + p.r);
    assert(slowest * COMPANY_CAR.convoy.warn > TRAFFIC.h + p.r, 'motorcade');
    assert(COMPANY_CAR.convoy.gap - TRAFFIC.h > TRAFFIC.h + p.r, 'room on the free lane');
    assert(LANE.half > TRAFFIC.h);
  },
  'Car park: cars hit the player and normal enemies, but not flying ones, bosses or a rolling player'() {
    /* puts everyone right in front of a car that is driving */
    const meet = (roll: boolean | null) => {
      const p = startIdle();
      game.place = 'carpark';
      const cy = 1;
      let car = null;
      for (game.T = 5; !car; game.T += 0.1)
        car = carsOn(cy, -2000, 2000).find((q) => q.v === TRAFFIC.v && Math.abs(q.x) < 400);
      const x = car.x + car.dir * 100;
      Object.assign(p, { x: roll === null ? x - 700 : x, y: car.y, hits: 0, inv: 0 });
      if (roll) Object.assign(p, { rollWait: 0, dx: -car.dir, dy: 0 });
      const foes = (['binder', 'mail', 'printer'] as const).map((k) =>
        Object.assign(spawn(k, x, car.y), { v: 0, act: 1e9, hp: 1e6 }),
      );
      for (const e of foes) if (roll !== null) Object.assign(e, { x: x + 9999 });
      if (roll) test.roll();
      for (let i = 0; i < 9; i++) step();
      return { p, hurt: foes.map((e) => e.hp < 1e6) };
    };
    const { p, hurt } = meet(null);
    assert.deepStrictEqual(hurt, [true, false, false]);
    assert.strictEqual(p.hits, 0);
    assert.strictEqual(meet(false).p.hits, 1);
    assert.strictEqual(meet(true).p.hits, 0);
  },
  'Car park: waiting cars stand in the way, but do no damage'() {
    const p = startIdle();
    game.place = 'carpark';
    let car = null;
    for (game.T = 5; !car; game.T += 0.1)
      if (barrierState(1).state === 1) [car] = carsOn(1, -1500, 1500);
    Object.assign(p, { x: car.x, y: car.y, hits: 0, inv: 0 });
    step();
    step();
    assert(game.blocks.length);
    assert(Math.abs(p.y - car.y) >= TRAFFIC.h + p.r - 1);
    assert.strictEqual(p.hits, 0);
    assert(carsAround(p).some((q) => q.id === car.id));
  },
  'Pay station: the arms leave exactly one side open, and that way is clear'() {
    const { gate } = PAYSTATION;
    for (let i = 0; i < 60; i++) {
      const { p, boss } = fight('paystation', 'carpark');
      Object.assign(p, { x: (i * 97) % (CS * 4), y: (i * 61) % (CS * 4), inv: 1e9 });
      solid(p);
      solid(p);
      Object.assign(boss, { x: p.x + 260, y: p.y, v: 0, act: 0, n: 1 });
      step();
      assert.strictEqual(game.gate!.open, null);
      assert.strictEqual(gateArms(game.gate!).length, 4);
      run(gate.warn + 0.05);
      const q = game.gate;
      assert(q!.open! >= 0 && q!.t <= 0);
      assert.strictEqual(gateArms(q!).length, 3);
      /* no way out without rolling on the closed sides, but on the open one */
      SIDES.forEach(([u, v], side) => {
        const o = { x: q!.x, y: q!.y, r: p.r };
        for (let d = 0; d < gate.half + 40; d += 4) {
          o.x += u * 4;
          o.y += v * 4;
          game.blocks = gateArms(q!);
          solid(o);
        }
        const out = (o.x - q!.x) * u + (o.y - q!.y) * v > gate.half;
        assert.strictEqual(out, side === q!.open, `${side} of ${q!.open} at ${q!.x}, ${q!.y}`);
      });
    }
  },
  'Pay station: a dodge roll gets through the arms, normal enemies stay outside'() {
    const { gate } = PAYSTATION,
      { p, boss } = fight('paystation', 'carpark');
    Object.assign(p, { x: 0, y: 0, inv: 1e9 });
    Object.assign(boss, { x: 380, y: 0, v: 0, act: 0, n: 1 });
    run(gate.warn + 0.1);
    const q = game.gate,
      side = (q!.open! + 1) % 4,
      [u, v] = SIDES[side]!;
    const e = spawn('binder', q!.x + u * 220, q!.y + v * 220);
    e.hp = 1e6;
    run(1);
    assert(Math.max(Math.abs(e.x - q!.x), Math.abs(e.y - q!.y)) > gate.half, 'enemy');
    game.foes = game.foes.filter((o) => o !== e);
    Object.assign(p, { x: q!.x + u * 90, y: q!.y + v * 90, dx: u, dy: v, rollWait: 0 });
    test.roll();
    run(0.5);
    assert((p.x - q!.x) * u + (p.y - q!.y) * v > gate.half, 'player');
  },
  'Pay station: coins stay inside the gate and can be dodged by the slowest character while slowed down'() {
    const { gate, coin } = PAYSTATION,
      { p, boss } = fight('paystation', 'carpark'),
      slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
    assert(slowest * coin.warn > coin.r + p.r * 0.5);
    Object.assign(p, { x: 0, y: 0, inv: 1e9 });
    Object.assign(boss, { x: 380, y: 0, v: 0, act: 0, n: 1 });
    const seen = new Set<Game['coins'][number]>();
    let q: Game['gate'] | undefined;
    for (let i = 0; i < 30 * (gate.warn + gate.last - 0.1); i++) {
      step();
      q ??= game.gate;
      for (const o of game.coins) seen.add(o);
    }
    assert(seen.size >= 5);
    for (const o of seen)
      assert(Math.max(Math.abs(o.x - q!.x), Math.abs(o.y - q!.y)) <= gate.half - coin.r + 0.01);
    run(0.2);
    assert.strictEqual(game.gate, null);
    assert(!game.coins.some((o) => o.t > 0), 'the last coin lands before the arms open');
    /* a coin hurts exactly where it lands */
    game.foes = [];
    for (const [far, hits] of [
      [0, 1],
      [coin.r + p.r, 0],
    ]) {
      Object.assign(p, { inv: 0, hits: 0 });
      game.coins = [{ x: p.x + far!, y: p.y, t: 0.1 }];
      run(0.3);
      assert.strictEqual(p.hits, hits);
    }
  },
  'Pay station: nothing is left once it is defeated, and it has its own achievement'() {
    const { boss, p } = fight('paystation', 'carpark');
    test.S.achievements = [];
    p.inv = 1e9;
    Object.assign(boss, { act: 0, n: 1, v: 0 });
    run(2);
    assert(game.gate && game.coins.length);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.gate, game.coins], [null, []]);
    assert(test.S.achievements.includes('paystation'));
    assert(!test.S.achievements.includes('paperjam'));
  },
  'Parking attendant: attacks take turns, and nothing is left afterwards'() {
    const { p, boss } = fight('attendant', 'carpark'),
      seen = new Set();
    test.S.achievements = [];
    p.inv = 1e9;
    for (let i = 0; i < 30 * 16; i++) {
      step();
      for (const k of ['clamps', 'tows'] as const) if (game[k].length) seen.add(k);
      if (game.noStopping) seen.add('noStopping');
    }
    assert.deepStrictEqual([...seen], ['clamps', 'noStopping', 'tows']);
    game.clamps = [{ x: 0, y: 0, t: -1 } as Clamp];
    game.noStopping = { t: 1, still: 0 };
    hit(boss, 1e9);
    assert.deepStrictEqual([game.clamps, game.tows, game.noStopping], [[], [], null]);
    assert(test.S.achievements.includes('attendant'));
  },
  'Parking attendant: no stopping never hurts anyone who keeps steering, not even against a wall'() {
    const { stop } = ATTENDANT;
    for (const steers of [true, false]) {
      const { p } = fight('attendant', 'carpark');
      game.foes = [];
      const walk = (): Direction => (steers ? [1, 0] : [0, 0]);
      walk.manual = true;
      test.bot(walk);
      Object.assign(p, { x: 0, y: 0, hits: 0, inv: 0 });
      game.noStopping = { t: stop.warn, still: 0 };
      for (let i = 0; i < 30 * stop.warn - 1; i++) step();
      assert.strictEqual(p.hits, 0, 'announcement');
      for (let i = 0; i < 30 * stop.last + 3; i++) {
        /* something holds them back */
        if (steers) p.x = 0;
        step();
      }
      assert.strictEqual(game.noStopping, null);
      if (steers) assert.strictEqual(p.hits, 0);
      else assert(p.hits >= 3);
    }
    test.bot(null);
  },
  'Parking attendant: a wheel clamp slows down whoever steps on it, once'() {
    const { hold } = ATTENDANT.clamp,
      { p } = fight('attendant', 'carpark');
    game.foes = [];
    const place = (o: Foe | Player, t = -0.1) =>
      (game.clamps = [{ x: o.x, y: o.y + o.r * 0.6, t } as Clamp]);
    Object.assign(p, { x: 0, y: 0, hits: 0, inv: 0 });
    place(p, 0.5);
    step();
    assert(!(p.clamped > 0), 'still in the air');
    place(p);
    step();
    assert(p.clamped > 0 && p.slow > 0);
    assert.deepStrictEqual(game.clamps, []);
    run(hold + 0.2);
    assert(!(p.clamped > 0) && !(p.slow > 0));
    assert.strictEqual(p.hits, 0);
    const e = spawn('binder', 150, 0);
    place(e);
    step();
    assert(e.slow > 1);
    assert.deepStrictEqual(game.clamps, []);
  },
  'Parking attendant: the tow truck keeps to its line, and there is time to get off it'() {
    const { tow } = ATTENDANT;
    for (const moves of [true, false]) {
      const { p } = fight('attendant', 'carpark'),
        slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)) * 0.64;
      assert(slowest * tow.warn > tow.h + p.r);
      game.foes = [];
      Object.assign(p, { x: 0, y: 0, hits: 0, inv: 0 });
      game.tows = [{ x: 0, y: 0, dir: 1, t: tow.warn }];
      run(tow.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      if (moves) p.y = tow.h + p.r;
      const e = spawn('binder', 100, 0),
        v = spawn('mail', 160, 0);
      for (const o of [e, v]) Object.assign(o, { v: 0, hp: 1e6 });
      run((tow.away * 2) / tow.v + 0.2);
      assert.strictEqual(p.hits, moves ? 0 : 1);
      assert.deepStrictEqual([e.hp < 1e6, v.hp < 1e6], [true, false]);
      assert.deepStrictEqual(game.tows, []);
    }
  },
  'Company car: attacks take turns, then the boss gets out once and has to be defeated on foot'() {
    const { p, boss } = fight('companycar', 'carpark');
    const seen = new Set();
    for (let i = 0; i < 30 * 26; i++) {
      p.inv = 1;
      step();
      if (boss.race) seen.add('race');
      if (boss.beams) seen.add('beams');
      if (game.convoy) seen.add('convoy');
    }
    assert.deepStrictEqual([...seen], ['race', 'beams', 'convoy']);
    hit(boss, 1e9);
    assert.strictEqual(boss.hp, boss.mh * COMPANY_CAR.keep);
    assert.deepStrictEqual([boss.dead, game.won, game.wreck], [undefined, false, null]);
    step();
    const { wreck } = game;
    assert(boss.foot && wreck);
    assert.strictEqual(boss.look, 'manager');
    run(COMPANY_CAR.out + 3);
    assert.strictEqual(game.wreck, wreck);
    assert(!boss.race && !boss.beams && !game.convoy);
    assert(boss.n > 0, 'attacks like the boss in the office');
    assert.strictEqual(game.won, false);
    hit(boss, 1e9);
    assert.strictEqual(game.won, true);
    run(1.5);
    assert.strictEqual(test.s.state, 'credits');
    assert(test.S.achievements.includes('carpark'));
  },
  'Closing credits: only after a win in the car park, and everything is settled before'() {
    const { S } = test;
    for (const [place, win, daily, expected] of [
      ['office', true, false, 'end'],
      ['carpark', false, false, 'end'],
      ['carpark', true, false, 'credits'],
      ['carpark', true, true, 'credits'],
    ] as const) {
      test.reset();
      if (test.s.state === 'level') test.decline();
      game.place = place;
      if (daily) game.dailyRun = test.dailyShift(new Date(2026, 11, 26));
      test.at(500);
      test.finish(win);
      assert.strictEqual(test.s.state, expected, `${place} ${win}`);
      if (expected === 'end') continue;
      const before = JSON.stringify(S);
      assert(S.achievements.includes('carpark'));
      assert.strictEqual(storage[SAVE_KEY], before, 'saved before the credits');
      test.skipCredits();
      assert.strictEqual(test.s.state, 'credits', 'a held key does not skip');
      if (!daily) runCredits(CREDITS.lock);
      else for (let t = 0; t < CREDITS.end - 0.1; t += 0.05) runCredits(0.05);
      assert.strictEqual(test.s.state, 'credits');
      if (daily) runCredits(0.2);
      else test.skipCredits();
      assert.strictEqual(test.s.state, 'end');
      assert.strictEqual(JSON.stringify(S), before, 'nothing is paid twice');
    }
    test.reset(null, 'marathon');
    game.place = 'carpark';
    test.finish(true);
    assert.strictEqual(test.s.state, 'end', 'not in the marathon');
  },
  'Closing credits: every boss appears once, the barrier opens in time and the music fits'() {
    const bosses = MARATHON_BOSSES.map(({ k }) => k).sort();
    assert.deepStrictEqual([...CREDITED].sort(), bosses);
    assert.deepStrictEqual(Object.keys(texts.credits.fates).sort(), bosses);
    /* 62 is the front of the car, 88 the length of the arm */
    for (let t = 0; t < 10; t += 0.02)
      if (carAt(t) + 62 > GATE_AT - 88 && carAt(t) < GATE_AT) assert.strictEqual(gateAt(t), 1);
    const length = trackLength(CREDITS_TRACK) * CREDITS_TRACK.step;
    assert(length >= CREDITS.end && length < CREDITS.end + 1, `${length}`);
  },
  'Company car: it keeps to the line shown and leaves slippery marks'() {
    const { throttle } = COMPANY_CAR,
      { p, boss } = fight('companycar', 'carpark');
    Object.assign(p, { x: 400, y: 30, inv: 1e9 });
    Object.assign(boss, { x: 0, y: 0, act: 0, n: 0 });
    step();
    const { a } = boss.race as Race;
    p.y = 400;
    run(throttle.warn - 0.1);
    assert.deepStrictEqual([boss.x, boss.y], [0, 0]);
    run(throttle.length / throttle.v + 0.1);
    assert(Math.abs(boss.y * Math.cos(a) - boss.x * Math.sin(a)) < 1);
    assert(Math.abs(Math.hypot(boss.x, boss.y) - throttle.length) < throttle.v / 15);
    const middle = { x: boss.x / 2, y: boss.y / 2, r: p.r };
    assert(inSoup(middle));
    game.skids = [];
    assert(!inSoup(middle));
  },
  'Company car: there is always a gap between the headlights, and only once is it where you stand'() {
    const { flash } = COMPANY_CAR,
      { p, boss } = fight('companycar', 'carpark');
    Object.assign(boss, { x: 0, y: 0, v: 0, act: 0, n: 1 });
    Object.assign(p, { x: 250, y: 0, inv: 0, hits: 0 });
    step();
    assert.strictEqual(boss.beams!.n, 0);
    assert(!flashCones(boss.beams!).some((w) => inCone(boss, w, p)));
    run(flash.warn + 0.15);
    assert.strictEqual(p.hits, 0);
    run(flash.live);
    assert.strictEqual(boss.beams!.n, 1);
    const cones = flashCones(boss.beams!);
    assert(cones.some((w) => inCone(boss, w, p)));
    assert(flash.apart * 2 - flash.half * 2 > 0.2, 'gap');
    /* even the slowest character gets out of the cone in time, also far away from the car */
    const slowest = BASE.speed * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * flash.warn > flash.length * Math.sin(flash.half));
    run(flash.warn);
    assert.strictEqual(p.hits, 1);
  },
  'Company car: the motorcade leaves one lane next to the player free'() {
    const { convoy } = COMPANY_CAR;
    for (let round = 0; round < 12; round++)
      for (const moves of [true, false]) {
        const { p, boss } = fight('companycar', 'carpark');
        Object.assign(p, { x: 0, y: 0, inv: 0, hits: 0 });
        Object.assign(boss, { x: 0, y: round % 2 ? -190 : 190, v: 0, act: 0, n: 2 });
        step();
        const q = game.convoy,
          lanes = convoyLanes(q!);
        assert.strictEqual(lanes.length, convoy.lanes - 1);
        const free = q!.y + q!.free * convoy.gap;
        assert(!lanes.includes(free) && Math.abs(q!.free) === 1);
        assert(Math.abs(free - boss.y) > convoy.gap, 'not where the company car stands');
        if (moves) p.y = free;
        run(convoy.warn - 0.1);
        assert.strictEqual(p.hits, 0);
        run((convoy.away * 2) / convoy.v + 0.3);
        assert.strictEqual(game.convoy, null);
        assert.strictEqual(p.hits, moves ? 0 : 1);
      }
  },
  'Company car: the wreck stops briefcases and stands in the way'() {
    const p = startIdle();
    game.place = 'carpark';
    game.wreck = { x: 300, y: 0, dir: 1 };
    Object.assign(p, { x: 300, y: 5, inv: 1e9 });
    step();
    step();
    assert(Math.abs(p.y) > COMPANY_CAR.wreck.h);
    const shot = { k: 'briefcase', x: 300, y: 0, vx: 0, vy: 0, dm: 1, t: 5, rot: 0 };
    game.bad = [{ ...shot }, { ...shot, k: 'sheet' }, { ...shot, x: 600 }];
    p.y = 300;
    step();
    assert.strictEqual(game.bad.length, 2);
  },
  'Vending machine: cans bounce off furniture and the edge of the screen, hurt once and come to an end'() {
    const { can } = VENDING,
      { p, boss } = fight('vending', 'canteen');
    const push = (x: number, y: number, vx: number, vy: number) => {
      game.cans = [{ x, y, vx, vy, bounces: can.bounces, t: can.last, look: 0, hits: new Set() }];
      return game.cans[0];
    };
    Object.assign(boss, { x: 0, y: -900, act: 1e6 });
    const [table, x] = (() => {
      for (let i = -9; i < 9; i++)
        for (const q of props(i, 0)) if (q.k === 'table') return [q, q.x];
    })()!;
    Object.assign(p, { x, y: table.y + 130 });
    const top = push(x, table.y + 60, 0, -can.v);
    run(0.5);
    assert(top!.vy > 0 && top!.bounces === can.bounces - 1, 'turned around at the table');
    assert.strictEqual(p.hits, 0);
    run(0.5);
    assert.strictEqual(p.hits, 1);
    assert.strictEqual(game.cans.length, 0, 'gone after a hit');
    p.y += 60;
    const side = push(p.x + 60, p.y + 30, can.v * 4, 0);
    run(1);
    assert(side!.vx < 0, 'turned around at the edge');
    run(can.last);
    assert.strictEqual(game.cans.length, 0);
    const foe = Object.assign(spawn('tureen', p.x + 200, p.y), { v: 0, act: 1e6 }),
      { hp } = foe;
    p.inv = 1e6;
    push(foe.x - 90, foe.y, can.v, 0);
    run(1);
    assert(foe.hp < hp && foe.hp > hp - can.foeDm * 2.5, 'every enemy once');
  },
  'Vending machine: it topples over onto its strip, lies there and loses cans, and there is time to get away'() {
    const { fall } = VENDING;
    for (const [y, hits] of [
      [0, 1],
      [fall.half + 20, 0],
    ]) {
      const { p, boss } = fight('vending', 'canteen');
      Object.assign(boss, { x: 0, y: 0, n: 2, act: 0 });
      Object.assign(p, { x: 120, y: 0 });
      step();
      p.y = y!;
      run(fall.warn - 0.15);
      assert.strictEqual(p.hits, 0);
      assert((boss.fall || 0) > 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      assert.strictEqual(game.cans.length, fall.cans);
      assert.deepStrictEqual([boss.x, boss.y], [0, 0]);
      run(fall.last);
      assert.strictEqual(boss.fall, undefined);
      test.S.achievements = [];
      hit(boss, 1e9);
      assert.strictEqual(game.cans.length, 0);
      assert(test.S.achievements.includes('vending'));
    }
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * fall.warn > fall.half + 13 * 0.5);
    assert(
      underMachine({ x: 0, y: 0, ang: Math.PI / 2 } as Foe, { x: 0, y: fall.length }, 0) === false,
    );
  },
  'Forklift: crates leave gaps to slip through, stand in the way and vanish after a while'() {
    const { crate } = FORKLIFT,
      { p, boss } = fight('forklift', 'mailroom');
    Object.assign(boss, { x: -300, y: 0, act: 0 });
    Object.assign(p, { x: 0, y: 0 });
    step();
    assert(game.crates.length >= 3);
    for (const [i, q] of game.crates.entries())
      for (const o of game.crates.slice(i + 1))
        assert(
          Math.max(Math.abs(q.x - o.x) - crate.w * 2, Math.abs(q.y - o.y) - crate.h) > p.r * 2,
        );
    /* one lands on the player, a second one next to them */
    game.crates = [
      { x: 0, y: crate.h / 2, t: 0.1 },
      { x: 200, y: 0, t: 0.1 },
    ];
    Object.assign(boss, { x: 0, y: -900, load: 0, act: 1e6 });
    run(0.2);
    assert.strictEqual(p.hits, 1);
    assert(Math.hypot(p.x, p.y) > crate.h / 2, 'pushed aside');
    const o = { x: 200, y: -crate.h / 2, r: 13 };
    assert(solid(o));
    run(crate.last);
    assert.strictEqual(game.crates.length, 0);
    assert(!solid({ x: 200, y: -crate.h / 2, r: 13 }));
  },
  'Forklift: it charges along the line shown and smashes the crates in its way into splinters'() {
    const { ram, crate, splinter } = FORKLIFT,
      { p, boss } = fight('forklift', 'mailroom');
    Object.assign(boss, { x: 0, y: 0, act: 1e6, rams: 1 });
    boss.leap = { a: 0, t: ram.warn, left: ram.length } as Foe['leap'];
    Object.assign(p, { x: 200, y: 200 });
    game.crates = [
      { x: 250, y: crate.h / 2, t: 0 },
      { x: 250, y: 200, t: 0 },
    ];
    run(ram.warn - 0.1);
    assert.deepStrictEqual([boss.x, boss.y], [0, 0]);
    for (let i = 0; i < 60 && boss.leap; i++) step();
    assert(Math.abs(boss.x - ram.length) < 15 && Math.abs(boss.y) < 5);
    assert.strictEqual(boss.leap, null);
    assert.strictEqual(game.crates.length, 1);
    assert.strictEqual(game.bad.filter((b) => b.k === 'splinter').length, splinter.n);
    test.S.achievements = [];
    hit(boss, 1e9);
    assert.strictEqual(game.crates.length, 0);
    assert(test.S.achievements.includes('forklift'));
    /* the slowest character gets off the line in time */
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * ram.warn > 46 * 0.75 + 13);
  },
  'Consultants: the bars of the chart rise one after the other, each wider, and there is time to step aside'() {
    const { chart } = CONSULTANCY,
      { p, boss } = fight('consultancy', 'executive');
    Object.assign(boss, { x: 0, y: 0, n: 1, act: 0, v: 0 });
    Object.assign(p, { x: 0, y: chart.first + chart.gap * 2 });
    step();
    assert.strictEqual(game.charts.length, chart.n);
    boss.act = 1e6;
    for (const [i, q] of game.charts.entries()) {
      const next = game.charts[i + 1];
      if (next) assert(next.r > q.r && next.t > q.t);
    }
    run(chart.warn + chart.every * 2 - 0.1);
    assert.strictEqual(p.hits, 0);
    run(0.2);
    assert.strictEqual(p.hits, 1);
    run(chart.every * chart.n + chart.last);
    assert.strictEqual(game.charts.length, 0);
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v)),
      widest = chart.r + chart.grow * (chart.n - 1) + p.r * 0.5;
    assert(slowest * (chart.warn + chart.every * (chart.n - 1)) > widest);
  },
  'Consultants: they part at half health, share what is left and count as one boss'() {
    const { p, boss } = fight('consultancy', 'executive'),
      { mh } = boss;
    boss.act = 1e6;
    test.S.achievements = [];
    const { kills } = game;
    hit(boss, 1e9);
    assert.strictEqual(boss.hp, mh / 2, 'nobody gets past the parting');
    assert(!boss.dead);
    step();
    const [one, two] = boss.firm!.members,
      health = () => one!.hp + two!.hp;
    assert.deepStrictEqual([one!.hp, two!.hp, one!.mh + two!.mh], [mh / 4, mh / 4, mh]);
    assert.strictEqual(game.foes.filter((e) => e.k === 'consultancy').length, 2);
    hit(one!, 1e9);
    assert(one!.dead && !two!.dead);
    assert.strictEqual(game.boss, two, 'the door sign shows the other one');
    assert.strictEqual(health(), mh / 4);
    assert.deepStrictEqual(test.S.achievements, []);
    assert.strictEqual(game.gems.filter((q) => q.k === 'parcel').length, 0);
    hit(two!, 1e9);
    assert.strictEqual(game.boss, null);
    assert.strictEqual(game.kills, kills + 1);
    /* never hit, although the second one only came later */
    assert.strictEqual(p.hits, 0);
    assert.deepStrictEqual(test.S.achievements.sort(), ['consultancy', 'paperless']);
    assert.strictEqual(game.gems.filter((q) => q.k === 'parcel').length, 1);
  },
  'Consultants: they heal each other until someone crosses the line between them'() {
    const { link, split } = CONSULTANCY;
    for (const crosses of [false, true]) {
      const { p, boss } = fight('consultancy', 'executive');
      hit(boss, 1e9);
      step();
      const { firm } = boss,
        [one, two] = firm!.members;
      /* not so far away that they catch up with the player from another side */
      Object.assign(p, { x: 0, y: 400, inv: 1e6 });
      Object.assign(one!, { x: -40, y: 0, act: 1e6 });
      Object.assign(two!, { x: 40, y: 0, act: 1e6 });
      /* survives a critical hit too */
      hit(one!, one!.hp * 0.4);
      const low = one!.hp;
      firm!.t = 0;
      step();
      assert(firm!.link);
      run(link.warn - 0.1);
      assert.strictEqual(one!.hp, low, 'it only announces');
      assert(
        Math.hypot(one!.x - two!.x, one!.y - two!.y) >= link.apart - 10,
        'room to get through',
      );
      if (crosses) {
        run(0.5);
        const now = one!.hp;
        assert(now > low);
        Object.assign(p, { x: (one!.x + two!.x) / 2, y: (one!.y + two!.y) / 2 });
        step();
        step();
        assert.strictEqual(firm!.link, null);
        assert((one!.dizzy || 0) > 0 && (two!.dizzy || 0) > 0);
        assert(one!.hp < now + one!.mh * link.heal * 0.1);
        p.y = 400;
        const { x, y } = one!;
        run(link.stun - 0.3);
        assert.deepStrictEqual([one!.x, one!.y], [x, y], 'dizzy');
      } else {
        run(link.last + 0.2);
        assert.strictEqual(firm!.link, null);
        assert(one!.hp > low + one!.mh * link.heal * (link.last - 0.3));
        assert(
          one!.hp <= one!.mh * split && two!.hp <= two!.mh * split,
          'never more than when they parted',
        );
      }
      /* the last one has nobody left to heal */
      hit(one!, 1e9);
      firm!.t = 0;
      run(0.5);
      assert.strictEqual(firm!.link, null);
    }
  },
  'Tow truck: the hook drags in whoever it catches, then crashes down, and even the slowest gets away'() {
    const { hook, pull, slam } = WRECKER,
      { p, boss } = fight('wrecker', 'carpark');
    /* along the empty lane */
    const start = () => {
      Object.assign(boss, { x: 0, y: 0, n: 0, act: 0, hook: null, slam: 0 });
      Object.assign(p, { x: 300, y: 0, inv: 0, hooked: null, hits: 0 });
    };
    start();
    run(hook.warn - 0.1);
    assert.deepStrictEqual([p.x, p.hits], [300, 0]);
    run(0.1 + 300 / hook.v + 0.1);
    assert.strictEqual(p.hooked, boss);
    assert.strictEqual(p.hits, 1);
    run(300 / pull.v);
    assert.strictEqual(p.hooked, null);
    assert(p.x < pull.stop + 15 && p.x > boss.r + p.r, 'next to it, but not in it');
    assert((boss.slam || 0) > 0);
    p.inv = 0;
    run(boss.slam! + 0.1);
    assert.strictEqual(p.hits, 2);
    const slowest = 158 * Math.min(...Object.values(CAREER.CHARACTERS).map((o) => o.v));
    assert(slowest * slam.warn > slam.r + p.r * 0.5 - pull.stop);
    assert(slowest * hook.warn > hook.r + p.r);
    /* a dodge roll gets off the hook */
    start();
    run(hook.warn + 300 / hook.v + 0.1);
    assert.strictEqual(p.hooked, boss);
    p.rollWait = 0;
    test.roll();
    step();
    assert.strictEqual(p.hooked, null);
    run(0.4);
    assert(!((boss.slam || 0) > 0));
    /* defeating it frees the player as well */
    p.hooked = boss;
    test.S.achievements = [];
    hit(boss, 1e9);
    assert.strictEqual(p.hooked, null);
    assert.strictEqual(game.towed.length, 0);
    assert(test.S.achievements.includes('wrecker'));
  },
  'Tow truck: towed cars land on their mark, stand in the way and stop the hook'() {
    const { cars, hook } = WRECKER,
      { p, boss } = fight('wrecker', 'carpark');
    /* in the free row next to the lane */
    Object.assign(boss, { x: 0, y: 0, act: 1e6 });
    Object.assign(p, { x: 0, y: -400 });
    game.towed = [{ x: 200, y: cars.h / 2, t: 0.1, look: 0 }];
    run(0.2);
    assert(solid({ x: 200, y: 0, r: 13 }));
    /* the nuts it lost on landing must not hit in place of the hook */
    assert.strictEqual(game.bad.length, cars.nuts);
    game.bad = [];
    Object.assign(p, { x: 320, y: 0, inv: 0, hits: 0 });
    Object.assign(boss, { n: 0, act: 0 });
    step();
    assert(boss.hook!.stuck && boss.hook!.len < 200);
    run(hook.warn + 0.6);
    assert.deepStrictEqual([p.hooked, p.hits], [null, 0]);
    assert(hookTip(boss as Foe & { hook: Hook }).x < 200);
    Object.assign(boss, { hook: null, hooks: 0, act: 1e6 });
    run(cars.last);
    assert.strictEqual(game.towed.length, 0);
    assert(!solid({ x: 200, y: 0, r: 13 }));
    /* one after the other, and whoever stands still is hit */
    Object.assign(boss, { x: 0, y: -900, n: 2, act: 0 });
    Object.assign(p, { x: 0, y: 0, inv: 0, hits: 0 });
    const seen = new Set();
    for (let i = 0; i < 30 * (cars.every * cars.count + cars.warn); i++) {
      run(1 / 30);
      for (const q of game.towed) seen.add(q);
    }
    assert.strictEqual(seen.size, cars.count);
    assert(p.hits > 0);
  },
  'Progress bar: it shows exactly the bosses that then appear'() {
    const idle = (): Direction => [0, 0];
    idle.manual = true;
    test.bot(idle);
    for (const [place, ...kinds] of [
      ['office', 'printer', 'meeting', 'manager'],
      ['office', 'coffeemaker', 'meeting', 'manager'],
      ['office', 'printer', 'appraisal', 'manager'],
      ['server', 'cabinet', 'hacker', 'update'],
      ['server', 'tangle', 'hacker', 'update'],
      ['canteen', 'dishwasher', 'queue', 'cook'],
      ['canteen', 'vending', 'queue', 'cook'],
      ['mailroom', 'tube', 'dog', 'sorter'],
      ['mailroom', 'forklift', 'dog', 'sorter'],
      ['archive', 'rollshelf', 'privacy', 'archivist'],
      ['archive', 'moth', 'privacy', 'archivist'],
      ['executive', 'shredder', 'golfcart', 'ceo'],
      ['executive', 'consultancy', 'golfcart', 'ceo'],
      ['carpark', 'paystation', 'attendant', 'companycar'],
      ['carpark', 'wrecker', 'attendant', 'companycar'],
    ] as const) {
      const turns = Object.fromEntries(kinds.map((k) => [k, k in SECOND]));
      const { from, to, bosses } = daySection(0, place, false, turns);
      assert.deepStrictEqual([from, to], [0, 480]);
      assert.deepStrictEqual(
        bosses.map((b) => [b.k, b.t]),
        kinds.map((k, i) => [k, [180, 360, 480][i]]),
      );
      Object.assign(test.S, { character: 'hero', day: 0, place });
      for (let m = 1; m <= 12; m++) {
        test.S.alternate = { ...turns };
        test.reset();
        test.at(m * 60);
        test.update(1 / 30);
        const expected = bossAt(m, place, turns);
        if (expected === 'random')
          assert((kinds as (FoeId | undefined)[]).includes(test.s.boss?.k), `Minute ${m}`);
        else assert.strictEqual(test.s.boss?.k ?? null, expected);
      }
    }
  },
  'Progress bar: in overtime it counts down to the next random boss'() {
    const next = (T: number, won: boolean) => {
      const { from, to, bosses } = daySection(T, 'office', won);
      return [from, to, ...bosses.map((b) => b.k + b.t)];
    };
    assert.deepStrictEqual(next(500, true), [480, 600, 'random600']);
    assert.deepStrictEqual(next(600, true), [600, 720, 'random720']);
    /* while the boss is still standing, the workday stays visible */
    assert.strictEqual(next(500, false)[1], 480);
    assert.deepStrictEqual(next(610, false), [600, 720, 'random720']);
  },
  'Music: the first track in the open-plan office sounds as it did before the new tracks'() {
    const chords = [
      [48, 64, 67, 71],
      [45, 60, 64, 67],
      [50, 65, 69, 72],
      [43, 59, 65, 69],
    ];
    const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
    const [bossa] = MUSIC.office;
    assert.strictEqual(bossa!.step, 0.18);
    for (let beat = 0; beat < 192; beat++) {
      const b = beat % 16,
        bar = Math.floor(beat / 16),
        c = chords[bar % 4],
        expected = [];
      if ([0, 6, 8, 14].includes(b))
        expected.push([hz(c![0]! - (b % 8 ? 5 : 0)), 0.32, 0.2, 'sine']);
      if ([0, 3, 6, 10, 12].includes(b))
        for (const n of c!.slice(1)) expected.push([hz(n), 0.2, 0.04, 'triangle']);
      if ([2, 7, 9, 14].includes(b) && bar % 2)
        expected.push([hz(c![1 + (beat % 3)]! + 12), 0.28, 0.05, 'sine']);
      assert.deepStrictEqual(
        notesAt(bossa!, beat).map(({ f, d, v, type }) => [f, d, v, type]),
        expected,
        `Sixteenth ${beat}`,
      );
    }
  },
  'Music: plays on the start screen and its menus, but not in a pause, and is silent in the background'() {
    const { state, settingsFrom } = game,
      doc = document as unknown as { hidden: boolean; hasFocus: () => boolean },
      { hasFocus } = doc;
    try {
      game.ev = null;
      for (const s of ['title', 'shop', 'changelog', 'daily', 'settings', 'play'] as const) {
        game.state = s;
        assert(musicPlays(), s);
      }
      for (const s of ['pause', 'level', 'end'] as const) {
        game.state = s;
        assert(!musicPlays(), s);
      }
      assert(!silenced());
      doc.hidden = true;
      assert(silenced(), 'hidden');
      doc.hidden = false;
      doc.hasFocus = () => false;
      assert(silenced(), 'another window in front');
      settings.background = true;
      assert(!silenced(), 'allowed in the settings');
    } finally {
      settings.background = false;
      doc.hidden = false;
      doc.hasFocus = hasFocus;
      Object.assign(game, { state, settingsFrom });
    }
  },
  'Music: every floor has several tracks, and all bars add up'() {
    assert.deepStrictEqual(Object.keys(MUSIC).sort(), Object.keys(DAYS.PLACES).sort());
    const ids = Object.values(MUSIC).flatMap((tracks) => tracks.map((t) => t.id));
    assert.strictEqual(new Set(ids).size, ids.length);
    for (const tracks of Object.values(MUSIC)) assert(tracks.length >= 5);
    for (const tracks of [...Object.values(MUSIC), [CREDITS_TRACK]]) {
      for (const track of tracks) {
        const bar = track.bar || 16;
        for (const { notes } of track.lines || []) {
          assert.strictEqual(trackLength(track) % (notes.length * bar), 0, track.id);
          for (const text of notes)
            assert.strictEqual(
              readBar(text).reduce((sum, note) => sum + note.length, 0),
              bar,
              `${track.id}: ${text}`,
            );
        }
        assert.strictEqual(trackLength(track) % (track.chords.length * bar), 0, track.id);
        for (let beat = 0; beat < trackLength(track); beat++)
          for (const { f, v, d, soft = 0, type } of notesAt(track, beat)) {
            assert(type === 'noise' || (f! > 60 && f! < 2500), `${track.id}: ${f} Hz`);
            assert(v > 0 && v <= 0.25 && d > soft, track.id);
          }
      }
    }
  },
  'Music: on one workday all tracks of the floor play in random order'() {
    for (const [place, tracks] of Object.entries(MUSIC)) {
      const starts = new Set();
      for (let round = 0; round < 60; round++) {
        const music = playlist(place);
        const order = [music.track];
        /* for two workdays, so that reshuffling happens too */
        let firstDay = 0;
        for (let t = 0; t < 960; t += music.next(null).wait) {
          if (music.track !== order.at(-1)) order.push(music.track);
          if (t < 480) firstDay = order.length;
        }
        starts.add(order[0]);
        assert.strictEqual(new Set(order.slice(0, tracks.length)).size, tracks.length, place);
        assert(firstDay >= tracks.length && firstDay <= tracks.length + 1, `${place}: ${firstDay}`);
      }
      assert(starts.size > 1, place);
      const last = tracks[0];
      for (let i = 0; i < 60; i++) assert.notStrictEqual(shuffle(tracks, last)[0], last);
    }
  },
  'Daylight: it moves smoothly with the clock on every floor, the sun only shines through windows'() {
    for (const place of Object.keys(DAYS.PLACES)) {
      let before = daylight(place, 0);
      for (let t = 0; t <= 1200; t++) {
        const now = daylight(place, t),
          { tint, dim, evening, sun } = now;
        assert(tint.length === 3 && tint.every((v) => v >= 130 && v <= 255), `${place} ${t}`);
        assert(dim >= 0 && dim <= 1 && evening >= 0 && evening <= 1, `${place} ${t}`);
        assert(
          tint.every((v, i) => Math.abs(v - before.tint[i]!) <= 3),
          `${place}: jump at ${t}`,
        );
        assert.strictEqual(!!sun, !WINDOWLESS.includes(place) && t < 540, `${place} ${t}`);
        if (sun && before.sun) {
          assert(sun.strength >= 0 && sun.strength <= 1 && sun.length > 0, `${place} ${t}`);
          assert(Math.abs(sun.slant - before.sun.slant) < 0.02, `${place}: sun jumps at ${t}`);
          assert(sun.slant <= before.sun.slant, `${place}: the sun moves back at ${t}`);
        }
        before = now;
      }
    }
  },
  'Clips: when too many lie around, the next one goes into another clip and never into a sandwich'() {
    startIdle();
    game.gems = Array.from({ length: 301 }, (_, i) =>
      i ? { x: 900, y: 900, k: 'bread', go: 0, t: 0 } : { x: 900, y: 900, v: 2, k: 'clip1', go: 0 },
    ) as Game['gems'];
    for (let i = 0; i < 20; i++) dropGem(0, 0, 1);
    assert.strictEqual(game.gems.length, 301);
    assert.strictEqual(game.gems[0]!.v, 22);
    assert(game.gems.slice(1).every((q) => q.v === undefined));
  },
  'Nightly report: every floor has a target, chance alone is no deviation'() {
    for (const { places } of TARGETS)
      assert.deepStrictEqual(Object.keys(places), Object.keys(DAYS.PLACES));
    const verdict = (wins: number, target: [number, number]) =>
      judge({ wins, rounds: 640 }, target).verdict;
    assert.strictEqual(verdict(340, [50, 50]), 'fits');
    assert.strictEqual(verdict(280, [50, 50]), 'too hard');
    assert.strictEqual(verdict(360, [50, 50]), 'too easy');
    assert.strictEqual(verdict(96, [20, 25]), 'too hard');
    assert.strictEqual(verdict(160, [20, 25]), 'fits');
    assert.strictEqual(verdict(0, [18, 18]), 'too hard');
  },
  async 'The bot plays a day to the end on all floors and in all languages without crashing'() {
    for (const { error } of await Promise.all(days)) assert(!error, error!);
  },
};

let failures = 0;
for (const [name, f] of Object.entries(CHECKS)) {
  try {
    await f();
    console.log('ok      ' + name);
  } catch (e) {
    failures++;
    console.log(
      'FAILED  ' + name + '\n        ' + (e as Error).message.split('\n').join('\n        '),
    );
  }
}
process.exitCode = failures ? 1 : 0;
