/* Bot that plays whole workdays. Runs in Node (see simulation.ts) and in the browser:
   start npm run dev, open the address with #test and enter in the console:
   await import('/tests/bot.ts'); playDay(true) */
/* Only types: scripts/website.ts runs this file in the page as a plain script */
import type { TestAccess } from '../src/main.ts';
import type {
  Mode,
  Foe,
  CharacterId,
  GearId,
  GoalId,
  Player,
  Point,
  Race,
  RequestId,
  WeaponId,
} from '../src/types.ts';

type State = TestAccess['s'];
type Offer = TestAccess['deal'][number];
type Direction = [number, number];
/* A line that hurts */
interface Line {
  points: [number, number][];
}
interface Danger extends Point {
  r: number;
}
/* What playDay reports about a run */
export interface Played {
  ended: boolean;
  won: boolean;
  seconds: number;
  goal: string | undefined;
  /* bosses in the marathon, days in the work week */
  beaten: number | undefined;
  health: number;
  level: number;
  weapons: Player['w'];
  damage: State['dealt'];
  events: string[];
  /* requests of the boss it accepted, and whether it managed them */
  requested: { k: RequestId; done: boolean }[];
}
export type Requests = 'mixed' | 'accept' | 'decline' | RequestId;
declare global {
  /* both are there once the game and the bot are loaded */
  var test: TestAccess;
  var playDay: (
    smart: boolean,
    untilSecond?: number,
    mode?: Mode,
    watch?: ((step: number) => void) | null,
    requests?: Requests,
    abilities?: boolean,
  ) => Played;
}

