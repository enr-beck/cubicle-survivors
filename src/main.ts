/* Entry point: starts the game loop. */
import './arrival.ts';
import { min, floor } from './util.ts';
import { drawTitle, draw } from './graphics/render.ts';
import { arrows } from './graphics/arrows.ts';
import { allEffects } from './graphics/level.ts';
import { calm } from './canvas.ts';
import { settings } from './settings.ts';
import { post } from './graphics/post.ts';
import { S } from './save.ts';
import { game, outsideRun } from './state.ts';
import { dailyShift } from './game/shift.ts';
import { spawn } from './game/combat.ts';
import { event } from './game/events.ts';
import { gearNextTo, goalLimit } from './game/goals.ts';
import { update } from './game/update.ts';
import { roll } from './game/roll.ts';
import { useAbility } from './game/ability.ts';
import { slowed } from './game/debris.ts';
import { reset } from './game/run.ts';
import { applyLanguage } from './ui/language.ts';
import { deal, choose, strike, decline } from './ui/offers.ts';
import { slots } from './ui/equipment.ts';
import { reply } from './ui/call.ts';
import { finish } from './ui/result.ts';
import { runCredits, skipCredits } from './ui/credits.ts';
import { carsAround } from './game/carpark.ts';
import { daily } from './ui/daily.ts';
import { office } from './ui/office.ts';
import { hud } from './ui/hud.ts';
import './ui/marathon.ts';
import './ui/week.ts';
import { chooseFloor } from './ui/evening.ts';
import { floorChoices } from './game/week.ts';
import './ui/changelog.ts';
import './ui/controls-help.ts';
import './ui/legal.ts';
import { service } from './leaderboard.ts';
import { showRankingButtons } from './ui/ranking.ts';
import { startServiceWorker } from './pwa.ts';
import { pollGamepad } from './gamepad.ts';
import type { Game, PlaceId } from './types.ts';

let prev = 0;

function loop(ms: number) {
  requestAnimationFrame(loop);
  const dt = min(0.05, (ms - prev) / 1000 || 0);
  prev = ms;
  /* Until then its buttons belong to the logo, see public/softcap-splash.js */
  if (!window.softCapSplash?.active) pollGamepad(ms);
  if (game.state === 'credits') {
    runCredits(dt);
    post(0, false);
    return;
  }
  if (outsideRun()) {
    drawTitle(ms / 1000);
    post(0, false);
    return;
  }
  if (game.state === 'play' && !(game.bot && game.bot.manual)) {
    update(allEffects() && !calm ? slowed(dt) : dt);
  }
  draw(ms / 1000);
  post(ms / 1000, true);
  if (ms - game.hudT > 70 || game.state !== 'play') {
    game.hudT = ms;
    hud();
  }
}
applyLanguage();
requestAnimationFrame(loop);
showRankingButtons();
/* Only in the build: during development the cache would hide changes */
if (import.meta.env?.PROD) startServiceWorker();
/* Only for tests: what window.test offers when the address is opened with #test */
const testAccess = () => ({
  S,
  settings,
  set leaderboard(url: string) {
    service.url = url;
    showRankingButtons();
  },
  office,
  dailyShift,
  daily,
  get rolls() {
    return game.rolls;
  },
  spawn,
  slots,
  get plants() {
    return game.plants;
  },
  get shots() {
    return game.shots;
  },
  get cases() {
    return game.cases;
  },
  get gusts() {
    return game.gusts;
  },
  get ducks() {
    return game.ducks;
  },
  get ink() {
    return game.ink;
  },
  get fills() {
    return game.fills;
  },
  get swings() {
    return game.swings;
  },
  get bells() {
    return game.bells;
  },
  get typewriters() {
    return game.typewriters;
  },
  get paper() {
    return game.paper;
  },
  get beams() {
    return game.beams;
  },
  get notes() {
    return game.notes;
  },
  get litter() {
    return game.litter;
  },
  get bands() {
    return game.bands;
  },
  arrows,
  event,
  get ev() {
    return game.ev;
  },
  get cake() {
    return game.cake;
  },
  get quip() {
    return game.quip;
  },
  get s() {
    return {
      state: game.state,
      T: game.T,
      p: game.p,
      foes: game.foes,
      boss: game.boss,
      surge: game.surge,
      swap: game.swap,
      clouds: game.clouds,
      treats: game.treats,
      find: game.find,
      calls: game.calls,
      request: game.request,
      past: game.past,
      lounge: game.lounge,
      tapes: game.tapes,
      soup: game.soup,
      ladles: game.ladles,
      surf: game.surf,
      brews: game.brews,
      question: game.question,
      arms: game.arms,
      cans: game.cans,
      crates: game.crates,
      charts: game.charts,
      towed: game.towed,
      strikes: game.strikes,
      lanes: game.lanes,
      fragile: game.fragile,
      scan: game.scan,
      walls: game.walls,
      bars: game.bars,
      deadline: game.deadline,
      topples: game.topples,
      lanterns: game.lanterns,
      lamps: game.lamps,
      cars: carsAround(game.p),
      convoy: game.convoy,
      gate: game.gate,
      coins: game.coins,
      clamps: game.clamps,
      tows: game.tows,
      noStopping: game.noStopping,
      strays: game.strays,
      kills: game.kills,
      won: game.won,
      place: game.place,
      marathon: game.marathon,
      week: game.week,
      goal: game.goal && {
        ...game.goal,
        limit: goalLimit(game.goal.k),
        gear: gearNextTo(goalLimit('weapons')),
      },
      dealt: game.dealt,
      gems: game.gems,
      bad: game.bad,
    };
  },
  bot(f: Game['bot']) {
    game.bot = f;
  },
  update,
  roll,
  useAbility,
  choose: (i: number) => {
    game.lockT = 0;
    choose(i);
  },
  strike,
  get vetoes() {
    return game.vetoes;
  },
  get banned() {
    return game.banned;
  },
  decline: () => {
    game.lockT = 0;
    decline();
  },
  reply: (yes: boolean) => {
    game.lockT = 0;
    reply(yes);
  },
  get floors() {
    return floorChoices();
  },
  chooseFloor: (k: PlaceId) => {
    game.lockT = 0;
    chooseFloor(k);
  },
  get deal() {
    return deal;
  },
  reset,
  at(t: number) {
    game.T = t;
    game.hour = floor(t / 60) - 1;
  },
  setCountedKills(n: number) {
    game.countedKills = n;
  },
  setKills(n: number) {
    game.kills = n;
  },
  draw() {
    draw(1);
    hud();
  },
  finish,
  get credits() {
    return game.credits;
  },
  skipCredits,
});
export type TestAccess = ReturnType<typeof testAccess>;
if (location.hash === '#test') window.test = testAccess();
