/* Schnelle Prüfungen der Spielregeln: node tests/check.js */
import assert from 'node:assert';
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import load from './environment.js';

/* Ganze Arbeitstage dauern am längsten. Sie laufen deshalb gleichzeitig in eigenen Prozessen,
   während hier die übrigen Prüfungen laufen. */
const days = [
  ['office', 'de'],
  ['server', 'en'],
  ['canteen', 'de'],
  ['executive', 'en'],
].map(
  (options) =>
    new Promise((ok) =>
      execFile(
        process.execPath,
        [path.join(import.meta.dirname, 'day.js'), ...options],
        (e, _, output) => ok({ error: e && `${options.join(', ')}: ${output || e.message}` }),
      ),
    ),
);

/* Ein vollständiger Spielstand */
const SAVE = {
  money: 321,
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
  place: 'server',
  looks: { owned: [], outfit: '', floors: {} },
  goal: null,
  rounds: [],
  shift: { d: '2026-12-25', p: 1234, n: 2, run: { t: 200, k: 321, won: false, n: 1 } },
};
const SAVE_KEY = 'cubicle-survivors-career';

const storage = {};
const test = await load(undefined, storage);
const { NEAR, field, resize, vis } = await import('../src/canvas.js');
const { loadCareer } = await import('../src/save.js');
const { LANGUAGES, setLanguage } = await import('../src/i18n.js');
const { loadSettings, settings, EFFECT_LEVELS } = await import('../src/settings.js');
const { parseChangelog, entryHtml } = await import('../src/changelog.js');
const { game, mulD, rangeFactor } = await import('../src/state.js');
const { traits } = await import('../src/ui/traits.js');
const { currentBonuses, explain } = await import('../src/ui/equipment.js');
const { weaponChanges } = await import('../src/ui/traits.js');
const { shareText } = await import('../src/ui/result.js');
const WEAPONS = await import('../src/data/weapons.js');
const CAREER = await import('../src/data/career.js');
const DAYS = await import('../src/data/days.js');
const { spawn, hit, hurt, rim, RUSH_KILLS } = await import('../src/game/combat.js');
const { bossAt, daySection } = await import('../src/game/schedule.js');
const { SLOW, shatter, slowed, updateBits } = await import('../src/game/debris.js');
const { DEBRIS } = await import('../src/data/debris.js');
const { SURGE } = await import('../src/game/map.js');
const { TRAY, LADLE, SURF, trayAt, inGap } = await import('../src/game/canteen.js');
const { maxStress, currentStress, drawback } = await import('../src/game/stress.js');
const { STEAM } = await import('../src/game/canteen-bosses.js');
const { props, onMarble, MARBLE, CS } = await import('../src/game/map.js');
const { DOOR } = await import('../src/game/executive.js');
const { SWAP } = await import('../src/game/server-bosses.js');
const { FOE, THEFT, COPY, SNEEZE, GAZE, VIRUS, QUEUE, BOARD } = await import('../src/data/foes.js');
const { LOOKS } = await import('../src/data/looks.js');
const { pickLook, currentLook } = await import('../src/game/looks.js');
const { GOALS, STAKES } = await import('../src/data/goals.js');
const { MUSIC } = await import('../src/data/music.js');
const { notesAt, playlist, readBar, shuffle, trackLength } = await import('../src/music.js');
const { statistics } = await import('../src/game/statistics.js');
const { ROUND_LIMIT, MIN_TIME } = await import('../src/data/statistics.js');
const { goalText } = await import('../src/game/goals.js');
const { OUTFITS } = await import('../src/graphics/outfits.js');
const { BADGES } = await import('../src/graphics/badges.js');
const { ART } = await import('../src/graphics/art.js');
const { PORTRAITS, paintPortrait } = await import('../src/graphics/portraits.js');
const { hasPortrait, paintBoss } = await import('../src/graphics/boss-portraits.js');
const { draw, titleCast } = await import('../src/graphics/render.js');
const { findEyes } = await import('../src/graphics/primitives.js');
const { STEPS, blinks, frameAt, framePose, posed } = await import('../src/graphics/motion.js');

/* Lädt den Spielstand so, als stünden nur diese Einträge im Browserspeicher. */
const loadSave = (entries) => {
  for (const k in storage) delete storage[k];
  Object.assign(storage, entries);
  return loadCareer();
};

/* Aufbau eines Textbaums: alle Pfade mit Art des Eintrags, bei Funktionen mit Anzahl der Werte */
const outline = (o, path = '') =>
  typeof o === 'object'
    ? Object.keys(o).flatMap((k) => outline(o[k], path + '/' + k))
    : [path + ' ' + typeof o + (typeof o === 'function' ? o.length : o === '' ? ' leer' : '')];