(() => {
  /* Which gear belongs to which weapon: the two together make the promotion. */
  const ACCESSORIES: Record<WeaponId, GearId> = {
    stapler: 'caffeine',
    mugs: 'thickskin',
    punch: 'tiepin',
    spill: 'fruit',
    chair: 'sneakers',
    mail: 'magnet',
    laser: 'battery',
    rubberband: 'clipchain',
    plant: 'wateringcan',
    blaster: 'magazine',
    briefcase: 'filecart',
    sticky: 'highlighter',
    fan: 'cord',
    duck: 'energydrink',
    pen: 'approval',
    mop: 'wetsign',
    bell: 'badge',
    syringe: 'firstaid',
    flashlight: 'camera',
    typewriter: 'correction',
  };

  /* Avoids enemies and projectiles and otherwise walks to the nearest experience.
     It sees the hot puddles and the steam jet of the coffee machine, the arms of the cable tangle, the cans of the
     vending machine and where it falls, the forklift, the chart of the consultants and everything the tow truck does.
     It walks through the line between the consultants to end their healing.
     It does not see cables in the server room, not even those of the server cabinet. In the canteen
     it dodges the ladle strike, but neither puddles and trays nor the soup wave.
     In the mail room it sees the attacks of the bosses except for the bark, but neither belts nor chutes.
     In the office it knows the right answer to the questions of the appraisal.
     In the archive it sees everything the bosses do and walks to the gaps in the shelf walls and into the circle of
     the deletion deadline, but it does not notice how dark it is.
     On the executive floor it sees price line and red pencil, but neither revolving doors nor whom the shield protects.
     In the car park it sees cars that are moving and everything the company car does. It walks between the cones of
     the headlights and to the free lane of the motorcade, but it does not read the barriers. */

  /* Belts and scanner beam of the sorting machine count as lines too. It looks a little ahead of the beam. */
  const ray = (q: Point, a: number, length: number): Line => ({
    points: [
      [q.x, q.y],
      [q.x + Math.cos(a) * length, q.y + Math.sin(a) * length],
    ],
  });
  const lines = (s: State): Line[] => [
    ...(s.strikes || []),
    ...(s.lanes || []).flatMap((q) =>
      [0, 1, 2, 3].map((i) => ray(q, q.a + (i * Math.PI) / 2, 430)),
    ),
    ...(s.foes || [])
      .filter((e) => e.jet)
      .map(({ x, y, jet }) =>
        ray({ x, y }, jet!.from + jet!.dir * 2 * Math.PI * (Math.max(0, jet!.t / 3.6) + 0.05), 280),
      ),
    ...(s.arms || []).map((q) => ray(q, q.a, 350)),
    ...(s.foes || []).filter((e) => (e.fall || 0) > 0).map((e) => ray(e, e.ang!, 190)),
    ...(s.foes || [])
      .filter((e) => e.hook && !e.hook.back)
      .map((e) => ray(e, e.hook!.a, e.hook!.len)),
    ...(s.scan
      ? [
          ray(
            s.scan,
            s.scan.from + s.scan.dir * (Math.PI / 2) * (Math.max(0, s.scan.t / 2.4) + 0.1),
            560,
          ),
        ]
      : []),
    ...(s.topples || [])
      .filter((q) => q.t > 0)
      .map((q) => ray({ x: q.x - Math.cos(q.a) * 165, y: q.y - Math.sin(q.a) * 165 }, q.a, 330)),
    ...(s.bars || []).map((q) => ray({ x: q.x - 115, y: q.y }, 0, 230)),
    ...(s.cars || [])
      .filter((q) => q.v > 60)
      .map((q) => ray({ x: q.x - q.dir * 74, y: q.y }, q.dir > 0 ? 0 : Math.PI, 150 + q.v)),
    ...(s.tows || []).map((q) => ray({ x: s.p.x - 500, y: q.y }, 0, q.hit ? 0 : 1000)),
    ...(s.foes || [])
      .filter((e) => (e.race as Race | null | undefined)?.left)
      .map((e) => ray(e, (e.race as Race).a, (e.race as Race).left)),
    ...(s.foes || [])
      .filter(
        (e) =>
          (e.windup || 0) > 0 || (e.race as number) > 0 || (e.role === 'queuejumper' && e.tele > 0),
      )
      .map((e) => ray(e, e.ang!, 330)),
    ...(s.foes || []).filter((e) => e.leap?.a != null).map((e) => ray(e, e.leap!.a!, e.leap!.left)),
  ];
  /* Where coffee, parcels, coins and wheel clamps land and the pneumatic tube may come out */
  const landing = (s: State): Point[] => [
    ...(s.brews || []),
    ...(s.fragile || []).filter((q) => q.t > 0),
    ...(s.coins || []).filter((q) => q.t > 0),
    ...(s.clamps || []),
    ...(s.crates || []).filter((q) => q.t > 0),
    ...(s.charts || []).filter((q) => q.t > 0),
    ...(s.towed || []).filter((q) => q.t > 0),
    ...s.foes.filter((e) => (e.slam || 0) > 0),
    ...s.foes.flatMap((e) => ((e.under || 0) > 0 ? e.holes! : [])),
  ];

  /* Way to the place where it is safe, or null if it is already there: the circle of the deletion deadline or the
     gap of the next shelf wall that has not passed yet, in the car park the free lane, the way out of the
     headlights or the open side of the gate */
  const shelter = ({
    p,
    deadline,
    question,
    walls = [],
    convoy,
    gate,
    foes,
  }: State): Direction | null => {
    /* like a human, it needs a moment to read the answers */
    if (question && question.t > 0 && question.t < 2.7) {
      const q = question.fields[question.right]!,
        x = q.x - p.x,
        y = q.y - p.y,
        d = Math.hypot(x, y);
      return Math.abs(x) > 45 || Math.abs(y) > 25 ? [x / d, y / d] : null;
    }
    if (gate && gate.open != null) {
      const x = p.x - gate.x,
        y = p.y - gate.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < 150) {
        const a = (gate.open * Math.PI) / 2,
          w: Direction = [Math.cos(a) * 170 - x, Math.sin(a) * 170 - y],
          l = Math.hypot(...w);
        return [w[0] / l, w[1] / l];
      }
    }
    if (convoy) {
      const y = convoy.y + convoy.free * 112 - p.y;
      return Math.abs(y) > 20 ? [0, Math.sign(y)] : null;
    }
    const { firm } = foes.find((e) => e.firm?.link) || {};
    if (firm) {
      const [one, two] = firm.members as [Foe, Foe],
        x = (one.x + two.x) / 2 - p.x,
        y = (one.y + two.y) / 2 - p.y,
        d = Math.hypot(x, y) || 1;
      return d < 400 ? [x / d, y / d] : null;
    }
    const car = foes.find((e) => e.beams);
    if (car) {
      const { a, n, side } = car.beams!,
        /* the middle of the gap, seen from the car */
        w = n % 2 ? a - side * 0.5 : a,
        now = Math.atan2(p.y - car.y, p.x - car.x),
        turn = Math.atan2(Math.sin(w - now), Math.cos(w - now));
      if (Math.abs(turn) < 0.06) return null;
      return [-Math.sin(now) * Math.sign(turn), Math.cos(now) * Math.sign(turn)];
    }
    if (deadline) {
      const x = deadline.x - p.x,
        y = deadline.y - p.y,
        d = Math.hypot(x, y);
      return d > 60 ? [x / d, y / d] : null;
    }
    const next = walls
      .filter((q) => (p.x - q.x) * -q.side > -35 && Math.abs(p.y - q.y) < 280)
      .sort((q, o) => Math.abs(q.x - p.x) - Math.abs(o.x - p.x))[0];
    return next && Math.abs(next.gap - p.y) > 20 ? [0, Math.sign(next.gap - p.y)] : null;
  };

  /* Points along the announced lines of the board, close enough to treat them as circles */
  const linePoints = (list: Line[]): Danger[] =>
    list.flatMap(({ points }) =>
      points.slice(1).flatMap(([x2, y2], i) => {
        const [x1, y1] = points[i]!,
          n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 24);
        return Array.from({ length: n }, (_, j) => ({
          x: x1 + ((x2 - x1) * j) / n,
          y: y1 + ((y2 - y1) * j) / n,
          r: 20,
        }));
      }),
    );
  function steering(caution: number, abilities = false) {
    let memory: { x: number; y: number; t: number; until: number; angle: number } | null = null,
      dangerSince: number | null = null,
      swappedAt: number | null = null;
    const walk = (): Direction => {
      const s = test.s,
        p = s.p;
      let x = 0,
        y = 0;
      for (const e of s.foes) {
        if ((e.under || 0) > 0) continue;
        const dx = p.x - e.x,
          dy = p.y - e.y,
          centerDist = Math.hypot(dx, dy),
          d = centerDist - e.r;
        if (d >= 170) continue;
        const w = (caution * (e.f.boss ? 5 : 1) * 900) / Math.max(d, 8) ** 1.6;
        x += (dx / centerDist) * w;
        y += (dy / centerDist) * w;
      }
      for (const b of [...s.bad, ...(s.cans || [])]) {
        const dx = p.x - b.x,
          dy = p.y - b.y,
          d = Math.hypot(dx, dy);
        if (d < 90) {
          x += (dx / d) * caution * 8;
          y += (dy / d) * caution * 8;
        }
      }
      /* It sees the clouds of the colleague with a cold, but not the warning or the gaze of the micromanager */
      for (const q of s.clouds || []) {
        const dx = p.x - q.x || 0.1,
          dy = p.y - q.y,
          d = Math.hypot(dx, dy);
        if (d < 95) {
          x += (dx / d) * caution * 12;
          y += (dy / d) * caution * 12;
        }
      }
      /* it walks out of the circles shown for the ladle strike and virus mail */
      for (const q of [
        ...(s.ladles || []),
        ...landing(s),
        ...s.foes.filter((e) => (e.fuse || 0) > 0),
      ]) {
        const dx = p.x - q.x || 0.1,
          dy = p.y - q.y,
          d = Math.hypot(dx, dy);
        if (d < 110) {
          x += (dx / d) * caution * 12;
          y += (dy / d) * caution * 12;
        }
      }
      /* takes the shortest way out of every line of the board and the sorting machine */
      for (const strike of lines(s)) {
        let closest: Danger | null = null,
          l = 65;
        for (const q of linePoints([strike])) {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < l) [closest, l] = [q, d];
        }
        if (!closest) continue;
        x += ((p.x - closest.x || 0.1) / (l || 0.1)) * caution * 12;
        y += ((p.y - closest.y) / (l || 0.1)) * caution * 12;
      }
      const safe = shelter(s);
      if (safe) {
        x += safe[0] * caution * 14;
        y += safe[1] * caution * 14;
      }
      let goal: Point | null = null,
        nearest = 1e9;
      /* it also fetches the cake of the birthday colleague, but does not see the barrier tape */
      for (const g of [...s.gems, ...(s.treats || [])]) {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (d < nearest) {
          nearest = d;
          goal = g;
        }
      }
      /* It walks to a find spot, a bit less eagerly than out of danger, and stays inside until it has the material */
      if (s.find) {
        const dx = s.find.x - p.x,
          dy = s.find.y - p.y,
          d = Math.hypot(dx, dy);
        if (d > 40) {
          x += (dx / d) * 9;
          y += (dy / d) * 9;
        }
        /* experience further away can wait */
        if (nearest > 120) goal = null;
      }
      if (goal) {
        x += ((goal.x - p.x) / nearest) * 7;
        y += ((goal.y - p.y) / nearest) * 7;
      }

      /* If it is stuck on a piece of furniture, it briefly walks sideways. */
      if (!memory || s.T < memory.t) memory = { x: p.x, y: p.y, t: s.T, until: 0, angle: 0 };
      if (s.T - memory.t > 0.5) {
        if (Math.hypot(p.x - memory.x, p.y - memory.y) < 25) {
          memory.until = s.T + 0.9;
          memory.angle = Math.random() < 0.5 ? 0 : Math.PI;
        }
        memory.x = p.x;
        memory.y = p.y;
        memory.t = s.T;
      }
      if (s.T < memory.until) return [Math.cos(memory.angle), Math.sin(memory.angle)];
      const l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
    /* Like a human, only rolls when things get tight, and after a short reaction time: with several
       enemies close around it, a boss nearby or in an announced danger. Returns the
       direction with the most space at the end, otherwise null. */
    const dodge = (): Direction | null => {
      const s = test.s,
        { p } = s;
      /* Older versions of the game that simulation.ts can compare with have no roll */
      if (!test.roll || p.roll || p.rollWait > 0) return null;
      const gap = (o: Point & { r?: number }, x = p.x, y = p.y) =>
          Math.hypot(o.x - x, o.y - y) - (o.r || 0) - p.r,
        foes = s.foes.filter((e) => e.role !== 'virus' && !((e.under || 0) > 0) && gap(e) < 300),
        zones = [
          ...(s.clouds || []).map((q) => ({ x: q.x, y: q.y, r: 64 })),
          ...(s.ladles || []).map((q) => ({ x: q.x, y: q.y, r: 80 })),
          ...landing(s).map((q) => ({ x: q.x, y: q.y, r: 46 })),
          ...linePoints(lines(s)),
          ...s.foes.filter((e) => (e.fuse || 0) > 0).map((e) => ({ x: e.x, y: e.y, r: 95 })),
        ],
        danger =
          foes.filter((e) => gap(e) < 28).length >= 3 ||
          foes.some((e) => e.f.boss && gap(e) < 25) ||
          zones.some((q) => gap(q) < 0);
      if (!danger) {
        dangerSince = null;
        return null;
      }
      dangerSince ??= s.T;
      if (s.T - dangerSince < 0.2) return null;
      let best: number | null = null,
        most = -Infinity;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * Math.PI,
          x = p.x + Math.cos(a) * 180,
          y = p.y + Math.sin(a) * 180;
        let room = 0;
        for (const o of [...foes, ...zones, ...s.bad, ...(s.cans || [])]) {
          const d = gap(o, x, y);
          if (d < 90) room -= ((o as Foe).f?.boss ? 5 : 1) / Math.max(d, 8);
        }
        if (room > most) [best, most] = [a, room];
      }
      return [Math.cos(best!), Math.sin(best!)];
    };
    /* Uses the special ability of the character. Like a human, only when it helps. */
    const special = () => {
      const { p, foes, past, gems, bad } = test.s;
      if (!test.useAbility || p.ability.wait > 0) return;
      const count = (fits: (e: Foe) => boolean) => foes.filter((e) => !e.f.boss && fits(e)).length,
        close = (r: number) => count((e) => Math.hypot(e.x - p.x, e.y - p.y) < r),
        crowd = () => close(200) >= 10,
        /* only those that do not suit everyone */
        moments: Partial<Record<CharacterId, () => boolean>> = {
          developer: () => past.length > 0 && past[0]!.hp - p.hp > p.mh * 0.3,
          hero: () => close(70) >= 4 || (p.hp < p.mh * 0.4 && close(120) >= 2),
          intern: () => gems.filter((q) => q.v && !q.go).length >= 25,
          it: () => bad.length >= 12 || crowd(),
          apprentice: () => close(80) >= 4,
          projectlead: () => foes.some((e) => e.f.boss) || crowd(),
          /* enough of them in the way it walks */
          designer: () =>
            count((e) => {
              const x = e.x - p.x,
                y = e.y - p.y,
                along = x * p.dx + y * p.dy;
              return along > 0 && along < 460 && Math.abs(y * p.dx - x * p.dy) < 62;
            }) >= 8,
          doctor: () => p.hp < p.mh * 0.6,
        };
      if ((moments[p.k] || crowd)()) test.useAbility();
    };
    /* When the hacker swaps the controls, the bot, like a human, needs a moment to adapt. */
    const bot = (): Direction => {
      const { swap, T } = test.s,
        away = dodge(),
        [x, y] = away || walk();
      if (away) test.roll();
      if (abilities) special();
      if (!(swap && swap.warn <= 0)) swappedAt = null;
      else swappedAt ??= T;
      return swappedAt !== null && T - swappedAt > 0.6 ? [-x, -y] : [x, y];
    };
    bot.manual = true;
    return bot;
  }

  /* New weapon or gear of any level that would miss the performance target */
  function overLimit(o: Offer, p: Player) {
    const { goal } = test.s;
    if (o.x || o.evo || o.sample || goal?.status !== 'open') return false;
    if (o.ps) {
      const limit =
        ({ gear: goal.limit, weapons: goal.gear } as Partial<Record<GoalId, number>>)[goal.k] ??
        Infinity;
      return Object.values(p.p).reduce((sum, level) => sum + level, 0) >= limit;
    }
    return goal.k === 'weapons' && !p.w[o.k as WeaponId] && Object.keys(p.w).length >= goal.limit;
  }

  /* Rates a sticky note when levelling up. */
  function score(o: Offer, p: Player, smart: boolean) {
    if (o.evo) return 99;
    if (!smart) return Math.random();
    if (o.ps) {
      const weapon = Object.keys(ACCESSORIES).find((k) => ACCESSORIES[k] === o.k);
      return (p.w[weapon!] ? 3 : 1) - (p.p[o.k as GearId] || 0) * 0.4 + Math.random();
    }
    /* The sandwich is only worth it at low health, small bonuses always are */
    if (o.x) return o.k === 'bread' && p.hp > p.mh / 2 ? 0 : Math.random();
    const fresh = Object.keys(p.w).length < 3 ? 3 : 1.5;
    return (p.w[o.k as WeaponId] ? 2.5 + p.w[o.k as WeaponId]! * 0.2 : fresh) + Math.random();
  }

  /* Dismisses new things that suit none of its weapons, once it has three weapons. Returns the card or -1. */
  function unwanted(deal: Offer[], p: Player) {
    if (Object.keys(p.w).length < 3) return -1;
    return deal.findIndex(
      (o) =>
        !o.evo &&
        !o.x &&
        !o.sample &&
        (o.ps
          ? !p.p[o.k as GearId] && !Object.keys(p.w).some((weapon) => ACCESSORIES[weapon] === o.k)
          : !p.w[o.k as WeaponId]),
    );
  }

  /* Plays one workday with 30 steps per second of play.
     smart: chooses upgrades with a plan, otherwise at random. Whatever is in test.S (character, day, place, shop) applies.
     mode: the boss marathon or the work week instead, where it takes any of the floors it is offered
     watch: called before every step, for tests/endurance.ts
     abilities: whether it uses the special ability of the character
     requests: what it says when the boss calls, or the only request there is, which it then accepts */
  globalThis.playDay = (
    smart,
    untilSecond = 800,
    mode = undefined,
    watch = null,
    requests = 'mixed',
    abilities = false,
  ) => {
    test.bot(steering(1.6, abilities));
    test.reset(null, mode);
    const events: string[] = [],
      requested: Played['requested'] = [];
    let request: State['request'] = null;
    /* a single one for measuring it: the boss calls about nothing else */
    if (!['mixed', 'accept', 'decline'].includes(requests))
      for (const call of test.s.calls) call.k = requests as RequestId;
    let lastEvent = '';
    for (let i = 0; i < 60000; i++) {
      watch?.(i);
      const s = test.s;
      if (s.state === 'level') {
        const strike = smart && test.vetoes > 0 ? unwanted(test.deal, s.p) : -1;
        if (strike >= 0) {
          test.strike(strike);
          continue;
        }
        const scores = test.deal.map((o) => (overLimit(o, s.p) ? -1 : score(o, s.p, smart))),
          best = Math.max(...scores);
        if (best < 0) test.decline();
        else test.choose(scores.indexOf(best));
        continue;
      }
      if (s.state === 'evening') {
        test.chooseFloor(test.floors[Math.floor(Math.random() * test.floors.length)]!);
        continue;
      }
      if (s.state === 'call') {
        const yes = requests === 'mixed' ? Math.random() < 0.5 : requests !== 'decline';
        request = yes ? s.request : null;
        test.reply(yes);
        continue;
      }
      if (s.state !== 'play' || s.T > untilSecond) break;
      test.update(1 / 30);
      if (request && test.s.request !== request) {
        const { k, hits, foe } = request,
          done = k === 'spotless' ? test.s.p.hits === hits : !foe || !!foe.dead;
        requested.push({ k, done });
        request = null;
      }
      const current = test.ev ? test.ev.k : test.cake ? 'cake' : '';
      if (current !== lastEvent) {
        if (current) events.push(current + Math.round(s.T));
        lastEvent = current;
      }
    }
    if (test.s.state === 'credits') {
      test.credits!.t = 1;
      test.skipCredits();
    }
    /* false if the run was still going at the limit */
    const ended = test.s.state === 'end';
    if (!ended) test.finish(false);
    const s = test.s;
    return {
      ended,
      /* Older versions of the game that simulation.ts can compare with only report the win as text */
      won: s.won ?? document.getElementById('eh')!.textContent.includes('Endlich'),
      seconds: Math.round(s.T),
      goal: s.goal?.status,
      beaten: s.week ? s.week.day + +s.won : s.marathon?.beaten,
      health: s.p.hp,
      level: s.p.lv,
      weapons: { ...s.p.w },
      damage: { ...s.dealt },
      events,
      requested,
    };
  };
})();
