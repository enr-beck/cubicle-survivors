/* Behaviour of the enemies. */
import { TAU, min, max, abs, sin, cos, atan2, hypot, PI, sqrt, rnd, pick } from '../util.ts';
import { field } from '../canvas.ts';
import { ELITE } from '../data/days.ts';
import { THEFT, COPY, VIRUS, REPORT } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { NEARBY, STATUS } from '../data/weapons.ts';
import { demand, foeSpeedFactor, game, working, workTime } from '../state.ts';
import { solid } from './map.ts';
import { boardMove } from './board.ts';
import { cookAttack, slip } from './canteen.ts';
import {
  bounceRacer,
  closeOff,
  handOut,
  jumpQueue,
  protect,
  race,
  shove,
  sneeze,
  turnShield,
  watch,
} from './colleagues.ts';
import {
  dishwasherAttack,
  guestStep,
  queueFollow,
  queueMove,
  vendingAttack,
} from './canteen-bosses.ts';
import { carry, sorterAttack } from './mailroom.ts';
import { companyCarMove } from './carpark.ts';
import { attendantAttack, paystationAttack, wreckerAttack } from './carpark-bosses.ts';
import { archivistAttack } from './archive.ts';
import { mothMove, privacyAttack, rollshelfAttack } from './archive-bosses.ts';
import { marbleFactor, revolve } from './executive.ts';
import { dogMove, forkliftMove, tubeAttack } from './mailroom-bosses.ts';
import { consultancyMove, golfMove, shredderAttack } from './executive-bosses.ts';
import { appraisalAttack, coffeeAttack } from './office-bosses.ts';
import { cabinetAttack, hackerAttack, tangleAttack } from './server-bosses.ts';
import { FADE, frozen } from './fan.ts';
import { heard } from './bell.ts';
import { quarrel, waitingArea } from './ability.ts';
import { ABILITIES } from '../data/abilities.ts';
import { near, rim, spawn, hit, hurt, shoot, vigor } from './combat.ts';
import { burst } from './debris.ts';
import type { Block, Foe, Furniture, Gem } from '../types.ts';

/* Where the thief runs: to the nearest experience on the floor, with loot away from the player.
   They stay within sight and keep the loot until they are defeated. */
function thiefGoal(e: Foe, d: number, dt: number) {
  const { p } = game,
    [A, B] = field();
  if (e.loot.length && d < THEFT.shy) e.flee = 2.5;
  if (abs(p.x - e.x) > A - 20 || abs(p.y - e.y) > B - 20) e.flee = 0;
  if (e.flee > 0) {
    e.flee -= dt;
    return { x: 2 * e.x - p.x, y: 2 * e.y - p.y };
  }
  if (e.loot.length >= THEFT.max) return p;
  let b: Gem | null = null,
    bd = 600;
  for (const q of game.gems) {
    if (!q.v || q.go || q.safe || q.dead || q === e.skip) continue;
    const l = hypot(q.x - e.x, q.y - e.y);
    if (l < bd) {
      bd = l;
      b = q;
    }
  }
  if (!b) return p;
  if (bd < e.r + 14) {
    b.dead = 1;
    e.loot.push(b.v!);
    e.say = texts.theft;
    e.sayT = 1.2;
    sfx('steal');
  }
  /* if they cannot get there, for example because of furniture, they try somewhere else */
  if (b !== e.aim) {
    e.aim = b;
    e.chase = 0;
  } else if ((e.chase! += dt) > 6) e.skip = b;
  return b;
}

/* The copier targets an enemy nearby and shortly afterwards puts a copy next to it. */
function copy(e: Foe) {
  const inRange = (o: Foe) => !o.dead && hypot(o.x - e.x, o.y - e.y) < COPY.range;
  if (e.aim) {
    const o = e.aim as Foe;
    e.aim = null;
    e.act = COPY.every;
    if (!inRange(o)) return;
    spawn(o.k, o.x + rnd(-24, 24), o.y + rnd(-24, 24), e);
    sfx('copy');
    return;
  }
  e.act = 0.4;
  if (game.foes.filter((o) => o.by === e && !o.dead).length >= COPY.max) return;
  const c = game.foes.filter((o) => !o.f.boss && !o.f.cap && !o.by && inRange(o));
  if (!c.length) return;
  e.aim = pick(c);
  e.act = COPY.warn;
}

/* The virus mail lies still. If the player gets too close, it is triggered and hits everyone around.
   Destroying it beforehand defuses it. */
