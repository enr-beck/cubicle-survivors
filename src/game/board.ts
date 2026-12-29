/* The board: three bosses who protect each other. Only the one who has the floor attacks and is
   fully vulnerable. Values are in BOARD in src/data/foes.ts. */
import { TAU, PI, atan2, cos, hypot, max, min, rnd, sin } from '../util.ts';
import { BOARD } from '../data/foes.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { hurt, shoot, spawn } from './combat.ts';
import { burst } from './debris.ts';
import { toSegment } from './executive.ts';
import { solid } from './map.ts';
import type { Board, Foe } from '../types.ts';

const alive = (board: Board) => board.members.filter((e) => !e.dead);

/* The two others join on the first step */
function convene(e: Foe) {
  const board = { members: [e], speaker: null, t: 0, swap: null };
  e.board = board;
  for (const k of BOARD.members) {
    if (k === e.k) continue;
    const o = spawn(k, e.x + rnd(-90, 90), e.y + rnd(-90, 90));
    o.board = board;
    board.members.push(o);
  }
}

function giveFloor(board: Board, e: Foe, left: Foe[]) {
  board.speaker = e;
  board.t = BOARD.turn[left.length - 1]!;
  e.act = 0.7;
  e.say = texts.boardTalk[e.k as keyof typeof texts.boardTalk];
  e.sayT = 2;
  sfx('gavel');
}

/* Runs the meeting: who has the floor, who is shielded, who swaps places. */
export function updateBoards(dt: number) {
  for (const e of [...game.foes])
    if (BOARD.members.includes(e.k) && !e.board && !e.dead) convene(e);
  for (const board of new Set(game.foes.filter((e) => e.board).map((e) => e.board!))) {
    const left = alive(board);
    if (!left.length) continue;
    board.t -= dt;
    if (!board.speaker || board.speaker.dead || (board.t <= 0 && left.length > 1)) {
      const { members } = board,
        from = members.indexOf(board.speaker!);
      for (let i = 1; i <= members.length; i++) {
        const next = members[(from + i) % members.length]!;
        if (next.dead) continue;
        giveFloor(board, next, left);
        break;
      }
    }
    for (const e of left) e.guarded = e !== board.speaker;
    if (board.swap && (board.swap.t -= dt) <= 0) restructure(board);
  }
  updateStrikes(dt);
}

/* Restructuring: everyone moves to the next one's place, and notices fly in circles from all of them */
function restructure(board: Board) {
  const { spots } = board.swap!;
  board.swap = null;
  sfx('boom');
  game.shake = max(game.shake, 6);
  const left = spots.filter((q) => !q.e.dead),
    n = left.length > 1 ? 10 : 20;
  for (const { e, x, y } of left) {
    burst(e.x, e.y, 10, ['#fff', '#d9c8f0', '#8a5cc8']);
    Object.assign(e, { x, y });
    for (let i = 0; i < n; i++) shoot('notice', x, y, (i / n) * TAU + x, 150, 12);
  }
}

/* Where they will jump is fixed with the announcement */
function announceSwap(e: Foe) {
  const board = e.board!,
    left = alive(board),
    { p } = game;
  board.swap = {
    t: BOARD.warn.swap,
    spots: left.map((o, i) => {
      const next = left[(i + 1) % left.length]!,
        a = rnd(0, TAU),
        /* on her own she swaps with a free spot nearby */
        q =
          next === o
            ? { x: p.x + cos(a) * 200, y: p.y + sin(a) * 200, r: o.r }
            : { x: next.x, y: next.y, r: o.r };
      solid(q);
      return { e: o, x: q.x, y: q.y };
    }),
  };
}

/* Zigzag from the chairwoman through the player */
function course(e: Foe): [number, number][] {
  const { p } = game,
    a = atan2(p.y - e.y, p.x - e.x),
    length = max(420, hypot(p.x - e.x, p.y - e.y) + 220),
    n = 8;
  return Array.from({ length: n + 1 }, (_, i) => {
    const l = (i / n) * length,
      side = i === 0 ? 0 : (i % 2 ? 1 : -1) * 38;
    return [e.x + cos(a) * l - sin(a) * side, e.y + sin(a) * l + cos(a) * side];
  });
}

/* Straight stroke through the player, each in a different direction */
function stroke(e: Foe): [number, number][] {
  const { p } = game,
    a = e.pen! + e.serve! * (PI / 3);
  return [-1, 1].map((s) => [p.x + cos(a) * s * 520, p.y + sin(a) * s * 520]);
}

function updateStrikes(dt: number) {
  for (const q of game.strikes) {
    const before = q.t;
    q.t -= dt;
    if (before > 0 && q.t <= 0) {
      sfx(q.k === 'pen' ? 'pen' : 'power');
      game.shake = max(game.shake, 4);
    }
    if (q.t > 0 || q.hit) continue;
    const { p } = game,
      reach = BOARD.width + p.r * 0.5;
    if (!q.points.slice(1).some((to, i) => toSegment(p, q.points[i]!, to) < reach)) continue;
    q.hit = true;
    hurt(BOARD.dm[q.k]);
    if (game.state !== 'play') return;
  }
  game.strikes = game.strikes.filter((q) => q.t > -BOARD.live);
}

/* Only whoever has the floor attacks. a is the direction to the player. */
function attack(e: Foe, a: number, alone: boolean) {
  e.n++;
  const pace = alone ? 0.75 : 1;
  if (e.k === 'ceo') {
    e.serve = alone ? 4 : 3;
    e.next = 0;
    e.act = 3 * pace;
  } else if (e.k === 'cfo') {
    if (e.n % 2) {
      e.serve = 3;
      e.next = 0;
      e.pen = rnd(0, PI);
      e.act = 2.8 * pace;
    } else {
      for (let i = -3; i < 4; i++) shoot('coin', e.x, e.y, a + i * 0.19, 215, 12);
      if (alone) for (let i = 0; i < 14; i++) shoot('coin', e.x, e.y, (i / 14) * TAU, 150, 12);
      e.act = 1.7 * pace;
    }
  } else if (e.n % 2) {
    announceSwap(e);
    e.say = texts.boardTalk.swap;
    e.sayT = 1.8;
    e.act = (BOARD.warn.swap + 1.6) * pace;
  } else {
    for (let i = -2; i < 3; i++) shoot('notice', e.x, e.y, a + i * 0.24, 205, 12);
    e.act = 1.7 * pace;
  }
}

/* Returns direction and speed. Whoever has the floor comes closer, the others stay beside and behind. */
export function boardMove(e: Foe, a: number, v: number, d: number, dt: number): [number, number] {
  const { board } = e;
  if (!board) return [a, v];
  const left = alive(board),
    alone = left.length === 1;
  if ((e.serve || 0) > 0 && (e.next! -= dt) <= 0) {
    e.serve!--;
    e.next = 0.5;
    const pen = e.k === 'cfo';
    game.strikes.push({
      k: pen ? 'pen' : 'course',
      points: pen ? stroke(e) : course(e),
      t: BOARD.warn.strike,
    });
  }
  if (board.swap) return [a, 0];
  if (e === board.speaker) {
    if (e.act <= 0) attack(e, a, alone);
    return [a, v];
  }
  const q = board.speaker!,
    back = atan2(q.y - game.p.y, q.x - game.p.x),
    side = left.filter((o) => o !== q).indexOf(e) ? 1 : -1,
    x = q.x + cos(back + side * 1.1) * 120 - e.x,
    y = q.y + sin(back + side * 1.1) * 120 - e.y,
    l = hypot(x, y);
  return [atan2(y, x), min(v * 1.5, l * 3)];
}