const day = (j, m, t) => test.dailyShift(new Date(j, m - 1, t));
const offersFor = (shift) => {
  const idle = () => [0, 0];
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
const maxHealth = (upgrades, shift) => {
  Object.assign(test.S, { character: 'hero', day: 0, place: 'office', achievements: [], upgrades });
  test.reset(shift);
  return test.s.p.mh;
};

const step = () => test.update(1 / 30);
/* Ein einziger Boss neben der Spielfigur, ohne Waffen, Nachschub und Ereignisse */
const fight = (k, place = 'server') => {
  Object.assign(test.S, { character: 'hero', day: 0, place, upgrades: {} });
  test.bot(null);
  test.reset();
  Object.assign(game, { hour: 0, spawnT: 1e6, rushT: 1e6, evT: 1e6 });
  const { p } = game;
  p.hp = p.mh = 1e6;
  p.w = {};
  return { p, boss: (game.boss = spawn(k, 200, 0)) };
};
/* Eine Runde mit dieser Figur und ihrer Startwaffe, ohne Nachschub und Ereignisse. options ändert den Spielstand. */
const startAs = (character, options, shift) => {
  const idle = () => [0, 0];
  idle.manual = true;
  test.bot(idle);
  Object.assign(test.S, { character, day: 0, place: 'office', upgrades: {}, achievements: [] });
  Object.assign(test.S, options);
  test.reset(shift);
  game.spawnT = game.rushT = game.evT = 1e9;
  game.hour = 0;
  return game.p;
};
/* Eine Runde, in der nichts von selbst passiert: auch keine Waffen. */
const startIdle = () => {
  startAs('hero');
  game.p.w = {};
  game.p.hp = game.p.mh = 1e9;
  game.p.need = 1e9;
  return game.p;
};
const run = (seconds) => {
  for (let i = 0; i < seconds * 30; i++) {
    /* die Zeit bleibt in der ersten Stunde, damit kein Boss erscheint */
    game.T = Math.min(game.T, 50);
    test.update(1 / 30);
  }
};

const CHECKS = {
  'Spielstand: Ein gespeicherter Stand wird unverändert geladen'() {
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: JSON.stringify(SAVE) }), SAVE);
  },
  'Spielstand: Kaputte Stände verhindern den Start nicht, Brauchbares daraus bleibt'() {
    const fresh = loadSave({});
    for (const broken of ['', '{', 'null', '7', '[]'])
      assert.deepStrictEqual({ ...loadSave({ [SAVE_KEY]: broken }), upgrades: {} }, fresh, broken);
    const mixed = { money: 5, owned: 7, upgrades: { cushion: 99 }, shift: { d: '2026-12-25' } },
      loaded = loadSave({ [SAVE_KEY]: JSON.stringify(mixed) });
    assert.deepStrictEqual([loaded.money, loaded.upgrades.cushion, loaded.shift], [5, 10, null]);
  },
  'Waffen: Bürostuhl und Rundmail werden erst nach ihrer Aufgabe angeboten'() {
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    /* Alles, was in 150 Angeboten vorkommt */
    const offered = (achievements, shift) => {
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
  'Waffen: 300 Gegner in einer Runde und das besiegte Meeting schalten sie frei'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', achievements: [] });
    test.reset();
    const defeat = (k) => hit(spawn(k, 900, 900), 1e9);
    for (let i = 0; i < 299; i++) defeat('note');
    assert.deepStrictEqual(test.S.achievements, []);
    defeat('note');
    assert.deepStrictEqual(test.S.achievements, ['crowd']);
    defeat('meeting');
    assert.deepStrictEqual(test.S.achievements, ['crowd', 'meeting']);
  },
  'Bosse: Serverschrank und Hacker zählen für dieselben Erfolge wie Drucker und Meeting'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'server', achievements: [] });
    test.reset();
    const cabinet = spawn('cabinet', 900, 900);
    test.s.p.hits++;
    hit(cabinet, 1e9);
    assert.deepStrictEqual(test.S.achievements, ['paperjam']);
    hit(spawn('cabinet', 900, 900), 1e9);
    assert.deepStrictEqual(test.S.achievements, ['paperjam', 'paperless']);
    hit(spawn('hacker', 900, 900), 1e9);
    assert.deepStrictEqual(test.S.achievements, ['paperjam', 'paperless', 'meeting']);
  },
  'Serverschrank: Seine Kabel warnen erst und treffen dann, besiegt schaltet er sie ab'() {
    const { p, boss } = fight('cabinet');
    boss.v = 0;
    /* Die Spielfigur steht genau auf dem Kabel, das auf sie zielt. */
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
  'Hacker: Er kündigt die vertauschte Steuerung an, sie gilt auch für den Finger und endet von selbst'() {
    const { p, boss } = fight('hacker');
    boss.n = 1;
    game.stick = { dx: 1, dy: 0 };
    /* Läuft die Figur mit dem Finger nach rechts? */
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
    /* besiegt gibt er die Steuerung sofort zurück */
    boss.n = 1;
    boss.act = 0;
    while (right());
    hit(boss, 1e9);
    assert(right());
    game.stick = null;
  },
  'Hacker: Er taucht erst nach der Ankündigung auf, und zwar genau dort'() {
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
  'Ausweichrolle: Sie führt unverwundbar aus einer Umzingelung und lädt danach'() {
    const { ROLL } = DAYS;
    startAs('hero', { upgrades: {} });
    const { p } = game,
      heading = () => [0, 1];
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
    assert(Math.abs(p.x - x) < 1 && Math.abs(way - ROLL.way) < 25, `${way} Pixel gerollt`);
    /* Beim Laden passiert nichts, danach geht es wieder */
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
  'Ausweichrolle: Im Stehen geht es in die letzte Laufrichtung, Möbel halten sie auf'() {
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
  'Ausweichrolle: Zum Ausgleich halten Gegner mehr aus, Bosse nicht, auch in der täglichen Schicht'() {
    const { ROLL } = DAYS;
    for (const shift of [undefined, day(2026, 12, 30), day(2027, 1, 5)]) {
      startAs('hero', { upgrades: {}, achievements: ['crowd', 'meeting'] }, shift);
      const { hp } = game.day,
        foe = spawn('note', 900, 900).mh / FOE.note.hp;
      test.roll();
      assert(game.p.rollStart);
      assert(Math.abs(foe - hp * ROLL.foeHp[game.place]) < 1e-9);
      /* Bosse bleiben bei ihren vollen Tausendern */
      assert.strictEqual(spawn('manager', 900, 900).mh / FOE.manager.hp, hp);
    }
  },
  'Einarbeitungszeit: Gegner halten je gesperrter Waffe weniger aus, außer in der täglichen Schicht'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office' });
    const health = (achievements, shift) => {
      test.S.achievements = achievements;
      test.reset(shift);
      return spawn('manager', 900, 900).mh / DAYS.DAY_TYPES[shift?.day ?? 0].hp;
    };
    const full = health(['crowd', 'meeting']),
      part = (n) => full * (1 - n * DAYS.TRAINING.relief);
    assert.strictEqual(health(['crowd']), part(1));
    assert.strictEqual(health([]), part(2));
    assert(part(2) > 0 && part(2) < full);
    assert.strictEqual(health([], day(2027, 3, 3)), full);
  },
  'Waffen: Den Schaumstoffblaster gibt es für 500 Gegner in einer Minute'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office' });
    /* Erledigt die Gegner gleichmäßig über so viele Sekunden verteilt */
    const earned = (seconds, before = ['crowd', 'manager']) => {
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
    /* erst nach dem ersten Sieg */
    assert.strictEqual(earned(59, ['crowd']), false);
    for (const { achievements } of [LANGUAGES.de, LANGUAGES.en])
      assert(achievements.rush.text.includes(RUSH_KILLS));
  },
  'Schaumstoffblaster: Er schießt in Laufrichtung, und die Pfeile prallen auf andere Gegner ab'() {
    Object.assign(test.S, { character: 'student', day: 0, place: 'office', upgrades: {} });
    /* Ein Gegner rechts und einer schräg dahinter, neben der Schusslinie. Liefert, wer getroffen wurde. */
    const struck = (direction) => {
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
  'Schaumstoff-Minigun: Liegende Pfeile bremsen Gegner'() {
    Object.assign(test.S, { character: 'student', day: 0, place: 'office', upgrades: {} });
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    test.reset();
    test.s.p.w.blaster = 6;
    for (let i = 0; i < 40; i++) test.update(1 / 30);
    assert(test.litter.length > 0);
    const { x, y } = test.litter.at(-1),
      e = spawn('binder', x, y);
    test.update(1 / 30);
    assert(e.slow > 0);
  },
  'Ersatzmagazin: Der Blaster schießt auf jeder Stufe einmal mehr, Tacker und Gummiband auf jeder zweiten'() {
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    /* Zählt, was die Waffe in einer Salve abfeuert */
    const count = (weapon, magazine) => {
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
    ])
      assert.deepStrictEqual(
        [1, 2, 3].map((level) => count(weapon, level) - count(weapon, 0)),
        extra,
        weapon,
      );
  },
  'Aktenkoffer: Er kehrt zurück und trifft auf beiden Wegen'() {
    const p = startAs('salesrep'),
      e = spawn('manager', 130, 0);
    e.v = 0;
    p.inv = 1e6;
    let hits = 0,
      hp = e.hp,
      farthest = 0;
    while (!test.cases.length) step();
    /* nur diesen einen Wurf beobachten */
    p.cd.briefcase = 1e6;
    while (test.cases.length) {
      step();
      if (e.hp < hp) hits++;
      hp = e.hp;
      if (test.cases.length) farthest = Math.max(farthest, test.cases[0].x);
    }
    assert.strictEqual(hits, 2);
    assert(Math.abs(farthest - WEAPONS.WEAP.briefcase.s[0][3]) < 25, farthest);
  },
  'Rollkoffer: Er zieht Gegner von der Spielfigur weg, aber nie zu ihr hin, und Bosse gar nicht'() {
    /* Wie weit ist ein Gegner nach Hinweg und Rückweg von der Spielfigur entfernt? */
    const dragged = (k) => {
      const p = startAs('salesrep');
      p.w.briefcase = 6;
      p.inv = 1e6;
      const e = spawn(k, 90, 0);
      e.v = 0;
      e.hp = e.mh = 1e6;
      while (!test.cases.length) step();
      p.cd.briefcase = 1e6;
      while (!test.cases[0].back) step();
      e.kx = e.ky = 0;
      const out = e.x;
      while (test.cases.length) step();
      return [out, e.x];
    };
    const [out, home] = dragged('binder');
    assert(out > 200, out);
    assert(home >= out - 5, home);
    assert(dragged('manager')[0] < 110);
  },
  'Aktenwagen: Er macht Geschosse größer'() {
    const radius = (filecart) => {
      startAs('hero').p = { filecart };
      spawn('manager', 420, 0).v = 0;
      while (!test.shots.length) step();
      return test.shots[0].r;
    };
    assert.strictEqual(radius(5), radius(0) * 1.5);
  },
  'Waffen: Den Aktenkoffer gibt es für einen Sieg über den Chef ohne Krankenschein'() {
    const earned = (upgrades, used, place = 'office', win = true) => {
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
  'Außendienstler: Er trägt fünf Waffen und drei Ausstattungen, alle anderen vier und vier'() {
    const achievements = Object.keys(CAREER.ACHIEVEMENTS);
    /* Nimmt so lange Neues, bis nichts Neues mehr angeboten wird */
    const carried = (character, shift) => {
      const p = startAs(character, { achievements: [...achievements] }, shift);
      for (let i = 0; i < 250; i++) {
        p.xp = p.need;
        p.inv = 1e6;
        step();
        test.choose(
          Math.max(
            0,
            test.deal.findIndex((o) => !o.x && !p.w[o.k] && !p.p[o.k]),
          ),
        );
      }
      return [p.w, p.p].map((o) => Object.keys(o).length);
    };
    assert.deepStrictEqual(carried('hero'), [4, 4]);
    assert.deepStrictEqual(carried('salesrep'), [5, 3]);
    const shift = { ...day(2027, 3, 3), character: 'salesrep' };
    assert.deepStrictEqual(carried('hero', shift), [5, 3]);
    assert.deepStrictEqual(
      traits('salesrep').map((o) => [o.text, o.good]),
      [
        ['+1 Waffenplatz', true],
        ['−1 Ausstattungsplatz', false],
      ],
    );
  },
  'Beförderungsrunde: Der Außendienstler muss nur so viele Waffen befördern, wie er kann'() {
    const settled = (character, promoted) => {
      const p = startAs(character, { money: 1000, goal: { k: 'promotions', stake: 100 } });
      Object.keys(WEAPONS.WEAP)
        .slice(0, promoted)
        .forEach((k) => (p.w[k] = 6));
      test.finish(true);
      return game.goal.status;
    };
    assert.strictEqual(settled('hero', 3), 'failed');
    assert.strictEqual(settled('hero', 4), 'done');
    assert.strictEqual(settled('salesrep', 2), 'failed');
    assert.strictEqual(settled('salesrep', 3), 'done');
    assert(goalText('promotions', CAREER.CHARACTERS.salesrep).includes('3'));
    assert(goalText('promotions', CAREER.CHARACTERS.hero).includes('4'));
  },
  'Tägliche Schicht: Alle Waffen kommen vor, auch gesperrte'() {
    const all = [WEAPONS.WEAP, WEAPONS.PASS].flatMap(Object.keys);
    const idle = () => [0, 0];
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
    /* Die eigene Startwaffe wird als höhere Stufe angeboten, zählt also auch */
    assert.deepStrictEqual([...found].sort(), all.sort());
  },
  'Kleine Boni: Sie kommen erst, wenn Waffen und Ausstattung voll sind, und stapeln sich'() {
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    Object.assign(test.S, { character: 'hero', day: 0, place: 'office', upgrades: {} });
    test.S.achievements = [];
    const EXTRAS = Object.keys(WEAPONS.EXTRAS),
      weapons = ['stapler', 'mugs', 'punch', 'spill'];
    /* Alles befördert und voll, nur einem Stück Ausstattung fehlen noch Stufen */
    const full = (missing, shift) => {
      test.reset(shift);
      const { p } = game;
      p.w = Object.fromEntries(weapons.map((k) => [k, 6]));
      p.p = Object.fromEntries(weapons.map((k) => [WEAPONS.WEAP[k].mate, 5]));
      p.p.fruit -= missing;
      return p;
    };
    const levelUp = () => {
      game.p.xp = game.p.need;
      test.update(1 / 30);
      assert.strictEqual(game.state, 'level');
      return test.deal.map((o) => o.k);
    };
    const pick = (k) => {
      for (let i = 0; i < 200; i++) {
        const found = levelUp().indexOf(k);
        test.choose(Math.max(found, 0));
        if (found >= 0) return;
      }
      assert.fail(k + ' kam nie vor');
    };

    test.reset();
    assert(!levelUp().some((k) => EXTRAS.includes(k)), 'Boni schon am Anfang');

    full(1);
    const last = levelUp();
    assert.strictEqual(last[0], 'fruit');
    assert(EXTRAS.includes(last[1]));
    assert.strictEqual(last[2], 'bread');

    for (let i = 0; i < 20; i++) {
      full(0);
      const [first, second, third] = levelUp();
      assert(EXTRAS.includes(first) && EXTRAS.includes(second) && first !== second);
      assert.strictEqual(third, 'bread');
    }

    const p = full(0),
      damage = mulD(),
      health = p.mh;
    for (const k of EXTRAS) for (let i = 0; i < 8; i++) pick(k);
    for (const k of EXTRAS) assert(p.extras[k] >= 8);
    assert(Math.abs(mulD() / damage - 1 - p.extras.praise * 0.02) < 1e-9);
    assert.strictEqual(p.mh, health + p.extras.cookie * 5);
    /* Sie belegen keinen Platz und gelten nur für diese Runde */
    assert.strictEqual(Object.keys(p.p).length, 4);
    test.reset();
    assert.deepStrictEqual(game.p.extras, {});

    /* Tempo */
    const distance = (extras) => {
      const right = () => [1, 0];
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

    /* In der täglichen Schicht für alle gleich */
    const daily = (shift) => (full(0, shift), levelUp());
    assert.strictEqual(daily(day(2027, 3, 3)).length, 3);
    assert.deepStrictEqual(daily(day(2027, 3, 3)), daily(day(2027, 3, 3)));
  },
  'Tägliche Schicht: gleiches Datum, gleiche Bedingungen'() {
    assert.deepStrictEqual(day(2027, 3, 3), day(2027, 3, 3));
  },
  'Tägliche Schicht: Montag und Quartalsende werden erkannt'() {
    assert.strictEqual(day(2027, 1, 4).day, 1);
    assert.strictEqual(day(2027, 1, 5).day, 0);
    for (const [m, t] of [
      [3, 31],
      [6, 30],
      [9, 30],
      [12, 31],
    ])
      assert.strictEqual(day(2027, m, t).day, 2);
  },
  'Tägliche Schicht: gleiche Upgrade-Angebote am selben Tag, andere am nächsten'() {
    assert.strictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 3)));
    assert.notStrictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 4)));
  },
  'Tägliche Schicht: Alle Figuren kommen vor'() {
    const figures = new Set(Array.from({ length: 365 }, (_, i) => day(2027, 1, i + 1).character));
    assert.deepStrictEqual([...figures].sort(), Object.keys(CAREER.CHARACTERS).sort());
  },
  'Tägliche Schicht: Serverraum und Kantine kommen an je etwa jedem vierten Tag vor'() {
    const share = { office: 0, server: 0, canteen: 0 };
    for (let i = 0; i < 365; i++) share[day(2027, 1, i + 1).place] += 1 / 365;
    assert(Math.abs(share.office - 0.5) < 0.08);
    assert(Math.abs(share.server - 0.25) < 0.08);
    assert(Math.abs(share.canteen - 0.25) < 0.08);
  },
  'Figuren: Zu jeder Waffe gehört genau eine Figur, alle außer der ersten haben eine Aufgabe'() {
    const list = Object.values(CAREER.CHARACTERS);
    assert.deepStrictEqual(list.map((o) => o.w).sort(), Object.keys(WEAPONS.WEAP).sort());
    for (const o of list.slice(1)) assert(LANGUAGES.de.office.tasks[o.unlock], o.w);
  },
  'Figuren: Freigeschaltet wird durch Aufgaben mit der Startwaffe'() {
    /* Spielt mit einer beförderten Waffe und liefert die neuen Figuren nach Beförderung und nach dem Ende */
    const unlocked = (weapon, win, achievements = [], shift) => {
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
  'Figuren: Wer mit einer Waffe von Anfang an startet, braucht nur eine Beförderung und steht vorn'() {
    const list = Object.values(CAREER.CHARACTERS).slice(1),
      tasks = list.map((o) => (WEAPONS.WEAP[o.w].requires ? 'win' : 'promote'));
    assert.deepStrictEqual(
      list.map((o) => o.unlock),
      tasks,
    );
    assert.deepStrictEqual(tasks, [...tasks].sort());
  },
  'Figuren: Gesperrte lassen sich im Personalbüro nicht auswählen, auch nicht mit viel Geld'() {
    const people = document.getElementById('people'),
      disabled = (k) =>
        / disabled /.test(
          people.innerHTML.match(new RegExp(`<button id="character-${k}"[^>]*>`))[0],
        );
    Object.assign(test.S, { money: 1e6, owned: ['hero', 'lead'], character: 'hero' });
    test.office();
    for (const k in CAREER.CHARACTERS)
      assert.strictEqual(disabled(k), !test.S.owned.includes(k), k);
  },
  'Figuren: Boni und Mali stehen mit Vorzeichen in beiden Sprachen da'() {
    const list = (k) => traits(k).map((o) => (o.good ? 'gut ' : 'schlecht ') + o.text);
    assert.deepStrictEqual(list('hero'), []);
    assert.deepStrictEqual(list('it'), ['schlecht −15 Leben', 'gut −14 % Ladezeit']);
    assert(list('intern').includes('gut +18 % Geschwindigkeit'));
    try {
      setLanguage('en');
      assert(list('barista').includes('gut +0.8 health per second'));
    } finally {
      setLanguage('de');
    }
  },
  'Seitenleiste: Boni aus Figur, Shop, Ausstattung und kleinen Boni zählen zusammen'() {
    const list = () => currentBonuses().map((o) => (o.good ? 'gut ' : 'schlecht ') + o.text);
    Object.assign(test.S, { day: 0, place: 'office', character: 'hero', upgrades: {} });
    test.reset();
    assert.deepStrictEqual(list(), []);
    Object.assign(test.S, { character: 'it', upgrades: { glasses: 2, council: 2, sicknote: 1 } });
    test.reset();
    const { p } = test.s;
    p.p = { tiepin: 1, caffeine: 1, magazine: 3 };
    p.extras = { praise: 1 };
    assert.deepStrictEqual(list(), [
      'schlecht −15 Leben',
      'gut +19 % Schaden',
      'gut −21 % Ladezeit',
      'gut +3 Schuss (Blaster)',
      'gut +2 Schuss (Tacker, Gummiband)',
      'gut +2 Mal neu mischen',
      'gut Krankenschein',
    ]);
    /* Jedes Upgrade steht darin, außer denen, die nur den Anfang der Runde ändern */
    for (const k in CAREER.UPGRADES) {
      Object.assign(test.S, { character: 'hero', upgrades: { [k]: 1 } });
      test.reset();
      assert.strictEqual(list().length, ['regular', 'flextime'].includes(k) ? 0 : 1, k);
    }
    Object.assign(test.S, { character: 'salesrep', upgrades: {} });
    test.reset();
    assert.deepStrictEqual(list(), ['gut +1 Waffenplatz', 'schlecht −1 Ausstattungsplatz']);
  },
  'Seitenleiste: Jede Waffe und Ausstattung ist auf jeder Stufe in beiden Sprachen erklärt'() {
    Object.assign(test.S, { character: 'hero', upgrades: {} });
    test.reset();
    const { p } = test.s;
    try {
      for (const language in LANGUAGES) {
        setLanguage(language);
        for (const k in WEAPONS.WEAP)
          for (let level = 1; level <= 6; level++) {
            p.w = { [k]: level };
            assert.doesNotMatch(explain(k), /undefined|NaN|null/, `${language} ${k} ${level}`);
          }
        for (const k in WEAPONS.PASS)
          for (let level = 1; level <= 5; level++) {
            p.p = { [k]: level };
            const text = explain(k);
            assert.doesNotMatch(text, /undefined|NaN|null/, `${language} ${k} ${level}`);
            assert.match(text, /<li class="good">/, `${language} ${k} ohne Wirkung`);
          }
      }
    } finally {
      setLanguage('de');
    }
    /* mit den Boni, die gerade gelten: 10 Schaden und 24 % mehr, zwei Klammern und eine dazu */
    p.w = { stapler: 2 };
    p.p = { tiepin: 2, magazine: 1 };
    assert.match(explain('stapler'), /Schaden pro Treffer: 12<.*Anzahl: 3</);
    assert.match(explain('tiepin'), /\+24 % Schaden/);
    p.w = { spill: 1, mail: 1 };
    assert.match(explain('spill'), /Schaden pro Sekunde: 22<.*Anzahl: 1</);
    assert.match(explain('mail'), /Schaden pro Treffer: 17</);
    assert.doesNotMatch(explain('mail'), /Anzahl/);
  },
  'Levelaufstieg: Jede Stufe nennt genau, was sich an der Waffe ändert'() {
    const list = (k, level) =>
      weaponChanges(k, level).map((o) => (o.good ? 'gut ' : 'schlecht ') + o.text);
    try {
      for (const language in LANGUAGES) {
        setLanguage(language);
        for (const k in WEAPONS.WEAP)
          for (let level = 1; level <= 5; level++) {
            const text = list(k, level).join();
            assert.match(text, /gut /, `${language} ${k} ${level}`);
            assert.doesNotMatch(text, /undefined|NaN|null/, `${language} ${k} ${level}`);
          }
        /* Die Texte der Ausstattung nennen dieselben Prozente, die auch gelten */
        for (const [k, { gives }] of Object.entries(WEAPONS.PASS))
          for (const n of Object.values(gives))
            if (Math.abs(n) > 1)
              assert.match(LANGUAGES[language].gear[k].text, new RegExp(`\\b${Math.abs(n)}\\b`), k);
      }
    } finally {
      setLanguage('de');
    }
    /* Schaden 10 auf 14, Pause 0,66 auf 0,6 Sekunden, dazu ein Durchschlag */
    assert.deepStrictEqual(list('stapler', 2), [
      'gut +40 % Schaden',
      'gut −9 % Ladezeit',
      'gut +1 Treffer je Geschoss',
    ]);
    assert.deepStrictEqual(list('mugs', 1).slice(0, 2), ['gut +1 Tasse', 'gut +10 % Schaden']);
    assert.deepStrictEqual(list('blaster', 5)[0], 'schlecht −1 Pfeil');
  },
  'Figuren: Neue Figuren werden gespeichert und wieder geladen'() {
    const all = Object.keys(CAREER.CHARACTERS),
      saved = { ...SAVE, owned: all, winners: all, character: 'gardener' };
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: JSON.stringify(saved) }), saved);
  },
  'Figuren: Eigenheiten wirken in der Runde'() {
    Object.assign(test.S, { day: 0, place: 'office', achievements: [], upgrades: {} });
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    /* Heilung und Erfahrung in einem Zeitschritt, Schaden eines Treffers, Mischen und Gehalt */
    const measure = (character) => {
      test.S.character = character;
      test.reset();
      const p = test.s.p,
        r = { rolls: test.rolls };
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
    assert.strictEqual(measure('accountant').pay, hero.pay * 1.25);
  },
  'Erfolge: „Teamgeist“ braucht die ersten vier Figuren, „Betriebsausflug“ alle'() {
    const win = (character, winners) => {
      Object.assign(test.S, { character, day: 0, place: 'office', winners, achievements: [] });
      test.reset();
      test.finish(true);
      return ['team', 'allstaff'].filter((k) => test.S.achievements.includes(k));
    };
    const all = Object.keys(CAREER.CHARACTERS);
    assert.deepStrictEqual(win('it', ['hero', 'intern', 'janitor']), ['team']);
    assert.deepStrictEqual(win('barista', ['hero', 'intern', 'janitor']), []);
    assert.deepStrictEqual(win(all.at(-1), all.slice(0, -1)), ['team', 'allstaff']);
    assert.deepStrictEqual(win(all.at(-1), all.slice(0, -2)), ['team']);
    /* wer den Erfolg schon mit weniger Figuren geschafft hat, behält ihn */
    const saved = JSON.stringify({ achievements: ['allstaff'], winners: ['hero'] });
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: saved }).achievements, ['allstaff']);
  },
  'Shop-Käufe wirken im normalen Tag, aber nicht in der täglichen Schicht'() {
    assert(maxHealth({ cushion: 10 }) === maxHealth({}) + 40);
    assert.strictEqual(maxHealth({ cushion: 5 }, day(2027, 3, 3)), maxHealth({}, day(2027, 3, 3)));
  },
  'Shop: Thermoskanne, Namensschild, Fortbildung und Kündigungsschutz wirken je Stufe'() {
    /* Heilung, Erfahrung, Sammelweite und Pause nach einem Treffer */
    const measure = (upgrades) => {
      const p = startIdle();
      test.S.upgrades = upgrades;
      p.hp = 100;
      test.update(0.1);
      const heal = (p.hp - 100) / 0.1;
      const gem = (x) => ({ x, y: 0, v: 100, k: 'clip3', go: 0, t: 0 });
      game.gems = [gem(0)];
      test.update(0.001);
      const { xp } = p;
      let reach = 40;
      for (let go = 1; go; reach++) {
        game.gems = [gem(reach)];
        test.update(0.0001);
        ({ go } = game.gems[0]);
      }
      p.inv = 0;
      hurt(1);
      return { heal, xp, reach, pause: p.inv };
    };
    const without = measure({}),
      near = (a, b, tolerance = 0.01) => assert(Math.abs(a - b) < tolerance, `${a} statt ${b}`);
    for (const n of [1, 10]) {
      near(measure({ thermos: n }).heal, without.heal + 0.05 * n);
      near(measure({ course: n }).xp, without.xp * (1 + 0.006 * n));
      near(measure({ nametag: n }).reach, without.reach * (1 + 0.05 * n), 1.5);
      near(measure({ protection: n }).pause, without.pause + 0.01 * n, 0.001);
    }
  },
  'Shop: Mit Essensmarken heilen Butterbrot und Kuchen mehr, der Kuchen reicht gleich lang'() {
    const eat = (vouchers) => {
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
    assert(Math.abs(more[0] - bread * 1.3) < 0.01);
    assert(Math.abs(more[1] - 0.15 - (cake - 0.15) * 1.3) < 0.01);
    assert(Math.abs(more[2] - used) < 0.01);
  },
  'Shop: Stammplatz und Gleitzeit geben einen Vorsprung, aber nicht in der täglichen Schicht'() {
    startIdle();
    const start = (upgrades, shift) => {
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
  'Streichen: Gestrichenes kommt an diesem Tag nicht wieder, die anderen Karten bleiben'() {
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
    /* mehr als gekauft geht nicht */
    test.strike(1);
    assert.strictEqual(test.vetoes, 0);
    const banned = [...game.banned];
    assert.strictEqual(banned.length, 2);
    test.choose(0);
    for (let i = 0; i < 200; i++) {
      Object.assign(game.p, { w: { stapler: 1 }, p: {}, xp: 1, need: 1 });
      step();
      assert(!test.deal.some((o) => banned.includes(o.k)));
      test.choose(0);
    }
    /* am nächsten Tag ist alles wieder da */
    test.reset();
    assert.deepStrictEqual([test.vetoes, game.banned], [2, []]);
  },
  'Streichen: Einmal am Tag darf es jeder, in der täglichen Schicht zählt das Veto nicht'() {
    startIdle();
    const shift = day(2027, 3, 3);
    const strikes = (upgrades, d) => {
      test.S.upgrades = upgrades;
      test.reset(d);
      return test.vetoes;
    };
    assert.deepStrictEqual([strikes({}), strikes({ veto: 2 })], [1, 3]);
    assert.strictEqual(strikes({ veto: 2 }, shift), 1);
    /* wer dasselbe streicht, bekommt auch danach dieselben Angebote */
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
  'Streichen: Beförderung, kleine Boni und Butterbrot lassen sich nicht streichen'() {
    startIdle();
    test.S.upgrades = { veto: 2 };
    test.reset();
    /* nur noch die Beförderung ist übrig, der Rest ist voll */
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
  'Statistik: Jede Runde zählt einmal, Überstunden ändern daran nichts'() {
    test.S.rounds = [];
    startAs('intern', { place: 'server', day: 1, upgrades: { cushion: 5, glasses: 4 } });
    test.finish(true);
    test.finish(false);
    const p = startAs('hero');
    p.hp = 0;
    test.finish(false);
    assert.deepStrictEqual(loadSave({ [SAVE_KEY]: storage[SAVE_KEY] }).rounds, [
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
  'Statistik: Abbrechen gilt als Niederlage, aber nicht kurz nach dem Start'() {
    test.S.rounds = [];
    startAs('hero');
    game.T = MIN_TIME - 1;
    test.finish(false);
    assert.strictEqual(test.S.rounds.length, 0);
    /* wer so früh verliert, hat aber verloren */
    startAs('hero').hp = 0;
    test.finish(false);
    startAs('hero');
    game.T = MIN_TIME;
    test.finish(false);
    assert.deepStrictEqual(statistics().total, { rounds: 2, wins: 0 });
  },
  'Statistik: Die tägliche Schicht zählt extra und ohne Upgrades'() {
    test.S.rounds = [];
    startAs('hero', { upgrades: { cushion: 5 } }, test.dailyShift(new Date(2026, 11, 26)));
    test.finish(true);
    const { total, daily, places } = statistics();
    assert.deepStrictEqual([total.rounds, daily, places], [0, { rounds: 1, wins: 1 }, []]);
    assert.strictEqual(test.S.rounds[0].upgrades, 0);
  },
  'Statistik: Unbekannte Einträge fallen beim Laden weg, die ältesten Runden auch'() {
    const good = {
        character: 'it',
        place: 'office',
        day: 2,
        stress: 4,
        upgrades: 3,
        won: true,
        daily: false,
      },
      load = (rounds) => loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, rounds }) });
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
    assert.strictEqual(test.S.rounds.at(-1).character, 'hero');
    test.S.rounds = [];
  },
  'Stress: A win unlocks the next level on this floor only, up to the last one'() {
    const { S } = test,
      win = (place, stress, shift) => {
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
    assert.deepStrictEqual([S.stress, currentStress()], [5, 0]);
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
  'Stress: Each level adds its drawback, keeps the previous ones and pays more'() {
    const at = (stress) => {
      const p = startAs('hero', { stress, maxStress: { office: 5 }, money: 0 });
      p.w = {};
      p.hp = 50;
      step();
      const heal = p.hp - 50;
      p.hp = 100;
      p.inv = 0;
      hurt(10);
      const damage = 100 - p.hp;
      test.roll();
      step();
      const note = spawn('note', 900, 900).hp,
        boss = spawn('printer', 900, 900).hp;
      const wait = p.rollWait;
      game.T = 480;
      game.kills = 0;
      test.finish(true);
      return { heal, damage, wait, note, boss, money: game.paid };
    };
    const base = at(0),
      close = (a, b) => assert(Math.abs(a - b) < 1e-6 * Math.max(1, b), `${a} statt ${b}`);
    const [coffee, pressure, chair, , crunch] = DAYS.STRESS;
    for (let n = 1; n <= 5; n++) {
      const now = at(n);
      close(now.heal, base.heal * coffee.heal);
      close(now.damage, base.damage * (n >= 2 ? pressure.dm : 1));
      close(now.wait, base.wait * (n >= 3 ? chair.roll : 1));
      close(now.note, base.note * (n >= 5 ? crunch.hp : 1));
      close(now.boss, base.boss);
      assert(Math.abs(now.money - base.money * (1 + n * DAYS.STRESS_PAY)) <= 1, 'pay ' + n);
      assert(drawback(n));
    }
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
          hit(extra, 1e9);
          assert.strictEqual(game.won, false);
          assert(game.boss && !game.boss.dead);
          const main = game.boss.board?.members || [game.boss];
          for (const e of [...main]) hit(e, 1e9);
          for (const e of [...main]) if (!e.dead) hit(e, 1e9);
          assert.strictEqual(game.won, true);
        }
    Object.assign(test.S, { stress: 0, maxStress: {} });
  },
  'Zielvereinbarung: Der Einsatz ist beim Start weg und kommt nur nach einem Sieg doppelt zurück'() {
    const { S } = test;
    /* Der Lohn stört die Rechnung, deshalb zählt nur der Unterschied zur gleichen Runde ohne Ziel */
    const money = (goal, win) => {
      Object.assign(S, { money: 1000, goal });
      startIdle();
      const start = S.money;
      assert.strictEqual(S.goal, null);
      test.finish(win);
      return [start, S.money];
    };
    const [, lost] = money(null, false),
      [, won] = money(null, true);
    const goal = { k: 'weapons', stake: 250 };
    assert.deepStrictEqual(money(goal, false), [750, lost - 250]);
    assert.deepStrictEqual(money(goal, true), [750, won + 250]);

    /* Überstunden rechnen nicht noch einmal ab und können nichts mehr verderben */
    test.finish(false);
    assert.strictEqual(S.money, won + 250);
    /* nur für einen Tag vereinbart */
    startIdle();
    assert.strictEqual(game.goal, null);

    S.maxDay = 0;
    /* Der Einsatz ist schon gespeichert, wenn die Seite mitten in der Runde neu lädt */
    Object.assign(S, { money: 1000, goal });
    startIdle();
    const reloaded = loadCareer();
    assert.deepStrictEqual([reloaded.money, reloaded.goal], [750, null]);
  },
  'Zielvereinbarung: Jedes Ziel lässt sich schaffen und verfehlen'() {
    const { S } = test;
    const outcome = (k, change) => {
      Object.assign(S, { money: 1000, goal: { k, stake: 100 } });
      const p = startIdle();
      change(p);
      test.update(1 / 30);
      test.finish(true);
      return game.goal.status;
    };
    const many = (n, level) =>
      Object.fromEntries(
        Object.keys(WEAPONS.WEAP)
          .slice(0, n)
          .map((k) => [k, level]),
      );
    const { limit } = GOALS.early;
    for (const [k, reach, miss] of [
      ['weapons', (p) => (p.w = many(2, 1)), (p) => (p.w = many(3, 1))],
      ['gear', (p) => (p.p = { fruit: 5 }), (p) => (p.p = { fruit: 1, magnet: 1 })],
      ['health', (p) => (p.hp = p.mh * 0.71), (p) => (p.hp = p.mh * 0.69)],
      ['early', () => (game.T = limit - 1), () => (game.T = limit)],
      ['promotions', (p) => (p.w = many(4, 6)), (p) => (p.w = many(3, 6))],
    ]) {
      assert.strictEqual(outcome(k, reach), 'done', k);
      assert.strictEqual(outcome(k, miss), 'failed', k);
    }
    assert.strictEqual(Object.keys(GOALS).length, 5);
  },
  'Zielvereinbarung: Einmal verfehlt bleibt verfehlt, nach dem letzten Boss kann nichts mehr schiefgehen'() {
    const { S } = test;
    for (const won of [false, true]) {
      Object.assign(S, { money: 1000, goal: { k: 'health', stake: 100 } });
      const p = startIdle();
      game.won = won;
      p.hp = 10;
      test.update(1 / 30);
      p.hp = p.mh;
      test.finish(true);
      assert.strictEqual(game.goal.status, won ? 'done' : 'failed');
    }
  },
  'Zielvereinbarung: Die tägliche Schicht und zu wenig Geld kosten keinen Einsatz'() {
    const { S } = test,
      goal = { k: 'early', stake: 500 };
    Object.assign(S, { money: 600, goal });
    test.reset(day(2027, 3, 3));
    assert.deepStrictEqual([S.money, S.goal, game.goal], [600, goal, null]);
    S.money = 499;
    startIdle();
    assert.deepStrictEqual([S.money, game.goal], [499, null]);

    const load = (goal) => loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, goal }) }).goal;
    assert.deepStrictEqual(load(goal), goal);
    for (const bad of [{ k: 'toString', stake: 100 }, { k: 'early', stake: -100 }, 'early'])
      assert.strictEqual(load(bad), null);
    assert(STAKES.every((n) => load({ k: 'early', stake: n })));
  },
  'Neue Gegner: Dieb und Kopierer erscheinen einzeln und mit Pause, sonst kommt eine Haftnotiz'() {
    startIdle();
    for (const k of ['thief', 'copier']) {
      const first = spawn(k, 900, 900);
      assert.strictEqual(first.k, k);
      assert.strictEqual(spawn(k, 900, 900).k, 'note');
      hit(first, 1e9);
      assert.strictEqual(spawn(k, 900, 900).k, 'note');
      game.T += FOE[k].pause;
      assert.strictEqual(spawn(k, 900, 900).k, k);
    }
  },
  'Stockwerke: Jeder Gegner aus dem Büro hat dort einen Vertreter mit gleichen Werten'() {
    const people = ['consultant', 'chatterbox', 'sneezer', 'micromanager'];
    for (const [place, ...thieves] of [
      ['server', 'octopus', 'error'],
      ['canteen', 'cutlery', 'pea'],
    ]) {
      startIdle();
      game.place = place;
      for (const k of new Set([...DAYS.DAY.flat(), 'mini'])) {
        const seen = new Set();
        for (let i = 0; i < 80; i++) {
          game.lastSpawn = {};
          game.foes = [];
          seen.add(spawn(k, 900, 900).k);
        }
        assert.strictEqual(seen.has(k), people.includes(k), k);
        for (const id of seen) if (id !== 'virus') assert.strictEqual(FOE[id].like || id, k);
      }
      /* auch wer für einen zweiten Dieb einspringt */
      game.lastSpawn = {};
      game.foes = [];
      assert.deepStrictEqual(
        [1, 2].map(() => spawn('thief', 900, 900).k),
        thieves,
      );
    }
  },
  'Kantine: Torte und Speiseplan zerfallen in Eigenes, die Terrine hinterlässt Suppe'() {
    startIdle();
    game.place = 'canteen';
    const kinds = (list) => [...new Set(list.map((o) => o.k))];
    hit(spawn('menu', 600, 0), 1e9);
    assert.deepStrictEqual(kinds(game.bad), ['price']);
    hit(spawn('gateau', 600, 0), 1e9);
    assert.deepStrictEqual(kinds(game.foes.filter((e) => !e.dead)), ['slice']);
    assert.strictEqual(game.soup.length, 0);
    hit(spawn('tureen', 600, 0), 1e9);
    const [q] = game.soup;
    assert.deepStrictEqual([q.x, q.y, q.r, q.water], [600, 0, FOE.tureen.spill, false]);
    run(5.1);
    assert.strictEqual(game.soup.length, 0);
  },
  'Serverraum: Vertreter verhalten sich wie das Original'() {
    startIdle();
    const kinds = (list) => [...new Set(list.map((o) => o.k))];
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
  'Virus-Mail: Sie bleibt liegen, zündet in der Nähe und trifft alle ringsum'() {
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
    /* wer stehen bleibt, wird getroffen, andere Gegner auch */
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
    /* wer wegläuft oder sie vorher erledigt, nicht */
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
  'Dieb: Er sammelt Erfahrung ein, flieht damit und gibt sie besiegt doppelt zurück'() {
    const p = startIdle();
    const e = spawn('thief', 300, 0);
    for (let i = 0; i < 12; i++)
      game.gems.push({ x: 330 + i * 5, y: 0, v: 3, k: 'clip2', go: 0, t: 0 });
    run(3);
    assert.strictEqual(e.loot.length, THEFT.max);
    assert.strictEqual(game.gems.length, 12 - THEFT.max);
    /* so nah am Spieler, dass er flieht: langsamer als der Spieler, selbst wenn er angetrieben wird */
    Object.assign(e, { x: 100, y: 0, haste: 1 });
    run(0.5);
    assert(e.x > 110, 'flieht nicht');
    assert(e.x - 100 < p.v * 0.5, 'zu schnell');
    game.gems = [];
    hit(e, 1e9);
    const back = game.gems.filter((q) => q.safe);
    assert.deepStrictEqual(
      back.map((q) => q.v),
      Array(THEFT.max).fill(3 * THEFT.back),
    );
    /* der nächste Dieb lässt die Rückgabe liegen */
    game.gems = back;
    game.T += FOE.thief.pause;
    const next = spawn('thief', back[0].x + 5, back[0].y);
    run(1);
    assert.strictEqual(next.loot.length, 0);
  },
  'Dieb: Auch ohne Verfolgung bleibt er mit der Beute in Reichweite'() {
    startIdle();
    const e = spawn('thief', 200, 0);
    e.loot = [1, 1];
    for (let i = 0; i < 40; i++) {
      run(1);
      assert(!e.dead && e.loot.length === 2);
      assert(Math.abs(e.x) < 900 && Math.abs(e.y) < 800, `nach ${i} s bei ${e.x}, ${e.y}`);
    }
  },
  'Kopierer: Kopien sind begrenzt, bringen nichts ein und verschwinden mit ihm'() {
    startIdle();
    const e = spawn('copier', 400, 0),
      copies = () => game.foes.filter((o) => o.by === e && !o.dead);
    const cal = spawn('cal', 420, 40);
    let most = 0;
    for (let i = 0; i < 60; i++) {
      /* das Original bleibt beim Kopierer stehen */
      Object.assign(cal, { x: 420, y: 40 });
      Object.assign(e, { x: 400, y: 0 });
      for (const o of copies()) Object.assign(o, { x: 420, y: 60 });
      run(1);
      most = Math.max(most, copies().length);
    }
    assert.strictEqual(most, COPY.max);
    assert(copies().every((o) => o.k === 'cal' && o.mh < cal.mh));
    /* auch die Splitter einer Kopie sind Kopien */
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
  'Erkältete Kollegin: Sie kündigt das Niesen an, die Wolke schadet der Spielfigur und anderen Gegnern'() {
    const p = startIdle();
    const e = spawn('sneezer', 100, 0),
      binder = spawn('binder', 0, 60),
      boss = spawn('printer', 40, -90);
    Object.assign(boss, { v: 0, act: 1e9 });
    e.act = 0;
    step();
    assert(e.inhale);
    const { x } = e;
    /* Wer der Ankündigung ausweicht, wird nicht getroffen, denn die Richtung steht fest */
    p.x = 0;
    p.y = 400;
    binder.v = 0;
    for (let i = 0; i < 40 && !game.clouds.length; i++) {
      assert(Math.abs(e.x - x) < 0.01, 'bleibt nicht stehen');
      step();
    }
    assert.strictEqual(game.clouds.length, 1);
    assert(Math.abs(game.clouds[0].x - (x - SNEEZE.ahead)) < 1);
    run(0.5);
    assert.strictEqual(p.hits, 0);
    assert(binder.hp < binder.mh);
    assert.deepStrictEqual([e.hp, boss.hp], [e.mh, boss.mh]);
    /* Wer hineinläuft, schon */
    game.foes = [];
    Object.assign(p, { x: game.clouds[0].x, y: game.clouds[0].y });
    step();
    assert.strictEqual(p.hits, 1);
    run(SNEEZE.last);
    assert.strictEqual(game.clouds.length, 0);
  },
  'Mikromanagerin: In ihrem Blick laden Waffen langsamer, daneben und bei Ereignissen nicht'() {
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
      near = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} statt ${b}`);
    near(loaded(), GAZE.reload);
    /* zwei bremsen nicht stärker als eine */
    const second = spawn('micromanager', -200, 0);
    near(loaded(), GAZE.reload);
    second.dead = 1;
    /* sie dreht sich nur langsam mit: Wer um sie herumläuft, entkommt dem Blick, wer stehen bleibt, nicht */
    Object.assign(p, { x: 200, y: 200 });
    run(0.2);
    near(loaded(), 1);
    for (let i = 0; i < 120; i++) loaded();
    near(loaded(), GAZE.reload);
    game.ev = { k: 'dark', t: 9, n: 9, beep: 0, hits: 0 };
    run(0.2);
    near(loaded(), 1);
    /* langsamer als die Spielfigur im üblichen Abstand */
    assert(GAZE.turn < p.v / 230);
  },
  'Neue Kollegen: Sie kommen in jedem Stockwerk vor, höchstens zwei von jeder Sorte'() {
    for (const place of Object.keys(DAYS.PLACES)) {
      startIdle();
      game.place = place;
      for (const k of ['sneezer', 'micromanager']) {
        assert(DAYS.DAY.some((kinds) => kinds.includes(k)));
        assert.deepStrictEqual([spawn(k).k, spawn(k).k], [k, k]);
        assert.notStrictEqual(spawn(k).k, k);
      }
    }
  },
  'Stromausfall: Bei jedem Gegner leuchten Augen innerhalb seiner Zeichnung'() {
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k in FOE) {
      const [w, h, paint] = ART[k];
      for (let frame = 0; frame <= STEPS; frame++) {
        const found = findEyes(() => posed(framePose(frame, true), (f) => paint(canvas, f)));
        assert(found.length >= 2, k);
        for (const { x, y, r } of found)
          assert(Math.abs(x) + r <= w / 2 && y + r <= 0 && y - r >= -h, k + ' ' + frame);
      }
      const shut = findEyes(() =>
        posed(framePose(frameAt(null, true), true), (f) => paint(canvas, f)),
      );
      assert(shut.length >= 2 && shut.every((o) => o.shut), k);
    }
  },
  'Movement: Walking runs through all frames, standing and reduced motion stay calm'() {
    const cycle = (shut) =>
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
    assert(closed > 300 && closed < 600, closed);
  },
  'Erfolge: Jeder zeigt seine Waffe oder ein eigenes Bild'() {
    const rewarded = Object.entries(CAREER.ACHIEVEMENTS).filter(([, o]) => !o.w);
    assert.deepStrictEqual(
      Object.keys(BADGES),
      rewarded.map(([k]) => k),
    );
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k in BADGES) BADGES[k](canvas);
  },
  'Outfits und Böden: Einmal bezahlt, danach frei wählbar, Böden je Stockwerk'() {
    const { S } = test;
    Object.assign(S, { money: 400, place: 'office', looks: { owned: [], outfit: '', floors: {} } });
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
    const looks = { owned: ['headband', 'chess'], outfit: 'headband' };
    looks.floors = { office: 'chess', server: 'chess' };
    assert.deepStrictEqual(S.looks, looks);
    S.place = 'office';

    /* nicht Gekauftes und Unbekanntes fällt beim Laden weg */
    const load = (looks) => loadSave({ [SAVE_KEY]: JSON.stringify({ ...SAVE, looks }) }).looks;
    assert.deepStrictEqual(load(looks), looks);
    assert.deepStrictEqual(
      load({
        owned: ['cape', 'gone'],
        outfit: 'crown',
        floors: { office: 'lawn', server: 'cape', gone: 'chess' },
      }),
      { owned: ['cape'], outfit: '', floors: {} },
    );
    S.looks = { owned: [], outfit: '', floors: {} };
  },
  'Outfits und Böden: Sie ändern die Werte der Figur nicht'() {
    const { S } = test,
      start = () => {
        test.reset();
        return JSON.stringify(game.p);
      };
    const plain = start();
    S.looks = { owned: ['cape', 'lawn'], outfit: 'cape', floors: { office: 'lawn' } };
    assert.strictEqual(start(), plain);
    S.looks = { owned: [], outfit: '', floors: {} };
  },
  'Böden: Sie sind so hell wie die mitgelieferten, damit Gefahren erkennbar bleiben'() {
    const brightness = (hex) =>
      [0.2126, 0.7152, 0.0722].reduce((sum, w, i) => {
        const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
        return sum + w * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      }, 0);
    /* Serverraum 0,12, Großraumbüro 0,16 */
    for (const [k, { c }] of Object.entries(LOOKS.floor))
      for (const q of c) assert(brightness(q) > 0.1 && brightness(q) < 0.21, k + ' ' + q);
  },
  'Sprachen: Deutsch und Englisch haben dieselben Texte'() {
    const { locale: _, ...de } = LANGUAGES.de,
      { locale: __, ...en } = LANGUAGES.en;
    assert.deepStrictEqual(outline(en).sort(), outline(de).sort());
    assert(!outline(de).some((k) => k.endsWith('leer')));
    assert.doesNotMatch(JSON.stringify(en), /[äöüÄÖÜß„]/);
  },
  'Module: Sie importieren sich nicht im Kreis'() {
    const src = new URL('../src/', import.meta.url),
      done = new Set();
    const visit = (url, path) => {
      assert(!path.includes(url), [...path, url].join(' -> ').replaceAll(src.href, ''));
      if (done.has(url)) return;
      const text = readFileSync(new URL(url), 'utf8');
      for (const [, file] of text.matchAll(/from '(\.[^']+\.js)'/g))
        visit(new URL(file, url).href, [...path, url]);
      done.add(url);
    };
    visit(new URL('main.js', src).href, []);
  },
  'Sprachen: Zu allen Spieldaten und Beschriftungen gibt es Texte'() {
    const { de } = LANGUAGES,
      same = (texts, data) => assert.deepStrictEqual(Object.keys(texts), Object.keys(data));
    same(de.weapons, WEAPONS.WEAP);
    for (const k in WEAPONS.WEAP)
      assert.strictEqual(!!de.weapons[k].units, WEAPONS.WEAP[k].fields.includes('count'), k);
    same(de.gear, WEAPONS.PASS);
    same(de.characters, CAREER.CHARACTERS);
    same(de.upgrades, CAREER.UPGRADES);
    same(de.achievements, CAREER.ACHIEVEMENTS);
    same(de.places, DAYS.PLACES);
    same(de.goals, GOALS);
    same(de.looks.outfit, { none: 0, ...LOOKS.outfit });
    same(de.looks.floor, { none: 0, ...LOOKS.floor });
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
    for (const [, k] of html.matchAll(/data-(?:text|label)="(\w+)"/g)) assert(de.ui[k], k);
  },
  'Changelog: Entwicklung und Verweise fallen weg, Text wird sicher ausgegeben'() {
    const text = [
      '# Changelog',
      '## [0.1.2] - 2026-12-25',
      '### Added',
      '- Only a test (for development). ([#2](https://example.org/2))',
      '## [0.1.1] - 2026-12-24',
      '### Added',
      '- **New** <b> & `code`. ([#1](https://example.org/1))',
      '### Changed',
      '- Tools (for development).',
    ].join('\n');
    const versions = parseChangelog(text);
    assert.deepStrictEqual(versions, [
      {
        version: '0.1.1',
        date: '2026-12-24',
        groups: [{ title: 'Added', entries: ['**New** <b> & `code`.'] }],
      },
    ]);
    assert.strictEqual(
      entryHtml(versions[0].groups[0].entries[0]),
      '<b>New</b> &lt;b&gt; &amp; code.',
    );
  },
  'Changelog: CHANGELOG.de.md enthält alles, was Spieler bemerken'() {
    const read = (file) =>
      parseChangelog(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
    const TITLES = { Added: 'Neu', Changed: 'Geändert', Fixed: 'Behoben', Removed: 'Entfernt' };
    /* je Version eine Zeile, damit die Meldung gleich zeigt, was fehlt */
    const lines = (versions, title) =>
      versions.map(
        ({ version, date, groups }) =>
          `${version} (${date}) ` +
          groups.map((g) => `${title(g.title)}: ${g.entries.length}`).join(', '),
      );
    const en = read('CHANGELOG.md');
    assert(en.length > 0);
    assert.deepStrictEqual(
      lines(read('CHANGELOG.de.md'), (k) => k),
      lines(en, (k) => TITLES[k]),
      'CHANGELOG.de.md passt nicht zu CHANGELOG.md: Version, Datum, Gruppe oder Zahl der Einträge',
    );
  },
  'Sprachen: Die Wahl wird gespeichert und ändert die tägliche Schicht nicht'() {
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
  'Camera: the near view changes what is visible, but no rule'() {
    const { innerWidth, innerHeight } = globalThis;
    const view = (camera) => {
      settings.camera = camera;
      resize();
      return vis();
    };
    try {
      test.reset();
      for (const [w, h, zoom] of [
        [1920, 1080, 1.3],
        [1280, 720, 1.3],
        [360, 740, 1.22],
        [740, 360, 1.22],
        [320, 480, 1.1],
        [280, 280, 1],
      ]) {
        const size = `${w} × ${h}`;
        Object.assign(globalThis, { innerWidth: w, innerHeight: h });
        const far = view('far');
        assert.deepStrictEqual(field(), far, size);
        const near = view('near');
        assert.deepStrictEqual(field(), far, size);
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
          /import \{([^}]*)\} from '\.\.\/canvas\.js'/g,
        ))
          assert.doesNotMatch(names, /\b(vis|Z|W|H)\b/, file);
    } finally {
      Object.assign(globalThis, { innerWidth, innerHeight });
      view('far');
    }
  },
  'Einstellungen: Ungültige Werte werden verworfen, gültige bleiben'() {
    const KEY = 'cubicle-survivors-settings',
      read = (value) => {
        storage[KEY] = value;
        return loadSettings();
      },
      standard = {
        music: 100,
        sounds: 100,
        resolution: 100,
        camera: 'far',
        shake: null,
        effects: null,
      };
    try {
      delete storage[KEY];
      assert.deepStrictEqual(loadSettings(), standard);
      for (const broken of [
        '{',
        'null',
        '7',
        '{"music":"laut","resolution":13,"camera":2,"shake":1,"effects":"viel"}',
      ])
        assert.deepStrictEqual(read(broken), standard, broken);
      assert.deepStrictEqual(
        read(
          '{"music":-5,"sounds":34,"resolution":50,"camera":"near","shake":false,"effects":"low"}',
        ),
        {
          music: 0,
          sounds: 30,
          resolution: 50,
          camera: 'near',
          shake: false,
          effects: 'low',
        },
      );
    } finally {
      delete storage[KEY];
    }
  },
  'Effekte: Jeder Gegner zerfällt in etwas, aber Menschen und Tiere nie in Stücke'() {
    const alive =
      'consultant chatterbox thief sneezer micromanager octopus fly pea cutlery meeting hacker queue guest cook manager';
    assert.deepStrictEqual(Object.keys(DEBRIS).sort(), Object.keys(FOE).sort());
    for (const k of alive.split(' ')) assert(!DEBRIS[k].cut, k);
    try {
      for (const level of EFFECT_LEVELS) {
        settings.effects = level;
        for (const k in FOE) {
          startIdle();
          const e = spawn(k, 300, 0);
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
  'Effekte: Jeder zerfallende Gegner lässt sich zeichnen, auch als Kopie und bei Nacht'() {
    settings.effects = 'full';
    try {
      for (const place of Object.keys(DAYS.PLACES))
        for (const k in FOE)
          for (const by of [null, {}]) {
            startIdle();
            game.place = place;
            const e = spawn(k, 300, 0, by);
            game.T = 500;
            game.boss = e.f.boss ? e : null;
            draw(1);
            hit(e, e.hp + 1, 'mail');
            /* genug Funken, damit jede Farbe vorkommt */
            for (let i = 0; i < 5; i++) shatter(e, 60, ['#fff']);
            draw(1);
          }
    } finally {
      settings.effects = null;
    }
  },
  'Effekte: Die Zeitlupe beim Auftritt eines Bosses ändert Uhr und Zeitschritt nicht'() {
    startIdle();
    game.T = 179.99;
    game.hour = 2;
    step();
    assert(game.boss && game.slowT > 0);
    const before = game.T;
    step();
    assert(Math.abs(game.T - before - 1 / 30) < 1e-9, 'update rechnet ganze Schritte');
    /* nur die Spielschleife im Browser verkürzt sie, und das hört von selbst auf */
    let real = 0;
    while (game.slowT > 0 && real < 5) {
      const dt = slowed(1 / 60);
      assert(dt > 0 && dt <= 1 / 60);
      real += 1 / 60;
    }
    assert(Math.abs(real - SLOW.last) < 0.03, real);
    assert.strictEqual(slowed(1 / 60), 1 / 60);
  },
  'Sprachen: Das Ergebnis der täglichen Schicht erscheint in der gewählten Sprache'() {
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
    } finally {
      setLanguage('de');
    }
  },
  'Stockwerke: Jedes hat eigene Texte, und ein Sieg bringt den Erfolg des Stockwerks'() {
    for (const [place, o] of Object.entries(DAYS.PLACES)) {
      assert(CAREER.ACHIEVEMENTS[o.achievement], place);
      for (const { places } of Object.values(LANGUAGES)) {
        assert(places[place].won, place);
        assert(!o.requires || places[place].locked, place);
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
      /* Teamgeist und Betriebsausflug zählen nur im Großraumbüro */
      assert.deepStrictEqual(test.S.winners, place === 'office' ? ['hero'] : []);
    }
  },
  'Stockwerke: Gespeicherte bleiben gewählt, gesperrte und unbekannte nicht'() {
    const load = (place, achievements) =>
      loadSave({ [SAVE_KEY]: JSON.stringify({ place, achievements }) }).place;
    for (const [place, { requires }] of Object.entries(DAYS.PLACES)) {
      assert.strictEqual(load(place, requires ? [requires] : []), place);
      if (requires) assert.strictEqual(load(place, []), 'office');
    }
    for (const place of ['roof', 'toString', null]) assert.strictEqual(load(place, []), 'office');
  },
  'Kantine: In Suppe rutschen Spielfigur und Gegner weiter, statt sofort umzulenken'() {
    fight('cook', 'canteen');
    game.foes = [];
    const { p } = game,
      moved = (soup) => {
        /* nach rechts laufen, dann nach links lenken */
        let way = 1;
        const walk = () => [way, 0];
        walk.manual = true;
        test.bot(walk);
        Object.assign(p, { x: 0, y: 0, glide: null });
        game.soup = soup ? [{ x: 0, y: 0, r: 300, t: 60, n: 60 }] : [];
        run(0.2);
        way = -1;
        const { x } = p;
        run(0.2);
        return p.x - x;
      };
    assert(moved(false) < -20);
    assert(moved(true) > 10);
    test.bot(null);
    /* Der Gegner läuft nach links in die Pfütze, dann steht die Spielfigur plötzlich rechts von ihm */
    const chase = (soup) => {
      game.foes = [];
      Object.assign(p, { x: 0, y: -60 });
      game.soup = soup ? [{ x: 200, y: -60, r: 150, t: 60, n: 60 }] : [];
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
  'Kantine: Ein Tablett trifft die Spielfigur einmal pro Fahrt und auch Gegner'() {
    fight('cook', 'canteen');
    game.foes = [];
    const { p } = game;
    let lane;
    for (let i = -20; !lane; i += 2) [lane] = props(i, 0).trays;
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
  'Spülmaschine: Vor dem Dampf bleibt sie stehen, er trifft nur in der Nähe und hinterlässt Pfützen'() {
    for (const [x, hits] of [
      [STEAM.r - 20, 1],
      [STEAM.r + 40, 0],
    ]) {
      const { p, boss } = fight('dishwasher', 'canteen');
      Object.assign(boss, { x: -x, y: 0, n: 1, act: 0 });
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
  'Warteschlange: Gäste folgen dem Kopf, geben Schaden weiter und gehen von hinten nach vorn'() {
    const { boss } = fight('queue', 'canteen');
    run(1.9);
    const guests = () => game.foes.filter((e) => e.head === boss);
    assert.strictEqual(guests().length, QUEUE.guests);
    /* aufgereiht: Der letzte ist deutlich weiter weg vom Kopf als der erste */
    const [first] = guests(),
      last = guests().at(-1),
      away = (e) => Math.hypot(e.x - boss.x, e.y - boss.y);
    assert(away(first) < QUEUE.gap * 2);
    assert(away(last) > away(first));
    const kills = game.kills,
      before = boss.hp;
    hit(first, 100);
    assert(boss.hp < before && !first.dead);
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
    assert(test.S.achievements.includes('meeting'));
  },
  'Kantinenchefin: Der Kellenschlag trifft nur, wer im Kreis stehen bleibt, und hinterlässt Suppe'() {
    for (const [x, hits] of [
      [0, 1],
      [LADLE.r + 40, 0],
    ]) {
      const { p } = fight('cook', 'canteen');
      game.foes = [];
      game.ladles = [{ x: 0, y: 0, t: LADLE.warn }];
      p.x = x;
      run(LADLE.warn - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.2);
      assert.strictEqual(p.hits, hits);
      assert.deepStrictEqual([game.ladles.length, game.soup.length], [0, 1]);
    }
  },
  'Kantinenchefin: Die Suppenwelle trifft einmal, aber nicht in ihren Lücken'() {
    for (const [a, hits] of [
      [0, 0],
      [Math.PI / SURF.gaps, 1],
    ]) {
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
  'Kantinenchefin: Sie greift abwechselnd an, und ihre Niederlage beendet den Tag'() {
    const { boss } = fight('cook', 'canteen');
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      /* auf Abstand halten, sonst treffen die Klöße sofort und sind nie zu sehen */
      boss.x = 300;
      step();
      for (const k of ['ladles', 'surf', 'bad']) if (game[k].length) seen.add(k);
    }
    assert.deepStrictEqual([...seen], ['ladles', 'surf', 'bad']);
    hit(boss, 1e9);
    assert.deepStrictEqual([game.ladles, game.surf, game.won], [[], [], true]);
    run(1.5);
    assert.strictEqual(test.s.state, 'end');
    assert(test.S.achievements.includes('canteen'));
  },
  'Chefetage: Möbel stehen nie auf dem Marmor, Drehtüren immer'() {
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
          ])
            assert(!onMarble({ x: u, y: v }), `${k} in Feld ${i}, ${j}`);
        for (const q of all.doors) assert(onMarble(q));
        doors += all.doors.length;
      }
    assert(doors > 50);
    assert(!onMarble(game.p));
    assert(DOOR.r < MARBLE.half);
  },
  'Chefetage: Auf Marmor sind Spielfigur und Gegner schneller'() {
    const way = (y) => {
      const p = startIdle(),
        right = () => [1, 0];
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
    for (const i of [0, 1]) assert(Math.abs(fast[i] / slow[i] - 1.2) < 0.02, `${fast} ${slow}`);
  },
  'Chefetage: Die Drehtür setzt auf der anderen Seite ab, schadet Gegnern, aber nicht der Spielfigur'() {
    const p = startIdle();
    game.place = 'executive';
    let door;
    for (let i = 0; !door; i++) [door] = props(i, 1).doors;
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
    const [binder, mail, boss] = ['binder', 'mail', 'printer'].map((k) =>
      spawn(k, door.x - DOOR.r + 2, door.y),
    );
    const { hp } = binder;
    run(0.1);
    assert(binder.door && !mail.door && !boss.door);
    run(DOOR.turn);
    assert(binder.hp <= hp - DOOR.foeDm);
    /* the dodge roll gets you out */
    Object.assign(p, { x: door.x - 30, y: door.y, doorUntil: 0, door: null });
    game.foes = [];
    step();
    assert(p.door);
    test.roll();
    step();
    assert(!p.door && p.roll);
  },
  'Vorstand: Immer einer hat das Wort, die anderen nehmen nur einen Teil des Schadens'() {
    const { boss } = fight('ceo', 'executive');
    step();
    const { board } = boss;
    assert.deepStrictEqual(board.members.map((e) => e.k).sort(), [...BOARD.members].sort());
    const speakers = [];
    for (let i = 0; i < 30 * 22; i++) {
      step();
      assert.strictEqual(board.members.filter((e) => !e.guarded).length, 1);
      if (speakers.at(-1) !== board.speaker.k) speakers.push(board.speaker.k);
    }
    assert.deepStrictEqual(new Set(speakers).size, 3);
    /* many hits, so critical ones do not matter */
    const loss = (e) => {
      const { hp } = e;
      e.hp = 1e9;
      for (let i = 0; i < 4000; i++) hit(e, 1);
      const lost = 1e9 - e.hp;
      e.hp = hp;
      return lost;
    };
    const ratio = loss(board.members.find((e) => e.guarded)) / loss(board.speaker);
    assert(Math.abs(ratio - BOARD.guard) < 0.03, `${ratio}`);
  },
  'Vorstand: Erst wenn alle drei besiegt sind, ist der Tag gewonnen'() {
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
        const { members } = boss.board;
        for (const [i, k] of order.entries()) {
          assert.strictEqual(game.won, false);
          hit(
            members.find((e) => e.k === k),
            1e9,
          );
          if (!together) step();
          if (i === 2) continue;
          assert(members.includes(game.boss) && !game.boss.dead);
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
  'Vorstand: Wer allein übrig ist, hat keinen Schutz mehr und behält das Wort'() {
    const { boss } = fight('ceo', 'executive');
    step();
    const [, cfo, last] = boss.board.members;
    hit(boss, 1e9);
    hit(cfo, 1e9);
    for (let i = 0; i < 300; i++) {
      step();
      assert(!last.guarded && boss.board.speaker === last);
    }
  },
  'Vorstand: Kurs und Rotstift treffen nach der Ankündigung einmal und nur auf der Linie'() {
    for (const [y, hits] of [
      [0, 1],
      [BOARD.width + 30, 0],
    ]) {
      const { p } = fight('ceo', 'executive');
      game.foes = [];
      const points = [
        [-300, 0],
        [300, 0],
      ];
      game.strikes = [{ k: 'pen', points, t: BOARD.warn.strike }];
      p.y = y;
      run(BOARD.warn.strike - 0.1);
      assert.strictEqual(p.hits, 0);
      run(0.6);
      assert.strictEqual(p.hits, hits);
      assert.strictEqual(game.strikes.length, 0);
    }
  },
  'Vorstand: Jedes Mitglied greift auf seine Art an, beim Umstrukturieren tauschen alle die Plätze'() {
    const { p, boss } = fight('ceo', 'executive');
    step();
    const { board } = boss,
      seen = new Set();
    let swapped = false;
    for (let i = 0; i < 30 * 30; i++) {
      /* never run out of health */
      p.hp = p.mh;
      const before = board.swap;
      step();
      for (const q of game.strikes) seen.add(q.k);
      for (const q of game.bad) seen.add(q.k);
      if (before && !board.swap) {
        swapped = true;
        for (const { e, x, y } of before.spots) assert(Math.hypot(e.x - x, e.y - y) < 30);
        assert.strictEqual(new Set(before.spots.map((q) => q.x + ',' + q.y)).size, 3);
      }
    }
    assert(swapped);
    assert.deepStrictEqual([...seen].sort(), ['coin', 'course', 'notice', 'pen']);
  },
  'Schreibtische: Alle drei sind gleich groß, damit das Hindernis zum Bild passt'() {
    for (const k of ['desk2', 'desk3'])
      assert.deepStrictEqual(ART[k].slice(0, 2), ART.desk.slice(0, 2), k);
  },
  'Zeichnungen: Kein Name ist doppelt, sonst ersetzt die zweite still die erste'() {
    for (const file of ['art', 'badges', 'outfits']) {
      const url = new URL(`../src/graphics/${file}.js`, import.meta.url),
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
    for (const k in PORTRAITS)
      for (const outfit of ['', ...Object.keys(LOOKS.outfit)]) paintPortrait(c, k, outfit, 400);
    for (const k in FOE) if (FOE[k].boss) paintBoss(c, k, 400);
    assert(hasPortrait('manager') && !hasPortrait('guest'));
  },
  'Titelbild: Es zeigt Boss, Gegner und Möbel des gewählten Stockwerks'() {
    const stand = (place) => titleCast(place).map((o) => o.k);
    for (const place in DAYS.PLACES) {
      for (const { k, q } of titleCast(place)) assert(ART[k] && q > 0, place + ' ' + k);
      assert(stand(place).includes(bossAt(8, place)), place);
    }
    assert(stand('office').includes('note'));
    assert(stand('server').includes('error') && !stand('server').includes('note'));
    assert(stand('server').includes('drive') && !stand('server').includes('binder'));
    assert(stand('server').includes('rack') && !stand('server').includes('desk'));
  },
  'Fortschrittsbalken: Er zeigt genau die Bosse, die dann auch erscheinen'() {
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    for (const [place, ...kinds] of [
      ['office', 'printer', 'meeting', 'manager'],
      ['server', 'cabinet', 'hacker', 'update'],
      ['canteen', 'dishwasher', 'queue', 'cook'],
      ['executive', 'printer', 'meeting', 'ceo'],
    ]) {
      const { from, to, bosses } = daySection(0, place, false);
      assert.deepStrictEqual([from, to], [0, 480]);
      assert.deepStrictEqual(
        bosses.map((b) => [b.k, b.t]),
        kinds.map((k, i) => [k, [180, 360, 480][i]]),
      );
      Object.assign(test.S, { character: 'hero', day: 0, place });
      for (let m = 1; m <= 12; m++) {
        test.reset();
        test.at(m * 60);
        test.update(1 / 30);
        const expected = bossAt(m, place);
        if (expected === 'random') assert(kinds.includes(test.s.boss?.k), `Minute ${m}`);
        else assert.strictEqual(test.s.boss?.k ?? null, expected);
      }
    }
  },
  'Fortschrittsbalken: In den Überstunden zählt er bis zum nächsten zufälligen Boss'() {
    const next = (T, won) => {
      const { from, to, bosses } = daySection(T, 'office', won);
      return [from, to, ...bosses.map((b) => b.k + b.t)];
    };
    assert.deepStrictEqual(next(500, true), [480, 600, 'random600']);
    assert.deepStrictEqual(next(600, true), [600, 720, 'random720']);
    /* solange der Chef noch steht, bleibt der Arbeitstag zu sehen */
    assert.strictEqual(next(500, false)[1], 480);
    assert.deepStrictEqual(next(610, false), [600, 720, 'random720']);
  },
  'Musik: Das erste Stück im Großraumbüro klingt wie vor den neuen Stücken'() {
    const chords = [
      [48, 64, 67, 71],
      [45, 60, 64, 67],
      [50, 65, 69, 72],
      [43, 59, 65, 69],
    ];
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const [bossa] = MUSIC.office;
    assert.strictEqual(bossa.step, 0.18);
    for (let beat = 0; beat < 192; beat++) {
      const b = beat % 16,
        bar = Math.floor(beat / 16),
        c = chords[bar % 4],
        expected = [];
      if ([0, 6, 8, 14].includes(b)) expected.push([hz(c[0] - (b % 8 ? 5 : 0)), 0.32, 0.2, 'sine']);
      if ([0, 3, 6, 10, 12].includes(b))
        for (const n of c.slice(1)) expected.push([hz(n), 0.2, 0.04, 'triangle']);
      if ([2, 7, 9, 14].includes(b) && bar % 2)
        expected.push([hz(c[1 + (beat % 3)] + 12), 0.28, 0.05, 'sine']);
      assert.deepStrictEqual(
        notesAt(bossa, beat).map(({ f, d, v, type }) => [f, d, v, type]),
        expected,
        `Sechzehntel ${beat}`,
      );
    }
  },
  'Musik: Jedes Stockwerk hat mehrere Stücke, und alle Takte gehen auf'() {
    assert.deepStrictEqual(Object.keys(MUSIC).sort(), Object.keys(DAYS.PLACES).sort());
    const ids = Object.values(MUSIC).flatMap((tracks) => tracks.map((t) => t.id));
    assert.strictEqual(new Set(ids).size, ids.length);
    for (const tracks of Object.values(MUSIC)) {
      assert(tracks.length >= 5);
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
            assert(type === 'noise' || (f > 60 && f < 2500), `${track.id}: ${f} Hz`);
            assert(v > 0 && v <= 0.25 && d > soft, track.id);
          }
      }
    }
  },
  'Musik: An einem Arbeitstag laufen alle Stücke des Stockwerks in zufälliger Reihenfolge'() {
    for (const [place, tracks] of Object.entries(MUSIC)) {
      const starts = new Set();
      for (let round = 0; round < 60; round++) {
        const music = playlist(place);
        const order = [music.track];
        /* zwei Arbeitstage lang, damit auch neu gemischt wird */
        let firstDay = 0;
        for (let t = 0; t < 960; t += music.next(false).wait) {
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
  async 'Der Bot spielt in allen Stockwerken und beiden Sprachen einen Tag ohne Absturz zu Ende'() {
    for (const { error } of await Promise.all(days)) assert(!error, error);
  },
};

let failures = 0;
for (const [name, f] of Object.entries(CHECKS)) {
  try {
    await f();
    console.log('ok      ' + name);
  } catch (e) {
    failures++;
    console.log('FEHLER  ' + name + '\n        ' + e.message.split('\n').join('\n        '));
  }
}
process.exitCode = failures ? 1 : 0;
