/* Entry point: starts the game loop. */
import { min, floor } from './util.ts';
import { drawTitle, draw } from './graphics/render.js';
import { allEffects } from './graphics/level.js';
import { calm } from './canvas.ts';
import { settings } from './settings.ts';
import { post } from './graphics/post.js';
import { S } from './save.ts';
import { game, outsideRun } from './state.ts';
import { dailyShift } from './game/shift.js';
import { spawn } from './game/combat.js';
import { event } from './game/events.js';
import { gearNextTo, goalLimit } from './game/goals.js';
import { update } from './game/update.js';
import { roll } from './game/roll.js';
import { slowed } from './game/debris.js';
import { reset } from './game/run.js';
import { applyLanguage } from './ui/language.js';
import { deal, choose, strike, decline } from './ui/offers.js';
import { slots } from './ui/equipment.js';
import { finish } from './ui/result.js';
import { runCredits, skipCredits } from './ui/credits.js';
import { carsAround } from './game/carpark.js';
import { daily } from './ui/daily.js';
import { office } from './ui/office.js';
import { hud } from './ui/hud.js';
import './ui/marathon.js';
import './ui/changelog.js';
import './ui/controls-help.js';
import './ui/legal.js';
import { service } from './leaderboard.js';
import { showRankingButtons } from './ui/ranking.js';
import { startServiceWorker } from './pwa.js';
import { pollGamepad } from './gamepad.js';

let prev = 0;

function loop(ms) {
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
/* Only for tests: open the address with #test */
if (location.hash === '#test')
  window.test = {
    S,
    settings,
    set leaderboard(url) {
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
    event,
    get ev() {
      return game.ev;
    },
    get cake() {
      return game.cake;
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
    bot(f) {
      game.bot = f;
    },
    update,
    roll,
    choose: (i) => {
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
    get deal() {
      return deal;
    },
    reset,
    at(t) {
      game.T = t;
      game.hour = floor(t / 60) - 1;
    },
    setCountedKills(n) {
      game.countedKills = n;
    },
    setKills(n) {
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
  };