function virus(e: Foe, d: number, dt: number) {
  if (e.fuse === undefined) {
    if (d < VIRUS.near) {
      e.fuse = VIRUS.warn;
      sfx('fuse');
    }
    return;
  }
  if ((e.fuse -= dt) > 0) return;
  e.dead = 1;
  burst(e.x, e.y, 24, ['#c6f24a', '#6d8a2a', '#ff8a3c', '#fff']);
  sfx('boom');
  game.shake = max(game.shake, 9);
  near(e.x, e.y, VIRUS.r, (o) => {
    const x = o.x - e.x,
      y = o.y - e.y,
      l = hypot(x, y) || 1;
    if (l < VIRUS.r + o.r) hit(o, VIRUS.foeDm, 'virus', (x / l) * 300, (y / l) * 300);
  });
  if (d < VIRUS.r + game.p.r) hurt(e.f.dm * vigor(e) * (1 + workTime() / 600));
}

export function brain(e: Foe, dt: number) {
  if (e.head) {
    guestStep(e, dt);
    return;
  }
  if (!e.f.fly && !e.f.boss && revolve(e, dt)) {
    e.fl -= dt;
    return;
  }
  if (frozen(e, dt)) return;
  const dx = game.p.x - e.x,
    dy = game.p.y - e.y,
    d = hypot(dx, dy) || 1;
  const goal = e.role === 'thief' ? thiefGoal(e, d, dt) : game.p;
  let a = atan2(goal.y - e.y, goal.x - e.x),
    v = e.v;
  const dazzled = (e.dazzled || 0) > 0 && !e.f.boss;
  if (!dazzled) e.act -= dt;
  e.t += dt;
  if (e.role === 'phone') {
    if (d < 220) v = d < 150 ? -v * 0.7 : 0;
    if (e.act <= 0 && d < 420) {
      e.act = 3.2;
      shoot(e.f.shot!, e.x, e.y - 10, a, 165, 9 * vigor(e));
    }
  }
  if (e.role === 'mail') a += sin(e.t * 4) * 0.5;
  if (e.role === 'consultant') {
    if (d < 210) v = d < 150 ? -v * 0.7 : 0;
    near(e.x, e.y, 150, (o) => {
      if (o !== e && !o.f.boss && hypot(o.x - e.x, o.y - e.y) < 150) o.haste = 0.2;
    });
  }
  if (e.role === 'chatterbox') {
    if (d < 62) v = 0;
    if (d < 130) {
      game.p.slow = 0.12;
      if (!((e.sayT || 0) > 0)) {
        e.say = pick(texts.chatter);
        e.sayT = 2.4;
      }
    }
  }
  if (e.role === 'copier') {
    if (d < 230) v = 0;
    if (e.act <= 0) copy(e);
  }
  if (e.role === 'micromanager') {
    if (d < 230) v = d < 170 ? -v * 0.7 : 0;
    watch(e, a, d, dt);
  }
  if (e.role === 'virus') virus(e, d, dt);
  if (e.role === 'report') {
    const lost = 1 - e.hp / e.mh;
    e.size = (1 - (1 - REPORT.size) * lost) * (e.elite ? ELITE.size : 1);
    e.r = e.f.r * e.size;
    v *= 1 + REPORT.haste * lost;
  }
  if (e.role === 'auditor') turnShield(e, a, dt);
  if (e.role === 'council') {
    if (d < 210) v = d < 150 ? -v * 0.7 : 0;
    protect(e);
  }
  if (e.role === 'birthday') handOut(e);
  if (e.role === 'sysadmin') {
    if (d < 230) v = d < 170 ? -v * 0.7 : 0;
    closeOff(e, d);
  }
  if (e.role === 'queuejumper') jumpQueue(e, a, d);
  if ((e.covered || 0) > 0) e.covered! -= dt;
  if ((e.blocked || 0) > 0) e.blocked! -= dt;
  if (d < NEARBY && !e.f.boss) v *= foeSpeedFactor();
  if (!e.f.boss) v *= demand('speed') ?? 1;
  if ((e.haste || 0) > 0) {
    e.haste! -= dt;
    v *= 1.35;
  }
  if (!e.f.boss) {
    if (game.ev?.k === 'fire') {
      e.pt -= dt;
      if (e.pt <= 0) {
        e.pt = rnd(0.7, 1.5);
        e.pan = rnd(0, TAU);
      }
      a = e.pan;
      v = e.v * 1.5;
    } else if (game.ev?.k === 'dark') v *= 0.88;
    if (game.cake && e.lure) {
      const x = game.cake.x - e.x,
        y = game.cake.y - e.y,
        q = hypot(x, y);
      if (q < 750) {
        a = atan2(y, x);
        v = q < 50 ? 0 : e.v;
      }
    }
    /* the good old days of the retiree: everyone walks backwards, but still listens to a desk bell */
    if (working('retiree')) {
      a += PI;
      v = abs(v) || e.v;
      e.tele = e.dash = 0;
    }
    if (working('lead')) [a, v] = quarrel(e, a, v);
    const bell = heard(e);
    if (bell) {
      a = atan2(bell.y - e.y, bell.x - e.x);
      v = hypot(bell.x - e.x, bell.y - e.y) < e.r + 12 ? 0 : e.v;
    }
    const area = bell ? null : waitingArea(e);
    if (area) {
      a = atan2(area.y - e.y, area.x - e.x);
      v = hypot(area.x - e.x, area.y - e.y) < e.r + ABILITIES.receptionist.seat ? 0 : e.v;
    }
  }
  if ((e.confused || 0) > 0 && !e.f.boss) {
    a = e.stray! + sin(e.t * 9) * 0.7;
    v = abs(e.v) * 0.6;
  }
  if (dazzled) v *= STATUS.dazzled.slow!;
  if (e.role === 'sneezer' && sneeze(e, atan2(dy, dx), d)) v = 0;
  if (e.role === 'racer') [a, v] = race(e, a, v, d, dt);
  if (e.flee > 0) v = min(v * 1.25, game.p.v * THEFT.speed);
  if (e.k === 'printer' && e.act <= 0) {
    e.n++;
    const r = e.n % 3 === 0,
      n = r ? 16 : 7;
    for (let i = 0; i < n; i++)
      shoot('sheet', e.x, e.y, r ? (i / n) * TAU : a + (i - 3) * 0.19, r ? 145 : 195, 9);
    e.act = 2.3;
  }
  if (e.k === 'coffeemaker' && !coffeeAttack(e, a, dt)) v = 0;
  if (e.k === 'appraisal' && !appraisalAttack(e, a, dt)) v = 0;
  if (e.k === 'cabinet') cabinetAttack(e, a);
  if (e.k === 'tangle' && !tangleAttack(e, a, dt)) v = 0;
  if (e.k === 'vending' && !vendingAttack(e, a, dt)) v = 0;
  if (e.k === 'dishwasher' && !dishwasherAttack(e, a, dt)) v = 0;
  if (e.k === 'queue') [a, v] = queueMove(e, a, v, d, dt);
  if (e.k === 'shredder' && !shredderAttack(e, a, dt)) v = 0;
  if (e.k === 'consultancy') [a, v] = consultancyMove(e, a, v, d, dt);
  if (e.k === 'golfcart') [a, v] = golfMove(e, a, v, d, dt);
  if (e.board) [a, v] = boardMove(e, a, v, d, dt);
  if (e.k === 'tube' && !tubeAttack(e, a, dt)) v = 0;
  if (e.k === 'dog') [a, v] = dogMove(e, a, v, dt);
  if (e.k === 'forklift') [a, v] = forkliftMove(e, a, v, dt);
  if (e.k === 'sorter' && !sorterAttack(e, a, dt)) v = 0;
  if (e.k === 'rollshelf' && !rollshelfAttack(e, a, dt)) v = 0;
  if (e.k === 'moth') [a, v] = mothMove(e, a, v, d, dt);
  if (e.k === 'privacy' && !privacyAttack(e, dt)) v = 0;
  if (e.k === 'archivist') v = archivistAttack(e, a, v, d, dt);
  if (e.k === 'paystation' && !paystationAttack(e, a)) v = 0;
  if (e.k === 'wrecker' && !wreckerAttack(e, a, dt)) v = 0;
  if (e.k === 'attendant' && !attendantAttack(e, dt)) v = 0;
  if (e.k === 'companycar') [a, v] = companyCarMove(e, a, v, d, dt);
  if (e.k === 'cook') cookAttack(e, a, dt);
  if (e.k === 'hacker' && !hackerAttack(e, a, dt)) v = 0;
  if (e.k === 'update') {
    e.load = (e.load || 0) + dt / 9;
    if (e.load >= 1) {
      e.load = 0;
      e.act = 2.2;
      game.shake = max(game.shake, 10);
      sfx('boom');
      e.say = texts.restart;
      e.sayT = 1.6;
      for (let i = 0; i < 26; i++) shoot('popup', e.x, e.y, (i / 26) * TAU, i % 2 ? 150 : 205, 14);
      for (let i = 0; i < 5; i++) spawn('error', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    } else if (e.act <= 0) {
      e.n++;
      const m = e.n % 3;
      if (m === 1)
        for (let i = 0; i < 7; i++) shoot('popup', e.x, e.y, a + (i - 3) * 0.21, 215, 13);
      else if (m === 2)
        for (let i = 0; i < 6; i++) spawn('error', e.x + rnd(-80, 80), e.y + rnd(-40, 40));
      else
        for (let i = 0; i < 3; i++)
          for (let j = -1; j < 2; j++)
            shoot(
              'popup',
              e.x + cos(a) * i * 26,
              e.y + sin(a) * i * 26,
              a + j * 0.5,
              240 - i * 25,
              13,
            );
      e.act = 2.4;
    }
  }
  /* the boss, also after getting out of the company car */
  if (
    (e.k === 'meeting' || e.k === 'manager' || e.foot) &&
    e.tele <= 0 &&
    e.dash <= 0 &&
    e.act <= 0
  ) {
    e.n++;
    const m = e.n % 3;
    if (m === 1) {
      e.tele = 0.75;
      e.ang = a;
    } else if (e.k === 'meeting') {
      for (let i = 0; i < (m ? 6 : 4); i++)
        spawn(m ? 'mini' : 'cal', e.x + rnd(-70, 70), e.y + rnd(-40, 40));
    } else {
      if (m === 2)
        for (let i = 0; i < 9; i++) shoot('briefcase', e.x, e.y, a + (i - 4) * 0.2, 225, 13);
      else for (let i = 0; i < 20; i++) shoot('briefcase', e.x, e.y, (i / 20) * TAU + e.n, 160, 13);
      e.say = pick(texts.managerTalk);
      e.sayT = 2.4;
    }
    e.act = 2.5;
  }
  if ((e.sayT || 0) > 0) e.sayT! -= dt;
  if (e.tele > 0) {
    e.tele -= dt;
    v = 0;
    if (e.tele <= 0) e.dash = 0.62;
  }
  if (e.dash > 0) {
    e.dash -= dt;
    a = e.ang!;
    v = 520;
    if (e.role === 'queuejumper') shove(e);
  }
  if (e.turn > 0) {
    e.turn -= dt;
    if (e.detour == null) a += e.side * 1.25;
    else if (abs(e.detour - e.x) < 6) {
      if (e.past !== undefined && (e.past - e.y) * e.way! > 0) a = (e.way! * PI) / 2;
      else {
        e.turn = 0;
        e.detour = null;
      }
    } else a = e.detour > e.x ? 0 : PI;
  } else e.detour = null;
  if (e.slow > 0) {
    e.slow -= dt;
    v *= 0.45;
  }
  if (!e.f.fly && !e.f.boss) {
    v *= marbleFactor(e);
    [a, v] = slip(e, a, v, dt);
  }
  e.x += (cos(a) * v + e.kx) * dt;
  e.y += (sin(a) * v + e.ky) * dt;
  if (!e.f.fly && !e.f.boss) carry(e, dt);
  const q = max(0, 1 - dt * FADE);
  e.kx *= q;
  e.ky *= q;
  e.fl -= dt;
  e.cup -= dt;
  /* nobody pushes whoever is charging or racing off their line */
  if (!e.f.boss && !(e.dash > 0 || (typeof e.race === 'number' && e.race > 0)))
    near(e.x, e.y, e.r - 30, (o) => {
      if (o === e || o.f.boss) return;
      const x = e.x - o.x,
        y = e.y - o.y,
        m = (e.r + o.r) * 0.82,
        l = x * x + y * y;
      if (l < m * m && l > 0.01) {
        const s = sqrt(l),
          u = (m - s) * 0.22;
        e.x += (x / s) * u;
        e.y += (y / s) * u;
      }
    });
  if (!e.f.fly && !e.f.boss) {
    const { x, y } = e,
      q: (Partial<Pick<Furniture, 'wide' | 'narrow'>> & Block) | null = solid(e);
    if (q && typeof e.race === 'number' && e.race > 0) bounceRacer(e, e.x - x, e.y - y);
    else if (q && e.turn <= 0) {
      if (!q.wide) e.turn = 0.45;
      else if (abs(e.x - q.x) < q.w) {
        const m = q.y - q.h / 2;
        if (e.y > m !== goal.y > m) {
          const l = q.x - q.w - e.r - 7,
            u = q.x + q.w + e.r + 7;
          e.detour = abs(e.x - l) + abs(goal.x - l) < abs(e.x - u) + abs(goal.x - u) ? l : u;
          e.turn = 4;
          /* in narrow aisles they walk all the way past the shelf, otherwise they would turn back too early */
          if (q.narrow) {
            e.way = goal.y > m ? 1 : -1;
            e.past = e.way > 0 ? q.y + e.r : q.y - q.h - e.r;
          } else e.past = undefined;
        }
      } else if (e.y < q.y && e.y > q.y - q.h) e.turn = 0.45;
    }
  }
  /* the virus mail only does damage through its explosion */
  if (
    e.role !== 'virus' &&
    !((e.under || 0) > 0) &&
    /* busy with each other */
    (e.f.boss || !working('lead')) &&
    d < e.r + game.p.r - 2
  )
    hurt(e.f.dm * (e.elite ? ELITE.dm : 1) * vigor(e) * (1 + workTime() / 600));
  if (e.k === 'queue') queueFollow(e);
  const [A, B] = field();
  if (abs(dx) > A + 260 || abs(dy) > B + 260) [e.x, e.y] = rim();
}
