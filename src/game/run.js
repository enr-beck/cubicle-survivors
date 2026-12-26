/* Start of a new run. */
import { random, seededRandom } from '../util.js';
import { DAY_TYPES } from '../data/days.js';
import { CHARACTERS } from '../data/career.js';
import { S } from '../save.js';
import { shop, fromShop, game, extraRolls, BASE } from '../state.js';
import { texts } from '../i18n.js';
import { show } from '../ui/screens.js';
import { offer } from '../ui/offers.js';
import { slots } from '../ui/equipment.js';
import { currentStress } from './stress.js';
import { startGoal } from './goals.js';

export function reset(d) {
  game.dailyRun = d || null;
  game.eventRandom = d ? seededRandom(d.d + 'events') : random;
  game.offerCount = game.rerollCount = 0;
  game.T = 0;
  game.foes = [];
  game.shots = [];
  game.bad = [];
  game.pools = [];
  game.gems = [];
  game.bits = [];
  game.flares = [];
  game.texts = [];
  game.waves = [];
  game.clouds = [];
  game.soup = [];
  game.ladles = [];
  game.surf = [];
  game.strikes = [];
  game.lanes = [];
  game.fragile = [];
  game.scan = null;
  game.chairs = [];
  game.cases = [];
  game.boss = game.surge = game.swap = null;
  game.kills = 0;
  game.dealt = {};
  game.hour = -1;
  game.spawnT = 0;
  game.rushT = 35;
  game.shake = 0;
  game.slowT = 0;
  game.won = false;
  game.winT = 0;
  game.bands = [];
  game.plants = [];
  game.litter = [];
  game.killTimes = [];
  game.newAchievements = [];
  game.newCharacters = [];
  game.seen = {};
  game.lastSpawn = {};
  game.msgQ = [];
  game.ev = game.cake = null;
  game.evT = 70;
  game.bag = [];
  game.bonus = 0;
  game.paid = 0;
  game.saved = 0;
  game.recorded = false;
  const h = d || S;
  game.character = CHARACTERS[h.character];
  game.day = DAY_TYPES[h.day];
  game.place = h.place;
  game.stress = d ? 0 : currentStress();
  game.rolls = 3 + extraRolls();
  /* Everyone may dismiss once, also in the daily shift */
  game.vetoes = 1 + shop('veto');
  game.banned = [];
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
    door: null,
    watched: 0,
    /* Dodge roll: direction and time left, seconds until the next one */
    roll: null,
    rollStart: false,
    rollWait: 0,
    hits: 0,
    las: 0,
    lasT: 0,
    w: { [game.character.w]: 1 + shop('regular') },
    p: {},
    extras: {},
    cd: {},
    spin: 0,
    salvo: 0,
    hurt: 0,
  };
  startGoal();
  show('play');
  slots();
  /* Flexitime: the first selection comes before the first enemy */
  if (shop('flextime')) offer(texts.offers.flextime);
}
