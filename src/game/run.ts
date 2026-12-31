/* Start of a new run. */
import { random, seededRandom } from '../util.ts';
import { DAY_TYPES, PLACES } from '../data/days.ts';
import { CHARACTERS } from '../data/career.ts';
import { S } from '../save.ts';
import {
  shop,
  fromShop,
  game,
  clearRoom,
  extraRolls,
  extraVetoes,
  stressValue,
  BASE,
} from '../state.ts';
import { startRun } from '../leaderboard.ts';
import { texts } from '../i18n.ts';
import { show } from '../ui/screens.ts';
import { offer } from '../ui/offers.ts';
import { slots } from '../ui/equipment.ts';
import { chosenVariant } from './variants.ts';
import { leftAtHome } from './packing.ts';
import { boughtSeminars } from './seminars.ts';
import { boughtTier } from './tiers.ts';
import { currentStress, marathonStress } from './stress.ts';
import { startGoal } from './goals.ts';
import { planCalls } from './requests.ts';
import { startMarathon } from './marathon.ts';
import { startWeek } from './week.ts';
import type { Mode, Shift } from '../types.ts';

/* d: conditions of the daily shift, mode: what is played instead of a workday */
export function reset(d?: Shift | null, mode?: Mode) {
  const marathon = mode === 'marathon',
    week = mode === 'week';
  game.dailyRun = d || null;
  startRun(game.dailyRun);
  game.eventRandom = d ? seededRandom(d.d + 'events') : random;
  game.sampleRandom = d ? seededRandom(d.d + 'sample') : random;
  game.offerCount = game.rerollCount = 0;
  game.T = 0;
  clearRoom();
  game.kills = 0;
  game.audited = 0;
  game.extended = 0;
  game.pulse = 0;
  game.countedKills = 0;
  game.dealt = {};
  game.hour = -1;
  game.spawnT = 0;
  game.rushT = 35;
  game.shake = 0;
  game.slowT = 0;
  game.won = false;
  game.wonAt = null;
  game.winT = 0;
  game.killTimes = [];
  game.newAchievements = [];
  game.newCharacters = [];
  game.seen = {};
  game.lastSpawn = {};
  game.msgQ = [];
  game.quipNext = 0;
  game.quipLow = false;
  game.evT = 70;
  game.findCount = 0;
  game.fallen = [];
  game.bossFinds = [];
  game.collected = {};
  game.bag = [];
  game.calls = marathon ? [] : planCalls(d ? seededRandom(d.d + 'requests') : random);
  game.tips = 0;
  game.accepted = 0;
  game.bonus = 0;
  game.paid = 0;
  game.saved = 0;
  game.recorded = false;
  const h = d || S;
  game.character = CHARACTERS[h.character];
  game.characterId = h.character;
  game.day = DAY_TYPES[mode ? 0 : h.day]!;
  game.place = h.place;
  /* Like all purchases, variants, tiers and seminars don't count in the daily shift */
  game.variant = d ? '' : chosenVariant(game.character.w);
  game.special = {};
  game.tier = d ? 0 : boughtTier(game.character.w);
  game.seminar = d ? 0 : boughtSeminars(h.character);
  /* The daily shift is the same for everyone, otherwise the two bosses take turns */
  const drawn = d && seededRandom(d.d + 'boss');
  game.alternate = d
    ? Object.fromEntries(
        Object.values(PLACES[game.place].alternates || {}).map((k) => [k, drawn!() < 0.5]),
      )
    : { ...S.alternate };
  game.marathon = null;
  game.week = null;
  game.stress = marathon ? marathonStress() : d || mode ? 0 : currentStress();
  /* seconds until the next elite enemy */
  game.eliteT = stressValue('elite') || 0;
  game.rolls = 3 + extraRolls();
  /* Everyone may dismiss once, also in the daily shift */
  game.vetoes = 1 + extraVetoes();
  /* Weapons left at home count as dismissed, the daily shift is the same for everyone */
  game.banned = d ? [] : leftAtHome();
  const mh = game.character.hp + fromShop('cushion');
  game.p = {
    k: h.character,
    rev: shop('sicknote'),
    x: 0,
    y: 0,
    r: 13,
    hp: mh,
    mh,
    v: BASE.speed * game.character.v * (1 + fromShop('insoles') / 100),
    lv: 1,
    xp: 0,
    need: 6,
    fx: 1,
    dx: 1,
    dy: 0,
    inv: 0,
    walk: 0,
    slow: 0,
    clamped: 0,
    tied: 0,
    hooked: null,
    door: null,
    watched: 0,
    /* Dodge roll: direction and time left, seconds until the next one */
    roll: null,
    rollStart: false,
    rollWait: 0,
    ability: { wait: 0, left: 0, start: false },
    hops: 0,
    sample: null,
    reserve: 0,
    hits: 0,
    /* dodge rolls so far */
    rolled: 0,
    las: 0,
    lasT: 0,
    w: { [game.character.w]: 1 + shop('regular') },
    p: {},
    extras: {},
    cd: {},
    spin: 0,
    salvo: 0,
    /* health from syringes that has not been shown yet */
    dosed: 0,
    hurt: 0,
  };
  if (marathon) startMarathon();
  if (week) startWeek();
  startGoal();
  show('play');
  slots();
  /* Flexitime: the first selection comes before the first enemy */
  if (shop('flextime')) offer(texts.offers.flextime);
}
