/* Draws the title picture and the playing field. */
import type {
  Bell,
  Typewriter,
  Block,
  Board,
  Body,
  Cable,
  Chute,
  Companion,
  Convoy,
  Firm,
  Foe,
  FoeId,
  Furniture,
  Game,
  Gust,
  Hook,
  Jet,
  Lane,
  LookId,
  PlaceId,
  Plant,
  Player,
  Point,
  RevolvingDoor,
  Scan,
  Shot,
  Skid,
  Swing,
  Tray,
  WeaponId,
} from '../types.ts';
import type { Car } from '../game/carpark.ts';
import type { XY } from './types.ts';
import {
  random,
  TAU,
  PI,
  sin,
  floor,
  $,
  min,
  rnd,
  abs,
  cos,
  atan2,
  hypot,
  clamp,
  max,
} from '../util.ts';
import { g, calm, shaking, cam, W, H, Z, D, vis } from '../canvas.ts';
import { pen, line, INK, poly, box } from './primitives.ts';
import { star as starPath } from './variant-art.ts';
import { ART } from './art.ts';
import { OUTFITS } from './outfits.ts';
import { floorPattern } from './floors.ts';
import { ground } from './ground.ts';
import { titleCast } from './title.ts';
import { simpleTint } from './daylight.ts';
import { drawDecor } from './decor.ts';
import { drawPuddle } from './puddles.ts';
import { drawArrows } from './arrows.ts';
import { glint, put, putEyes, putMid, putShadow, clearSprites } from './sprites.ts';
import { blinks, frameAt, poseAt, posed } from './motion.ts';
import {
  beam,
  drawBits,
  drawLight,
  drawMuzzles,
  drawShockwaves,
  foeLight,
  furnitureEffects,
  light,
  steam,
  trail,
} from './effects.ts';
import { someEffects } from './level.ts';
import {
  AUDIT,
  BOARD,
  CONSULTANCY,
  COPY,
  COUNCIL,
  FOE,
  APPRAISAL,
  COFFEE,
  DOG,
  FORKLIFT,
  ARCHIVIST,
  ATTENDANT,
  COMPANY_CAR,
  PAYSTATION,
  PRIVACY,
  ROLLSHELF,
  GAZE,
  GOLF,
  SHRED,
  SNEEZE,
  SORTER,
  TANGLE,
  TAPE,
  TREAT,
  TUBE,
  VENDING,
  VIRUS,
  WRECKER,
} from '../data/foes.ts';
import { ELITE, LETTERS, ROLL } from '../data/days.ts';
import { BELL, DUCK, FAN, PAINT, SYRINGE, TYPE } from '../data/weapons.ts';
import { FIND, MATERIALS } from '../data/materials.ts';
import { variantId, variantOf, weaponDrawing, weaponLevel } from '../game/variants.ts';
import {
  hasGoldenShots,
  isGolden,
  rollingChair,
  shotColor,
  shotDrawing,
  shotTint,
  weaponTint,
} from '../game/looks.ts';
import { RING_HALF, ringGaps } from '../game/overload.ts';
import { isDazzling, mugReach } from '../game/specials.ts';
import { texts } from '../i18n.ts';
import { S } from '../save.ts';
import { armedLevel, clockTime, game, outsideRun, rangeFactor, working } from '../state.ts';
import {
  BAY,
  BELT,
  LAMPS,
  LANE,
  beltRow,
  cableState,
  CS,
  laneRow,
  MARBLE,
  marbleColumn,
  marbleRow,
  props,
} from '../game/map.ts';
import { erased } from '../game/ability.ts';
import { skill } from '../game/seminars.ts';
import { mopAngle } from '../game/mop.ts';
import { RING } from '../game/bell.ts';
import { PLING } from '../game/typewriter.ts';
import { SPLASH } from '../game/syringe.ts';
import { inBeam } from '../game/flashlight.ts';
import { CHUTE, chuteWait, laneAngles, laneRuns, scanAngle, STRAY } from '../game/mailroom.ts';
import { DOOR, doorAngle } from '../game/executive.ts';
import {
  barrierState,
  barrierX,
  carsOn,
  convoyLanes,
  convoyX,
  flashCones,
  TRAFFIC,
} from '../game/carpark.ts';
import { gateArms, hookTip, SIDES, towedMiddle, towX } from '../game/carpark-bosses.ts';
import { teeAngles } from '../game/executive-bosses.ts';
import { drawPromotion } from './promotion.ts';
import { drawGloom, inLight, lampPower } from './gloom.ts';
import { LADLE, SKID, SURF, trayAt } from '../game/canteen.ts';
import { GOLD, LOOKS } from '../data/looks.ts';
import { companionWaits } from '../game/companion.ts';
import { cloudSpot } from '../game/colleagues.ts';
import { jetAngle } from '../game/office-bosses.ts';
import { STEAM } from '../game/canteen-bosses.ts';
import { liftDoors } from '../game/marathon.ts';
import { QUIP } from '../data/quips.ts';
import { rollPause } from '../game/roll.ts';
import { POP } from '../game/sticky.ts';
import { dabRadius } from '../game/paint.ts';
import { SWAP } from '../game/server-bosses.ts';

type Gate = NonNullable<Game['gate']>;
type Question = NonNullable<Game['question']>;
type Beam = Game['beams'][number];
type TrayPosition = ReturnType<typeof trayAt>;
/* Everything that drives on a lane. k: its drawing, otherwise look says which car it is */
type Vehicle = Omit<Car, 'id' | 'look'> & { look?: number; k?: string };
/* Swing of a step, place, rotation and size of an enemy */
type Placement = [number, number, number, number, number, number];
/* What stands on the floor, from back to front: its lower edge, its kind and itself */
type Standing =
  | [number, 1, Furniture]
  | [number, 2, Foe]
  | [number, 3, Player]
  | [number, 4, NonNullable<Game['cake']>]
  | [number, 5, Plant]
  | [number, 6, TrayPosition]
  | [number, 7 | 8, RevolvingDoor]
  | [number, 9, Game['fragile'][number]]
  | [number, 10, Game['strays'][number]]
  | [number, 11, Point]
  | [number, 12, Vehicle]
  | [number, 13, [number, number]]
  | [number, 14, NonNullable<Game['wreck']>]
  | [number, 15, Block]
  | [number, 16, Game['tapes'][number]]
  | [number, 17, Game['crates'][number]]
  | [number, 18, Game['towed'][number]]
  | [number, 19, Game['charts'][number]]
  | [number, 20, Companion]
  | [number, 21, Typewriter];

/* Conveyor belt running to the right: rubber with arrows between two rails, as high as the belt */
const beltImage = (half: number, rail: string) => {
  const c = document.createElement('canvas'),
    h = half * 2;
  c.width = 64;
  c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#474c60';
  x.fillRect(0, 0, 64, h);
  x.fillStyle = 'rgba(20,18,34,.35)';
  for (const u of [0, 32]) x.fillRect(u, 0, 3, h);
  x.strokeStyle = '#8b93ae';
  x.lineWidth = 7;
  x.lineCap = x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(22, half - 20);
  x.lineTo(42, half);
  x.lineTo(22, half + 20);
  x.stroke();
  for (const [y, w, col] of [
    [0, 9, '#1f1a24'],
    [1.5, 6, rail],
  ] as const) {
    x.fillStyle = col;
    x.fillRect(0, y, 64, w);
    x.fillRect(0, h - y - w, 64, w);
  }
  return g.createPattern(c, 'repeat')!;
};
const BELTS = {
  room: beltImage(BELT.half, '#c99a35'),
  sorter: beltImage(SORTER.lane.half, '#dc3a35'),
};
/* Draws a belt of the given length along the x-axis, moving by shift */
function drawBelt(
  pattern: CanvasPattern,
  from: number,
  length: number,
  half: number,
  shift: number,
) {
  g.save();
  const s = ((shift % 64) + 64) % 64;
  g.translate(s, -half);
  g.fillStyle = pattern;
  g.fillRect(from - s, 0, length, half * 2);
  g.restore();
}
function drawBelts(a: number, b: number) {
  for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++) {
    const dir = beltRow(j);
    if (!dir) continue;
    g.save();
    g.translate(cam.x, j * CS);
    g.fillStyle = 'rgba(20,24,38,.35)';
    g.fillRect(-a, -BELT.half - 5, a * 2, BELT.half * 2 + 14);
    /* mirrored, the arrows then point to the left */
    g.scale(dir, 1);
    drawBelt(BELTS.room, -a, a * 2, BELT.half, game.T * BELT.v - dir * cam.x);
    g.restore();
  }
}
/* Marked spot below a chute, with the growing shadow of the next parcel */
function drawChute(q: Chute) {
  const { r } = CHUTE,
    wait = chuteWait(q);
  g.strokeStyle = 'rgba(255,217,74,.75)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      g.moveTo(q.x + u * r, q.y + v * (r * 0.75 - 14));
      g.lineTo(q.x + u * r, q.y + v * r * 0.75);
      g.lineTo(q.x + u * (r - 14), q.y + v * r * 0.75);
    }
  g.stroke();
  if (wait < CHUTE.warn) drawMark(q.x, q.y, r, r * 0.75, 1 - wait / CHUTE.warn);
}
/* Belts of the sorting machine: outlined in red during the announcement, then running towards it */
function drawSorterLanes(q: Lane) {
  const { half, length, warn, last, pull } = SORTER.lane,
    run = laneRuns(q);
  for (const a of laneAngles(q)) {
    g.save();
    g.translate(q.x, q.y);
    g.rotate(a + PI);
    if (run) {
      g.globalAlpha = min(1, q.t * 3);
      g.fillStyle = INK;
      g.fillRect(-length - 4, -half - 3, length, half * 2 + 6);
      drawBelt(BELTS.sorter, -length, length, half, (last - q.t) * pull);
    } else {
      const k = 1 - (q.t - last) / warn;
      g.globalAlpha = 0.3;
      g.fillStyle = '#dc3a35';
      g.fillRect(-length, -half, length, half * 2);
      g.fillRect(-length * k, -half, length * k, half * 2);
      g.globalAlpha = 1;
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.strokeRect(-length, -half, length, half * 2);
    }
    g.restore();
  }
}
/* Openings the pneumatic tube may come out of, brighter and brighter */
function drawHoles(e: Foe, t: number) {
  const { r, warn } = TUBE,
    k = 1 - e.under! / warn;
  for (const q of e.holes!) {
    drawMark(q.x, q.y, r, r * 0.75, k);
    dotE(q.x, q.y, r * 0.72, r * 0.5, '#5b6488');
    dotE(q.x, q.y, r * 0.6, r * 0.4, '#17131d');
    const on = calm ? 0.8 : 0.65 + 0.35 * sin(t * 26);
    g.globalAlpha = on;
    g.strokeStyle = '#8fdcff';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(q.x, q.y, r * 0.6, r * 0.4, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
    light(q.x, q.y, 80, '#8fdcff', 0.5 * k);
  }
}
/* Where the guard dog is about to leap, the forklift to charge or the giant moth to swoop, with an arrow at the end */
function drawLeap({ x, y, r, leap }: Foe) {
  const q = leap!;
  if (q.a === null) return;
  const k = 1 - max(0, q.t) / q.warn;
  g.save();
  g.translate(x, y);
  g.rotate(q.a);
  g.fillStyle = '#dc3a35';
  g.globalAlpha = 0.28;
  g.fillRect(0, -r * 0.75, q.left, r * 1.5);
  g.fillRect(0, -r * 0.75, q.left * k, r * 1.5);
  g.globalAlpha = 0.9;
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.lineCap = g.lineJoin = 'round';
  g.strokeRect(0, -r * 0.75, q.left, r * 1.5);
  g.beginPath();
  g.moveTo(q.left - 34, -16);
  g.lineTo(q.left - 14, 0);
  g.lineTo(q.left - 34, 16);
  g.stroke();
  g.restore();
}
/* Cone of the bark: outlined during the announcement, then sound waves */
function drawBark(e: Foe, t: number) {
  const { range, half, warn, last } = DOG.bark,
    on = e.bark! <= last;
  g.save();
  g.translate(e.x, e.y);
  g.rotate(e.ang!);
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, range, -half, half);
  g.closePath();
  g.globalAlpha = on ? 0.3 : 0.14 + 0.16 * (1 - (e.bark! - last) / warn);
  g.fillStyle = '#ffd94a';
  g.fill();
  g.globalAlpha = 0.9;
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.lineWidth = 3;
  if (!on) g.setLineDash([14, 10]);
  g.stroke();
  g.setLineDash([]);
  if (on)
    for (let i = 0; i < 4; i++) {
      const k = calm ? (i + 1) / 5 : (t * 2.6 + i / 4) % 1;
      g.globalAlpha = 1 - k;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(0, 0, 40 + k * (range - 50), -half * 0.8, half * 0.8);
      g.stroke();
    }
  g.restore();
}
/* What the bosses at 12:00 and 15:00 announce, also visible during a power cut */
function drawMailroomMarks(e: Foe, t: number) {
  if (e.under && e.under > 0) drawHoles(e, t);
  if (e.leap) drawLeap(e);
  if (e.bark && e.bark > 0) drawBark(e, t);
  if (e.fall && e.fall > 0) {
    const { length, half, warn } = VENDING.fall;
    drawStrip(e.x, e.y, e.ang!, length, half, 1 - e.fall / warn);
  }
  if (e.hook && e.hook.t > 0)
    drawStrip(e.x, e.y, e.hook.a, e.hook.len, WRECKER.hook.r + 6, 1 - e.hook.t / WRECKER.hook.warn);
  if (e.slam && e.slam > 0)
    drawMark(e.x, e.y, WRECKER.slam.r, WRECKER.slam.r, 1 - e.slam / WRECKER.slam.warn);
}
/* Where a towed car is about to land */
function drawTowedMark(q: Game['towed'][number]) {
  const { w, warn } = WRECKER.cars;
  if (q.t > 0) drawMark(q.x, towedMiddle(q), w + 6, w * 0.8, 1 - q.t / warn);
}
/* Rope of the tow truck from the top of its crane to the hook, or straight down while it does not need it */
function drawHook(e: Foe, t: number) {
  const side = facing(e),
    x = e.x - side * 84,
    y = e.y + e.r - 152,
    out = e.hook && e.hook.t <= 0,
    /* it swings over the truck until it comes down */
    swing = calm ? 0 : sin(t * 3 + e.x * 0.02) * 0.12,
    tip =
      e.slam && e.slam > 0
        ? { x: e.x, y: e.y - 190 + max(0, 0.2 - e.slam) * 900 }
        : out
          ? hookTip(e as Foe & { hook: Hook })
          : { x: x + sin(swing) * 40, y: y + cos(swing) * 40 },
    a = atan2(tip.y - y, tip.x - x);
  g.lineCap = 'round';
  for (const [w, c, dash] of [
    [7, INK, []],
    [3.4, '#c7d0dc', [7, 5]],
  ] as const) {
    g.setLineDash(dash);
    line(
      g,
      [
        [x, y],
        [tip.x, tip.y],
      ],
      w,
      c,
    );
  }
  g.setLineDash([]);
  if (out) shade(tip.x, tip.y + 14, 13);
  putMid(
    'towhook',
    tip.x,
    tip.y,
    out ? a - PI / 2 : e.slam && e.slam > 0 ? 0 : -swing,
    e.slam && e.slam > 0 ? 1.7 : 1.05,
  );
}
/* Bar of the consultants' chart: marked on the floor, then it shoots up for a moment */
const BAR_COLORS = ['#dc3a35', '#ff9a3c', '#ffd94a', '#9fce63', '#5cae5a'];
function drawChartMark(q: Game['charts'][number]) {
  if (q.t > 0) drawMark(q.x, q.y, q.r, q.r * CONSULTANCY.chart.flat, 1 - q.t / q.n);
}
function drawChartBar(q: Game['charts'][number]) {
  const { last, flat } = CONSULTANCY.chart,
    k = -q.t / last,
    /* out quickly, back slowly */
    h = (46 + q.i * 24) * (k < 0.2 ? k * 5 : 1 - ((k - 0.2) / 0.8) ** 3),
    w = q.r * 0.9,
    color = BAR_COLORS[q.i % BAR_COLORS.length]!;
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(q.x, q.y, w, w * flat, 0, 0, PI);
  g.lineTo(q.x - w, q.y - h);
  g.ellipse(q.x, q.y - h, w, w * flat, 0, PI, TAU);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.3)';
  g.fillRect(q.x - w * 0.72, q.y - h + w * 0.3, w * 0.22, h);
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(q.x, q.y - h, w, w * flat, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fill();
  g.stroke();
}
/* Line between the two consultants: thin and dashed first, then their health flows along it */
function drawLink({ members, link }: Firm, t: number) {
  const [one, two] = members as [Foe, Foe],
    on = link!.t <= 0,
    way: XY[] = [
      [one.x, one.y],
      [two.x, two.y],
    ];
  g.save();
  g.lineCap = 'round';
  if (!on) g.setLineDash([10, 14]);
  g.globalAlpha = on ? 0.9 : 0.75;
  line(g, way, on ? 13 : 8);
  line(g, way, on ? 8 : 4, on ? '#5cae5a' : '#c9f5d2');
  g.setLineDash([]);
  if (on) {
    line(g, way, 2.6, '#c9f5d2');
    g.globalAlpha = 1;
    /* little crosses run in both directions */
    for (let i = 0; i < 6; i++) {
      const k = calm ? (i + 0.5) / 6 : (t * 0.5 + i / 6) % 1,
        w = i % 2 ? k : 1 - k,
        x = one.x + (two.x - one.x) * w,
        y = one.y + (two.y - one.y) * w;
      for (const [s, c] of [
        [9, INK],
        [4.5, '#fff'],
      ] as const) {
        const plus = (u: number, v: number) =>
          line(
            g,
            [
              [x - u, y - v],
              [x + u, y + v],
            ],
            s,
            c,
          );
        plus(7, 0);
        plus(0, 7);
      }
    }
  }
  g.restore();
}
const drawLinks = (t: number) => {
  for (const firm of new Set(game.foes.map((e) => e.firm))) if (firm?.link) drawLink(firm, t);
};
/* Where a crate of the forklift is about to land */
function drawCrateMark(q: Game['crates'][number]) {
  const { w, h, warn } = FORKLIFT.crate;
  if (q.t > 0) drawMark(q.x, q.y - h / 2, w + 6, h * 0.7, 1 - q.t / warn);
}
/* Where a fragile parcel is about to land */
function drawFragileMark(q: Game['fragile'][number]) {
  const { r, warn } = SORTER.fragile;
  if (q.t > 0) drawMark(q.x, q.y, r, r * 0.75, 1 - q.t / warn);
}
/* Scanner: the area it will sweep, then the beam */
function drawScan(q: Scan) {
  const { sweep, length, warn } = SORTER.scan,
    to = q.from + q.dir * sweep,
    wedge = (from: number) => {
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.arc(q.x, q.y, length, from, to, q.dir < 0);
      g.closePath();
    };
  g.globalAlpha = 0.24;
  g.fillStyle = '#dc3a35';
  wedge(scanAngle(q));
  g.fill();
  if (q.t < 0) {
    g.globalAlpha = 0.9;
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.setLineDash([14, 10]);
    g.stroke();
    g.setLineDash([]);
  }
  g.globalAlpha = q.t < 0 ? 0.35 + 0.4 * (1 + q.t / warn) : 1;
  const a = scanAngle(q),
    ends: [XY, XY] = [
      [q.x, q.y - 20],
      [q.x + cos(a) * length, q.y + sin(a) * length],
    ];
  g.lineCap = 'round';
  if (q.t >= 0) {
    beam(...ends, 16, '#ff3a30');
    line(g, ends, SORTER.scan.half * 2, '#dc3a35');
  }
  line(g, ends, 5, '#fff');
  g.globalAlpha = 1;
}
/* Visible marble lanes, with a golden trim towards the carpet */
function drawMarble(a: number, b: number) {
  const w = MARBLE.half,
    rows: number[] = [],
    columns: number[] = [];
  for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++)
    if (marbleRow(j)) rows.push(j * CS);
  for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
    if (marbleColumn(i)) columns.push(i * CS);
  /* The marble also covers a bought floor, because you are faster on it. All trims first, then all slabs, so the crossings stay open */
  for (const [extra, fill] of [
    [7, 'rgba(40,14,28,.5)'],
    [4, '#b58d45'],
    [0, ground('marble')],
  ] as const) {
    g.fillStyle = fill;
    for (const y of rows) g.fillRect(cam.x - a, y - w - extra, a * 2, (w + extra) * 2);
    for (const x of columns) g.fillRect(x - w - extra, cam.y - b, (w + extra) * 2, b * 2);
  }
}
/* Lanes with their direction and stop lines, and the parking bays in between */
function drawRoads(a: number, b: number) {
  const left = cam.x - a,
    from = floor(left / CS),
    to = (cam.x + a) / CS + 1;
  g.lineCap = 'butt';
  for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++) {
    const dir = laneRow(j),
      y = j * CS;
    if (!dir) {
      /* painted lines between the cars */
      g.strokeStyle = 'rgba(238,240,232,.5)';
      g.lineWidth = 4;
      g.beginPath();
      for (let i = from * 3 - 2; i <= to * 3; i++) {
        const x = (i + 0.5) * BAY.x;
        g.moveTo(x, y + BAY.y - 122);
        g.lineTo(x, y + BAY.y + 12);
      }
      g.stroke();
      continue;
    }
    g.fillStyle = '#4d505b';
    g.fillRect(left, y - LANE.half, a * 2, LANE.half * 2);
    g.fillStyle = 'rgba(238,240,232,.75)';
    for (const s of [-1, 1]) g.fillRect(left, y + s * (LANE.half - 5) - 2, a * 2, 4);
    /* arrows */
    g.fillStyle = 'rgba(238,240,232,.42)';
    for (let i = from; i <= to; i++) {
      const x = i * CS;
      g.beginPath();
      for (const [u, v] of [
        [48, 0],
        [14, -19],
        [14, -6],
        [-48, -6],
        [-48, 6],
        [14, 6],
        [14, 19],
      ] as const)
        g.lineTo(x + u * dir, y + v);
      g.fill();
    }
    g.fillStyle = 'rgba(238,240,232,.8)';
    for (let k = floor(left / TRAFFIC.stretch) - 1; barrierX(k) < cam.x + a + 60; k++)
      g.fillRect(barrierX(k) - dir * 26 - 4, y - LANE.half + 8, 8, LANE.half * 2 - 16);
  }
}
/* Light of the headlights on the ground. It reaches as far as the car gets until it can no longer be avoided. */
function drawHeadlights({ x, y, dir, v }: Vehicle) {
  const from = x + dir * TRAFFIC.w,
    l = 90 + v * TRAFFIC.look,
    c = g.createLinearGradient(from, 0, from + dir * l, 0);
  c.addColorStop(0, 'rgba(255,240,160,.62)');
  c.addColorStop(0.75, 'rgba(255,240,160,.34)');
  c.addColorStop(1, 'rgba(255,240,160,0)');
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(from, y - 14);
  g.lineTo(from + dir * l, y - 40);
  g.lineTo(from + dir * l, y + 40);
  g.lineTo(from, y + 14);
  g.fill();
}
function drawCar(q: Vehicle, t: number, k = CARS[q.look!]!) {
  g.fillStyle = 'rgba(12,16,30,.38)';
  g.beginPath();
  g.ellipse(q.x, q.y + 18, 80, 17, 0, 0, TAU);
  g.fill();
  put(k, frameAt(q.v > 5 ? t * 16 : null), q.x, q.y + 24, 0, q.dir);
  light(q.x + q.dir * 82, q.y - 8, 60, '#ffeeb0', 0.6);
}
const CARS = ['car', 'car2', 'car3'];
const TOWED = ['parkedcar', 'parkedcar2', 'parkedcar3'];
/* Barrier with its light, the arm swings up from the post at the back */
function drawBarrier(x: number, cy: number, t: number) {
  const { state, t: since } = barrierState(cy),
    y = cy * CS - LANE.half - 8,
    up = state === 2 ? min(1, since * 3) : state === 0 ? max(0, 1 - since * 3) : 0,
    w = (up * PI) / 2.2,
    l = LANE.half * 2 + 12,
    at = (k: number): XY => [x + sin(w) * k * 0.22, y - 30 + cos(w) * l * k - sin(w) * l * k],
    blink = state === 1 && (calm || sin(t * 16) > -0.2);
  shade(x, y + 2, 17);
  g.lineCap = 'round';
  line(g, [at(0), at(1)], 13);
  line(g, [at(0), at(1)], 7.5, '#fff');
  g.lineCap = 'butt';
  for (const k of [0.08, 0.36, 0.64, 0.88]) line(g, [at(k), at(min(1, k + 0.14))], 7.5, '#dc3a35');
  pen(g);
  box(g, x - 11, y - 44, 22, 46, 4, '#ff9a3c');
  dotE(x, y - 48, 9, 9, INK);
  dotE(
    x,
    y - 48,
    6,
    6,
    state === 2 ? '#7ce08a' : blink ? '#ffd94a' : state ? '#8a7430' : '#dc3a35',
  );
  if (blink) light(x, y - 48, 90, '#ffd94a', 0.9);
}
/* Skid marks of the company car, shiny because they are slippery */
function drawSkid(q: Skid) {
  const l = hypot(q.x2 - q.x1, q.y2 - q.y1) || 1,
    u = ((q.y2 - q.y1) / l) * 17,
    v = ((q.x1 - q.x2) / l) * 17;
  g.lineCap = 'round';
  g.globalAlpha = min(1, q.t * 1.5);
  line(
    g,
    [
      [q.x1, q.y1 + 16],
      [q.x2, q.y2 + 16],
    ],
    SKID * 2,
    'rgba(150,190,220,.28)',
  );
  for (const s of [-1, 1])
    for (const [w, c] of [
      [13, 'rgba(24,20,34,.8)'],
      [3, 'rgba(200,225,240,.55)'],
    ] as const)
      line(
        g,
        [
          [q.x1 + u * s, q.y1 + 16 + v * s],
          [q.x2 + u * s, q.y2 + 16 + v * s],
        ],
        w,
        c,
      );
  g.globalAlpha = 1;
}
/* What the company car announces: its line, the cones of the headlights and the lanes of the motorcade */
function drawCompanyCarMarks(e: Foe) {
  const { throttle, flash } = COMPANY_CAR;
  if (typeof e.race === 'object' && e.race && e.race.t > 0) {
    const k = 1 - e.race.t / throttle.warn,
      half = e.r * 0.9;
    g.save();
    g.translate(e.x, e.y);
    g.rotate(e.race.a);
    g.fillStyle = '#dc3a35';
    g.globalAlpha = 0.3;
    g.fillRect(0, -half, throttle.length + e.r, half * 2);
    g.fillRect(0, -half, (throttle.length + e.r) * k, half * 2);
    g.globalAlpha = 1;
    g.strokeStyle = '#fff';
    g.lineWidth = 4;
    g.strokeRect(0, -half, throttle.length + e.r, half * 2);
    g.restore();
  }
  if (e.beams) {
    const { t } = e.beams,
      k = 1 - max(0, t) / flash.warn;
    for (const a of flashCones(e.beams)) {
      const cone = (r: number) => {
        g.beginPath();
        g.moveTo(e.x, e.y);
        g.arc(e.x, e.y, r, a - flash.half, a + flash.half);
        g.closePath();
      };
      cone(flash.length);
      g.globalAlpha = t > 0 ? 0.3 : 0.9;
      g.fillStyle = t > 0 ? '#ff9a3c' : '#fffbe0';
      g.fill();
      if (t > 0) {
        cone(flash.length * k);
        g.fill();
      }
      g.globalAlpha = 1;
      cone(flash.length);
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.stroke();
    }
  }
}
/* Gate of the pay station: dashed while it follows the player, then the way out is marked in green */
function drawGateFloor(q: Gate) {
  const { half } = PAYSTATION.gate,
    corner = SIDES.map(([u, v]): XY => [q.x + (u - v) * half, q.y + (v + u) * half]);
  g.save();
  g.globalAlpha = q.t > 0 ? 0.16 : 0.1;
  g.fillStyle = '#ffd94a';
  g.fillRect(q.x - half, q.y - half, half * 2, half * 2);
  g.globalAlpha = 1;
  g.lineCap = 'round';
  if (q.t > 0) {
    g.setLineDash([16, 13]);
    corner.forEach((to, i) => {
      const from = corner[(i + 3) % 4]!;
      if (i !== q.open) line(g, [from, to], 6, '#ffd94a');
    });
    g.setLineDash([]);
  }
  if (q.open !== null) {
    const [u, v] = SIDES[q.open]!;
    line(g, [corner[(q.open + 3) % 4]!, corner[q.open]!], 7, '#8ff0a8');
    g.fillStyle = '#8ff0a8';
    g.translate(q.x + u * (half + 4), q.y + v * (half + 4));
    g.rotate(atan2(v, u));
    for (const x of [-34, -8, 18]) {
      g.beginPath();
      for (const [m, n] of [
        [0, -17],
        [17, 0],
        [0, 17],
        [7, 0],
      ] as const)
        g.lineTo(x + m, n);
      g.fill();
    }
  }
  g.restore();
}
/* One arm of the gate, lying on two short posts */
function drawGateArm({ x, y, w, h, upright }: Block) {
  const drop = min(1, -game.gate!.t * 7),
    up = 26 + (1 - drop) * 40,
    ends: [XY, XY] = upright
      ? [
          [x, y - h - up],
          [x, y - up],
        ]
      : [
          [x - w, y - h / 2 - up],
          [x + w, y - h / 2 - up],
        ],
    at = (k: number) => ends[0].map((o, i) => o + (ends[1][i]! - o) * k) as [number, number];
  for (const [u, v] of ends) {
    shade(u, v + up, 13);
    line(
      g,
      [
        [u, v + up],
        [u, v + up - 34],
      ],
      14,
    );
    line(
      g,
      [
        [u, v + up],
        [u, v + up - 34],
      ],
      8,
      '#ff9a3c',
    );
  }
  g.lineCap = 'round';
  line(g, ends, 14);
  line(g, ends, 8.5, '#fff');
  g.lineCap = 'butt';
  for (let i = 0; i < 6; i++) line(g, [at(i / 6 + 0.03), at(i / 6 + 0.11)], 8.5, '#dc3a35');
}
function drawCoin(q: Game['coins'][number], flying: boolean) {
  const { r, warn, last } = PAYSTATION.coin,
    k = 1 - q.t / warn;
  if (!flying) {
    if (q.t > 0) drawMark(q.x, q.y, r, r * 0.8, k);
    return;
  }
  const y = q.y - max(0, q.t) * 620;
  g.globalAlpha = q.t > 0 ? min(1, k * 3) : clamp((last + q.t) * 5, 0, 1);
  putMid('coin', q.x, y - 4, 0, 1.9);
  g.globalAlpha = 1;
}
function drawClamp(q: Game['clamps'][number]) {
  const { fly, r } = ATTENDANT.clamp,
    k = 1 - q.t / fly;
  if (q.t <= 0) {
    shade(q.x, q.y + 2, r);
    put('clamp', 0, q.x, q.y + 8);
    return;
  }
  drawMark(q.x, q.y, r, r * 0.8, k);
  putMid(
    'clamp',
    q.from.x + (q.x - q.from.x) * k,
    q.from.y - 40 + (q.y - q.from.y + 40) * k - sin(k * PI) * 110,
    k * 9,
  );
}
/* No stopping: the sign hangs above the player, the ring shows how long they have been standing still */
function drawNoStopping({ t, still }: NonNullable<Game['noStopping']>) {
  const { x, y } = game.p,
    { warn, last } = ATTENDANT.stop,
    on = t <= 0,
    size = on ? 1 : 0.6 + 0.4 * min(1, (warn - t) * 5),
    v = y - 92,
    left = on ? 1 + t / last : 1;
  g.save();
  g.globalAlpha = on || calm || sin(t * 22) > -0.3 ? 1 : 0.45;
  dotE(x, v, 21 * size, 21 * size, INK);
  dotE(x, v, 18.5 * size, 18.5 * size, '#dc3a35');
  dotE(x, v, 13 * size, 13 * size, '#3d6fd0');
  g.lineCap = 'butt';
  for (const s of [-1, 1])
    line(
      g,
      [
        [x - 9.5 * size, v - 9.5 * size * s],
        [x + 9.5 * size, v + 9.5 * size * s],
      ],
      5 * size,
      '#dc3a35',
    );
  g.globalAlpha = 1;
  g.lineCap = 'round';
  for (const [w, c, end] of [
    [10, INK, 1],
    [5, '#8ff0a8', left],
    [5, '#dc3a35', still / ATTENDANT.stop.still],
  ] as const) {
    if (end <= 0) continue;
    g.lineWidth = w;
    g.strokeStyle = c;
    g.beginPath();
    g.ellipse(x, y + 12, 34, 22, 0, -PI / 2, -PI / 2 + TAU * min(1, end));
    g.stroke();
  }
  g.restore();
}
function drawTowMark(q: Game['tows'][number], a: number) {
  if (q.t <= 0) return;
  const k = 1 - q.t / ATTENDANT.tow.warn,
    h = ATTENDANT.tow.h + 11;
  g.globalAlpha = 0.3;
  g.fillStyle = '#dc3a35';
  g.fillRect(cam.x - a, q.y - h, a * 2, h * 2);
  g.fillRect(q.dir > 0 ? cam.x - a : cam.x + a - a * 2 * k, q.y - h, a * 2 * k, h * 2);
  g.globalAlpha = 1;
  g.fillStyle = '#fff';
  for (const s of [-1, 1]) g.fillRect(cam.x - a, q.y + s * h - 1.5, a * 2, 3);
}
function drawConvoyMark(q: Convoy, a: number) {
  if (q.t <= 0) return;
  const k = 1 - q.t / COMPANY_CAR.convoy.warn,
    h = TRAFFIC.h + 12;
  for (const y of convoyLanes(q)) {
    g.globalAlpha = 0.3;
    g.fillStyle = '#dc3a35';
    g.fillRect(cam.x - a, y - h, a * 2, h * 2);
    g.fillRect(q.dir > 0 ? cam.x - a : cam.x + a - a * 2 * k, y - h, a * 2 * k, h * 2);
    g.globalAlpha = 1;
    g.fillStyle = '#fff';
    for (const s of [-1, 1]) g.fillRect(cam.x - a, y + s * h - 1.5, a * 2, 3);
  }
}
/* Picture of the floor that comes with the game, for the selection in the HR office */
export function placePreview(place: PlaceId) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = ground(place);
  x.fillRect(0, 0, 256, 256);
  return c.toDataURL();
}
const lamp = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!,
    r = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, 'rgba(226,255,226,.23)');
  r.addColorStop(1, 'rgba(226,255,226,0)');
  x.fillStyle = r;
  x.fillRect(0, 0, 256, 256);
  return c;
})();

function drawFloor(a: number, b: number, t: number) {
  const place = outsideRun() ? S.place : game.place,
    bought = S.looks.floors[place];
  g.fillStyle = bought ? floorPattern(bought) : ground(place);
  g.fillRect(cam.x - a, cam.y - b, a * 2, b * 2);
  if (!outsideRun() && place === 'executive') drawMarble(a, b);
  if (!outsideRun() && place === 'mailroom') drawBelts(a, b);
  if (!outsideRun() && place === 'carpark') drawRoads(a, b);
  if (!outsideRun()) drawDecor(place, cam.x, cam.y, a, b, bought);
  const spot = (x: number, y: number) => g.drawImage(lamp, x - 270, y - 190, 540, 380);
  if (!outsideRun() && place === 'archive')
    for (const q of game.lamps) {
      g.globalAlpha = lampPower(q);
      spot(q.x, q.y);
    }
  else
    for (let i = floor((cam.x - a) / LAMPS.x); i <= (cam.x + a) / LAMPS.x + 1; i++)
      for (let j = floor((cam.y - b) / LAMPS.y); j <= (cam.y + b) / LAMPS.y + 1; j++) {
        g.globalAlpha =
          (i * 7 + j * 13) % 5 === 0 && !calm && sin(t * 23 + i) * sin(t * 7.3) > 0.5 ? 0.35 : 1;
        spot(i * LAMPS.x, j * LAMPS.y);
      }
  g.globalAlpha = 1;
}
/* Which of the three desks stands here depends only on the place. */
const deskAt = ({ x, y }: Point) => ['desk', 'desk2', 'desk3'][floor(abs(x * 3 + y * 7)) % 3]!;
const parkedAt = ({ x, y }: Point) =>
  ['parkedcar', 'parkedcar2', 'parkedcar3'][floor(abs(x * 3 + y * 7) / 9) % 3]!;
const furnitureAt = (o: Furniture) =>
  o.k === 'desk' ? deskAt(o) : o.k === 'parkedcar' ? parkedAt(o) : o.k;
/* Soft shadow right under a figure */
const contact = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!,
    r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(10,20,32,.52)');
  r.addColorStop(0.55, 'rgba(10,20,32,.4)');
  r.addColorStop(1, 'rgba(10,20,32,0)');
  x.fillStyle = r;
  x.fillRect(0, 0, 64, 64);
  return c;
})();
const shade = (x: number, y: number, r: number) => {
  const q = r * 1.25;
  g.drawImage(contact, x - q, y - q * 0.38, q * 2, q * 0.76);
};

export function drawTitle(t: number) {
  g.setTransform(D * Z, 0, 0, D * Z, (W * D) / 2, (H * D) / 2);
  cam.x = cam.y = 0;
  drawFloor(W / 2 / Z, H / 2 / Z, t);
  const wide = W > 700,
    /* On large screens the figures stand behind the desk, otherwise next to the clipboard or above it */
    desk = $('desk').offsetHeight,
    ch = wide ? desk : ($('title').lastElementChild as HTMLElement).offsetHeight + 16,
    aw = !wide ? W : desk ? W * 0.62 : W - min(440, W * 0.5) - W * 0.06,
    ah = H - ch,
    s = min(aw / 430, ah / 440);
  g.setTransform(
    D * s,
    0,
    0,
    D * s,
    (wide ? (desk ? W * 0.54 : W - aw / 2) : W / 2) * D,
    ah * (wide ? 0.62 : 0.64) * D,
  );
  pen(g);
  for (const [i, { k, role, x, y, q }] of titleCast(S.place).entries()) {
    const alive = role in FOE || role === 'hero' || role === 'companion',
      flies = FOE[role as FoeId]?.fly;
    shade(x, y, ART[k]![0] * 0.38 * q);
    const phase = calm || !alive ? null : t * (flies ? 14 : 5) + i * 2,
      shut = !calm && blinks(t + i * 1.7);
    g.save();
    g.translate(x, y - (flies ? 14 + (calm ? 0 : sin(t * 3) * 5) : 0));
    g.scale(q, q);
    const outfit = role === 'hero' ? OUTFITS[S.looks.outfit] : undefined;
    if (alive && !calm) g.rotate(sin(t * 2.4 + i) * 0.03);
    posed(poseAt(phase, { shut, size: 0.6 }), (f) => ART[k]![2](g, f, outfit));
    g.restore();
  }
}

function drawCable(q: Cable, t: number, liveOnly?: boolean) {
  const s = cableState(q),
    n = 8,
    l = hypot(q.x2 - q.x1, q.y2 - q.y1),
    /* across the cable */
    u = (q.y2 - q.y1) / l,
    v = (q.x1 - q.x2) / l;
  if (liveOnly && !s) return;
  const pt: XY[] = [];
  for (let i = 0; i <= n; i++) {
    const w = sin(i * 1.7 + q.ph) * 9;
    pt.push([q.x1 + ((q.x2 - q.x1) * i) / n + u * w, q.y1 + ((q.y2 - q.y1) * i) / n + v * w]);
  }
  g.lineCap = g.lineJoin = 'round';
  if (!liveOnly) {
    line(g, pt, 9);
    line(g, pt, 4.5, s ? '#ffd94a' : '#8c8494');
  }
  if (s === 1 && (calm || sin(t * 22) > 0))
    for (let i = 1; i < n; i += 2) dotE(pt[i]![0], pt[i]![1], 5, 5, '#fff');
  if (s === 2) {
    const z = pt.map(([x, y], i): XY => {
      const w = calm ? (i % 2 ? 7 : -7) : rnd(-11, 11);
      return [x + u * w, y + v * w];
    });
    g.globalAlpha = 0.45;
    line(g, z, 15, '#6fd0ff');
    g.globalAlpha = 1;
    line(g, z, 5, '#dff6ff');
    line(g, z, 2, '#fff');
  }
}

/* Soup is green with a dark rim, so that it is not confused with the coffee of your own weapon */
function drawSoup(q: Body & { t?: number; n?: number; water?: boolean }) {
  const s = q.n ? min(1, (q.n - q.t!) * 6) : 1,
    r = q.r * s;
  g.globalAlpha = q.n ? min(1, q.t! * 2) : 1;
  drawPuddle(q.water ? 'water' : floor(abs(q.x)) % 2 ? 'soup' : 'soup2', q.x, q.y, r, r * 0.68);
  g.globalAlpha = 1;
}

/* Steam of the dishwasher: first a circle that fills up, then clouds */
function drawSteam(o: Foe, t: number) {
  const { r } = STEAM;
  if (o.steam && o.steam > 0) {
    const k = 1 - o.steam / STEAM.warn;
    g.globalAlpha = 0.28;
    dotE(o.x, o.y, r, r, '#dff3ff');
    g.globalAlpha = 0.4;
    dotE(o.x, o.y, r * k, r * k, '#fff');
    g.globalAlpha = 1;
    g.strokeStyle = calm || sin(t * 20) > -0.2 ? '#dc3a35' : '#fff';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(o.x, o.y, r, 0, TAU);
    g.stroke();
  } else {
    g.globalAlpha = min(1, o.puff! * 2.2) * 0.75;
    for (let i = 0; i < 14; i++) {
      const q = i * 2.4,
        l = r * (0.35 + ((i * 37) % 60) / 100);
      dotE(o.x + cos(q) * l, o.y + sin(q) * l - (0.6 - o.puff!) * 30, 40, 34, '#fff');
    }
    g.globalAlpha = 1;
  }
}

/* Portion of the coffee machine: a mark until it lands, then a hot puddle. The glowing rim and the light crema
   tell it from the coffee of your own weapon. */
function drawBrew(q: Game['brews'][number], t: number) {
  const { r, flat, warn, last } = COFFEE.puddle;
  if (q.t > 0) {
    drawMark(q.x, q.y, r, r * flat, 1 - q.t / warn);
    return;
  }
  const s = min(1, 0.6 - q.t * 5),
    glow = calm ? 0.8 : 0.7 + 0.3 * sin(t * 7 + q.x);
  g.globalAlpha = min(1, (last + q.t) * 2.5);
  dotE(q.x, q.y, (r + 6) * s, (r * flat + 6) * s, '#fff');
  dotE(q.x, q.y, (r + 3) * s, (r * flat + 3) * s, '#dc3a35');
  dotE(q.x, q.y, (r - 3) * s, (r * flat - 3) * s, '#ff9a3c');
  dotE(q.x, q.y, (r - 7) * s, (r * flat - 7) * s, '#7a4526');
  const alpha = g.globalAlpha;
  g.globalAlpha = alpha * glow;
  g.strokeStyle = '#e2ab6a';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.ellipse(q.x, q.y, r * 0.5 * s, r * 0.3 * s, 0, 0.6, 4.4);
  g.stroke();
  g.beginPath();
  g.ellipse(q.x + 4, q.y + 2, r * 0.22 * s, r * 0.13 * s, 0, 3.4, 7.4);
  g.stroke();
  g.globalAlpha = 1;
  steam(q.x, q.y, t, 0.9, alpha);
}

/* The coffee flies in an arc from the machine to its mark */
function drawPour(q: Game['brews'][number]) {
  const { warn } = COFFEE.puddle;
  for (let i = 0; i < 5; i++) {
    const k = 1 - q.t / warn - i * 0.045;
    if (k < 0) continue;
    const x = q.from.x + (q.x - q.from.x) * k,
      y = q.from.y - 50 + (q.y - q.from.y + 50) * k - sin(k * PI) * 130,
      r = 10 - i * 1.6;
    dotE(x, y, r + 2.5, r + 2.5, INK);
    dotE(x, y, r, r, i ? '#7a4526' : '#a8662f');
  }
}

/* How far the steam jet reaches and which way it turns */
function drawJetReach({ x, y, jet }: Foe & { jet: Jet }) {
  const { length, warn } = COFFEE.jet,
    a = jetAngle(jet);
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.globalAlpha = 0.16;
  dotE(x, y, length, length, '#dc3a35');
  g.globalAlpha = 0.8;
  g.lineWidth = 3;
  g.setLineDash([14, 14]);
  g.beginPath();
  g.arc(x, y, length, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  /* arrowheads ahead of the jet, they light up one after the other */
  for (let i = 1; i < 5; i++) {
    const w = a + jet.dir * i * 0.24,
      r = length * 0.72;
    g.save();
    g.translate(x + cos(w) * r, y + sin(w) * r);
    g.rotate(w + (jet.dir * PI) / 2);
    g.globalAlpha = jet.t < 0 && 1 + jet.t / warn < i / 5 ? 0.3 : 0.95;
    for (const [width, color] of [
      [11, INK],
      [6, '#ffd94a'],
    ] as const)
      line(
        g,
        [
          [-7, -11],
          [6, 0],
          [-7, 11],
        ],
        width,
        color,
      );
    g.restore();
  }
  g.globalAlpha = 1;
}

/* Steam jet of the coffee machine, thin while it is announced. The puffs show exactly the width that hurts. */
function drawJet(e: Foe, t: number) {
  const { length, half } = COFFEE.jet,
    a = jetAngle(e.jet!),
    on = e.jet!.t >= 0;
  g.save();
  g.translate(e.x, e.y);
  g.rotate(a);
  g.lineCap = 'round';
  const ends: [XY, XY] = [
    [50, 0],
    [length - half, 0],
  ];
  if (on) {
    g.globalAlpha = 0.55;
    line(g, ends, half * 2 + 6, '#dc3a35');
    g.globalAlpha = 0.9;
    line(g, ends, half * 2, '#cfe6f2');
    line(g, [ends[0], [length * 0.55, 0]], half * 0.7, '#fff');
    /* overlapping clouds that hardly leave the edge, the last ones fade away */
    for (let i = 0; i < 16; i++) {
      const k = calm ? (i + 0.5) / 16 : (t * 1.8 + i / 16) % 1,
        r = half * (0.4 + k * 0.7);
      g.globalAlpha = 0.75 * min(1, (1 - k) * 5);
      dotE(50 + (length - 50 - half) * k, sin(i * 2.4) * half * 0.5 * k, r * 1.3, r, '#fff');
    }
  } else {
    g.globalAlpha = 0.95;
    line(g, ends, 9, '#dc3a35');
    line(g, ends, 4, '#fff');
  }
  g.restore();
}

/* Lane of a tray, blinks shortly before it starts rolling */
function drawLane(q: Tray, t: number) {
  const { state } = trayAt(q),
    on = state === 1 && (calm || sin(t * 20) > -0.2);
  g.lineCap = 'round';
  g.fillStyle = on ? 'rgba(255,217,74,.38)' : 'rgba(70,42,28,.2)';
  g.beginPath();
  g.roundRect(q.x1 - 34, q.y - 22, q.x2 - q.x1 + 68, 44, 22);
  g.fill();
  g.setLineDash([16, 14]);
  g.lineWidth = 3;
  g.strokeStyle = on ? '#ffd94a' : 'rgba(255,246,220,.5)';
  g.stroke();
  g.setLineDash([]);
}

/* Suction of the paper shredder: rings that shrink towards it, thin during the announcement */
function drawSuction(e: Foe, t: number) {
  const on = e.suck! <= SHRED.last;
  g.save();
  g.globalAlpha = on ? 0.16 : 0.1;
  dotE(e.x, e.y, SHRED.r, SHRED.r, '#28324a');
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.globalAlpha = 0.6;
  g.lineWidth = 3;
  g.setLineDash([14, 14]);
  g.beginPath();
  g.arc(e.x, e.y, SHRED.r, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  if (on)
    for (let i = 0; i < 24; i++) {
      const k = calm ? 0.5 : (t * 1.1 + i * 0.37) % 1,
        r = SHRED.r * (1 - k * 0.9),
        a = i * 2.4 + k * 0.7;
      g.globalAlpha = 0.65 * min(1, k * 4);
      g.lineWidth = 5 - k * 2;
      g.beginPath();
      g.moveTo(e.x + cos(a) * r, e.y + sin(a) * r);
      g.lineTo(e.x + cos(a + 0.07) * (r - 34), e.y + sin(a + 0.07) * (r - 34));
      g.stroke();
    }
  g.restore();
}

/* Where the golf balls are about to fly */
function drawTeeLines(e: Foe) {
  g.save();
  g.lineCap = 'round';
  g.setLineDash([4, 18]);
  const l = 420 * (1 - e.tee! / GOLF.warn) + 80;
  for (const a of teeAngles(e))
    for (const [w, c] of [
      [10, 'rgba(31,26,36,.55)'],
      [6, '#fff'],
    ] as const)
      line(
        g,
        [
          [e.x, e.y],
          [e.x + cos(a) * l, e.y + sin(a) * l],
        ],
        w,
        c,
      );
  g.restore();
}

const drawTray = (o: TrayPosition, t: number) => {
  const shaky = o.state === 1 && !calm ? sin(t * 50) * 2.5 : 0;
  shade(o.x, o.y + 16, 28);
  put('tray', 0, o.x + shaky, o.y + 18, o.state === 2 ? o.dir * 0.06 : 0, o.dir);
};

/* Soup wave with gaps to slip through */
function drawSurf(w: Game['surf'][number]) {
  g.lineCap = 'round';
  g.globalAlpha = min(1, (SURF.R - w.r) / 90);
  for (const [width, c] of [
    [SURF.thick * 2 + 12, '#fbf6e9'],
    [SURF.thick * 2 + 5, '#4f6420'],
    [SURF.thick * 2, '#8fae3c'],
    [9, '#c9e07a'],
  ] as const) {
    g.lineWidth = width;
    g.strokeStyle = c;
    for (let i = 0; i < SURF.gaps; i++) {
      const part = TAU / SURF.gaps,
        /* otherwise the round ends stick out into the gap */
        cap = SURF.gap + SURF.thick / w.r;
      g.beginPath();
      g.arc(w.x, w.y, w.r, w.a + i * part + cap, w.a + (i + 1) * part - cap);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

/* Where the ladle is about to strike */
const drawLadleMark = (q: Game['ladles'][number]) =>
  drawMark(q.x, q.y, LADLE.r, LADLE.r * 0.68, 1 - q.t / LADLE.warn);

/* Circle on the floor that fills up until the impact, k runs from 0 to 1 */
function drawMark(x: number, y: number, rx: number, ry: number, k: number) {
  g.globalAlpha = 0.35;
  dotE(x, y, rx, ry, '#dc3a35');
  g.globalAlpha = 0.5;
  dotE(x, y, rx * k, ry * k, '#dc3a35');
  g.globalAlpha = 1;
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.stroke();
}

/* Strip onto which a shelf is about to fall */
function drawToppleMark(q: Game['topples'][number]) {
  const { length, half, warn } = ARCHIVIST.topple,
    k = 1 - q.t / warn;
  g.save();
  g.translate(q.x, q.y);
  g.rotate(q.a);
  g.fillStyle = '#dc3a35';
  g.globalAlpha = 0.3;
  g.fillRect(-length / 2, -half, length, half * 2);
  g.fillRect((-length / 2) * k, -half * k, length * k, half * 2 * k);
  g.globalAlpha = 1;
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.strokeRect(-length / 2, -half, length, half * 2);
  g.restore();
}
/* Fallen shelf with its files strewn around */
function drawFallenShelf(q: Game['topples'][number]) {
  const { length, half, rest } = ARCHIVIST.topple;
  g.save();
  g.globalAlpha = min(1, (rest + q.t) * 2.5);
  g.translate(q.x, q.y);
  g.rotate(q.a);
  g.fillStyle = 'rgba(12,10,22,.35)';
  g.fillRect(-length / 2 + 6, -half + 7, length, half * 2);
  pen(g);
  g.fillStyle = '#7d8794';
  g.beginPath();
  g.roundRect(-length / 2, -half + 8, length, half * 2 - 16, 4);
  g.fill();
  g.stroke();
  for (let i = 0; i < 15; i++) {
    const w = 14 + ((i * 7) % 9);
    g.save();
    g.translate(-length / 2 + 14 + i * 21.5, sin(i * 5.1) * half * 0.55);
    g.rotate(sin(i * 3.7) * 0.7);
    g.fillStyle = ['#d9b98a', '#fbf6e9', '#8fb4d8', '#c9705c', '#a9b98a'][i % 5]!;
    g.lineWidth = 2;
    g.fillRect(-w / 2, -15, w, 30);
    g.strokeRect(-w / 2, -15, w, 30);
    g.restore();
  }
  g.restore();
}
/* Way of a rolling shelf wall: red strips above and below the gap, arrows show where it is heading */
function drawWallMark(q: Game['walls'][number]) {
  const { warn, length, half, gap } = ROLLSHELF.wall,
    k = 1 - max(0, q.t) / warn,
    x = q.side > 0 ? q.x - q.left - half : q.x - half,
    w = q.left + half * 2,
    top = q.y - length / 2;
  g.save();
  for (const [y, h] of [
    [top, q.gap - gap / 2 - top],
    [q.gap + gap / 2, top + length - q.gap - gap / 2],
  ] as const) {
    g.fillStyle = '#dc3a35';
    g.globalAlpha = q.t > 0 ? 0.18 : 0.14;
    g.fillRect(x, y, w, h);
    if (q.t > 0) g.fillRect(q.side > 0 ? x + w * (1 - k) : x, y, w * k, h);
    g.globalAlpha = q.t > 0 ? 0.9 : 0.45;
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.strokeRect(x, y, w, h);
  }
  g.globalAlpha = 0.9;
  g.lineWidth = 5;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const u of [0.12, 0.2]) {
    const v = q.x - q.side * q.left * u;
    g.moveTo(v, q.gap - 15);
    g.lineTo(v - q.side * 13, q.gap);
    g.lineTo(v, q.gap + 15);
  }
  g.stroke();
  g.restore();
}
/* The wall itself from above: two shelves full of files with the gap in between */
function drawWall(q: Game['walls'][number]) {
  const { length, half, gap } = ROLLSHELF.wall,
    top = q.y - length / 2;
  g.save();
  g.translate(q.x + (q.t > 0 && !calm ? sin(q.t * 60) * 1.5 : 0), 0);
  for (const [y, h] of [
    [top, q.gap - gap / 2 - top],
    [q.gap + gap / 2, top + length - q.gap - gap / 2],
  ] as const) {
    g.fillStyle = 'rgba(12,10,22,.4)';
    g.fillRect(-half + 6, y + 8, half * 2, h);
    pen(g);
    g.fillStyle = '#7d8794';
    g.fillRect(-half, y, half * 2, h);
    g.strokeRect(-half, y, half * 2, h);
    g.fillStyle = '#2f3442';
    g.fillRect(-half + 5, y + 5, half * 2 - 10, h - 10);
    for (let i = 0, v = y + 7; v < y + h - 12; i++) {
      g.fillStyle = ['#d9b98a', '#fbf6e9', '#8fb4d8', '#c9705c', '#a9b98a'][(i * 3) % 5]!;
      g.fillRect(-half + 7 + (i % 3), v, half * 2 - 15, 7);
      v += 8.5;
    }
    g.fillStyle = 'rgba(255,255,255,.4)';
    g.fillRect(-half + 2, y + 2, 2.5, h - 4);
  }
  g.restore();
}
/* Black bar, like on a redacted document. Only its outline during the announcement. */
function drawBar(q: Game['bars'][number], bright: boolean) {
  const { length, half, warn, last } = PRIVACY.bar,
    x = q.x - length / 2,
    y = q.y - half;
  g.save();
  if (q.t > 0) {
    g.fillStyle = '#dc3a35';
    g.globalAlpha = 0.28;
    g.fillRect(x, y, length, half * 2);
    g.fillStyle = '#17131d';
    g.globalAlpha = 0.75;
    g.fillRect(x, y, length * (1 - q.t / warn), half * 2);
  } else if (!bright) {
    g.globalAlpha = min(1, (last + q.t) * 4);
    g.fillStyle = '#0b0910';
    g.beginPath();
    g.roundRect(x, y, length, half * 2, 5);
    g.fill();
  }
  g.globalAlpha = q.t > 0 ? 1 : min(1, (last + q.t) * 4);
  g.strokeStyle = q.t > 0 ? '#fff' : '#ff6a5c';
  g.lineWidth = q.t > 0 ? 4 : 3;
  if (q.t > 0) g.setLineDash([12, 8]);
  g.strokeRect(x, y, length, half * 2);
  g.restore();
}
/* Circle of the deletion deadline: green inside, the ring runs down, outside it gets redder and redder */
function drawDeadline(q: Point & { t: number }, a: number, b: number) {
  const { r, warn } = PRIVACY.deadline,
    k = clamp(q.t / warn, 0, 1);
  g.save();
  g.fillStyle = '#dc3a35';
  g.globalAlpha = 0.08 + 0.2 * (1 - k);
  g.beginPath();
  g.rect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
  g.arc(q.x, q.y, r, 0, TAU);
  g.fill('evenodd');
  g.globalAlpha = 0.22;
  dotE(q.x, q.y, r, r, '#8ff0a8');
  g.globalAlpha = 1;
  g.lineCap = 'round';
  for (const [w, c, end] of [
    [12, INK, 1],
    [6, 'rgba(255,255,255,.55)', 1],
    [6, '#8ff0a8', k],
  ] as const) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.beginPath();
    g.arc(q.x, q.y, r, -PI / 2, -PI / 2 + TAU * end);
    g.stroke();
  }
  g.restore();
}
/* Splits a text into lines that are at most width wide, in the current font */
function wrapped(text: string, width: number) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = (lines.at(-1) + ' ' + word).trim();
    if (g.measureText(longer).width <= width || !lines.at(-1)) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}
/* The two fields of the appraisal, both look the same until time is up */
function drawFields(q: Question) {
  const { w, h, warn, last } = APPRAISAL.question,
    k = clamp(q.t / warn, 0, 1),
    over = q.t <= 0;
  g.save();
  g.globalAlpha = over ? clamp((last + q.t) * 4, 0, 1) : 1;
  for (const [i, f] of q.fields.entries()) {
    const color = over ? (i === q.right ? '#5cae5a' : '#dc3a35') : '#3d6fd0',
      x = f.x - w,
      y = f.y - h;
    g.fillStyle = color;
    g.save();
    g.globalAlpha *= over ? 0.75 : 0.55;
    g.beginPath();
    g.roundRect(x, y, w * 2, h * 2, 14);
    g.fill();
    g.restore();
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 4;
    g.strokeStyle = '#fff';
    g.stroke();
    /* time left */
    if (!over) {
      g.fillStyle = INK;
      g.fillRect(x + 14, f.y + h - 17, w * 2 - 28, 8);
      g.fillStyle = k < 0.3 ? '#ff6a5c' : '#ffd94a';
      g.fillRect(x + 15.5, f.y + h - 15.5, (w * 2 - 31) * k, 5);
    }
  }
  g.restore();
}
/* The question above the fields and the answers in them, on top of everything so that the crowd covers no text.
   a and b: half the width and height of the visible section */
function drawQuestion(q: Question, a: number, b: number) {
  const { w, h, last } = APPRAISAL.question,
    [question, right, wrong] = texts.appraisal[q.i] as [string, string, string],
    over = q.t <= 0;
  g.save();
  g.globalAlpha = over ? clamp((last + q.t) * 4, 0, 1) : 1;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  for (const [i, f] of q.fields.entries()) {
    g.font = '700 25px "Barlow Condensed",sans-serif';
    const text = wrapped(i === q.right ? right : wrong, w * 2 - 14);
    text.forEach((s, n) => {
      const y = f.y + 5 + (n - (text.length - 1) / 2) * 25;
      g.lineWidth = 6;
      g.strokeStyle = INK;
      g.strokeText(s, f.x, y);
      g.fillStyle = '#fff';
      g.fillText(s, f.x, y);
    });
    if (over) {
      const y = f.y - h;
      g.lineCap = 'round';
      const sign: XY[] =
        i === q.right
          ? [
              [f.x - 15, y],
              [f.x - 4, y + 11],
              [f.x + 17, y - 13],
            ]
          : [
              [f.x - 12, y - 12],
              [f.x + 12, y + 12],
              [f.x, y],
              [f.x + 12, y - 12],
              [f.x - 12, y + 12],
            ];
      line(g, sign, 15);
      line(g, sign, 8, i === q.right ? '#8ff0a8' : '#ff6a5c');
    }
  }
  if (!over) {
    g.font = '700 26px "Barlow Condensed",sans-serif';
    const text = wrapped(question, min(420, a * 2 - 60)),
      half = max(...text.map((s) => g.measureText(s).width)) / 2 + 18,
      high = text.length * 28 + 16,
      [f, o] = q.fields as [Point, Point],
      above = min(f.y, o.y) - h - high - 14,
      x = clamp((f.x + o.x) / 2, cam.x - a + half + 8, cam.x + a - half - 8),
      /* below the fields if there is no room above them because of the clock and the messages. It is measured from where
         the player was at the start, so that the question does not jump while they run. */
      y = above > q.y - b + 215 / Z ? above : max(f.y, o.y) + h + 14;
    pen(g);
    box(g, x - half, y, half * 2, high, 10, '#fff');
    g.fillStyle = INK;
    text.forEach((s, n) => g.fillText(s, x, y + 31 + n * 28));
  }
  g.restore();
}
/* Strip on the floor that fills up until the impact, k runs from 0 to 1 */
function drawStrip(x: number, y: number, a: number, length: number, half: number, k: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = '#dc3a35';
  g.globalAlpha = 0.3;
  g.fillRect(0, -half, length, half * 2);
  g.fillRect(0, -half, length * k, half * 2);
  g.globalAlpha = 0.95;
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.strokeRect(0, -half, length, half * 2);
  g.restore();
}
/* Arm of the cable tangle: lies on its strip until it lashes out. The plug at its end shows how far it reaches. */
const ARM_COLORS = ['#ffd94a', '#dc3a35', '#5cae5a', '#3d6fd0'];
function drawArm(q: Game['arms'][number], t: number) {
  const { warn, last, length, half } = TANGLE.arm,
    on = q.t <= 0,
    out = on ? 1 : 0.25 + 0.2 * (1 - q.t / warn),
    end = (length - 14) * out,
    color = ARM_COLORS[floor(q.ph) % ARM_COLORS.length]!,
    pt: XY[] = [];
  if (!on) drawStrip(q.x, q.y, q.a, length, half, 1 - q.t / warn);
  for (let i = 0; i <= 14; i++) {
    const k = i / 14,
      swing =
        on && !calm ? sin(k * 9 - t * 45 + q.ph) * half * 0.7 : sin(k * 7 + q.ph) * half * 0.45;
    pt.push([30 + (end - 30) * k, swing * min(1, k * 4)]);
  }
  g.save();
  g.globalAlpha = on ? min(1, (1 + q.t / last) * 4) : 1;
  g.translate(q.x, q.y);
  g.rotate(q.a);
  g.lineCap = g.lineJoin = 'round';
  if (on) {
    g.save();
    g.globalAlpha *= 0.35;
    line(g, [pt[0]!, [end, 0]], half * 2, '#fff');
    g.restore();
  }
  line(g, pt, 14);
  line(g, pt, 8.5, color);
  line(g, pt, 2, 'rgba(255,255,255,.5)');
  g.translate(...pt.at(-1)!);
  g.lineWidth = 3;
  g.strokeStyle = INK;
  for (const v of [-6, 3]) box(g, 9, v, 12, 4, 1, '#c7d0dc');
  box(g, -6, -10, 17, 20, 4, '#4b4562');
  g.restore();
}
/* Cable around the player until they get free, front: the part before them */
function drawTied(p: Player, y: number, front: boolean) {
  g.save();
  g.lineCap = 'round';
  for (const [i, color] of ['#ffd94a', '#3d6fd0', '#dc3a35'].entries())
    for (const [w, c] of [
      [10, INK],
      [5.5, color],
    ] as const) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.ellipse(
        p.x,
        y - 9 - i * 9,
        20 - i,
        7,
        i % 2 ? 0.12 : -0.12,
        front ? 0 : PI,
        front ? PI : TAU,
      );
      g.stroke();
    }
  g.restore();
}
/* How far the vending machine has toppled over: 0 stands, 1 lies on the floor */
const TOPPLE = 0.24;
const toppled = ({ fall }: Foe) =>
  fall === undefined
    ? 0
    : fall > 0
      ? clamp(1 - fall / TOPPLE, 0, 1) ** 2
      : clamp((VENDING.fall.last + fall) / TOPPLE, 0, 1);
const CAN_COLORS = ['#dc3a35', '#ffb52e', '#5cae5a', '#3d6fd0'];
/* Can rolling on its side: it lies across its way, the print runs over it */
function drawCan(q: Game['cans'][number], t: number) {
  const { r } = VENDING.can,
    turn = calm ? 0.5 : (t * 2.6 + q.look * 0.3) % 1;
  g.save();
  g.translate(q.x, q.y);
  g.rotate(atan2(q.vy, q.vx));
  g.lineWidth = 3;
  g.strokeStyle = INK;
  box(g, -r + 1, -r - 3, r * 2 - 2, r * 2 + 6, 4, '#c7d0dc');
  g.fillStyle = CAN_COLORS[q.look % CAN_COLORS.length]!;
  g.fillRect(-r + 2.5, -r + 1, r * 2 - 5, r * 2 - 2);
  g.globalAlpha = sin(turn * PI);
  g.fillStyle = '#fff';
  g.fillRect(-r + 3 + turn * (r * 2 - 11), -r + 1, 5, r * 2 - 2);
  g.globalAlpha = 0.45;
  g.fillRect(-r * 0.35, -r - 1, 3, r * 2 + 2);
  g.restore();
}
/* Red area in front of a boss that is about to charge */
function drawCharge(o: Foe) {
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.ang!);
  g.globalAlpha = 0.4;
  g.fillStyle = '#dc3a35';
  g.fillRect(0, -o.r * 0.7, 360, o.r * 1.4);
  g.restore();
}

/* Golden rim of an elite enemy, see src/game/overload.ts */
function drawRim(o: Foe, [f, x, y, ...rest]: Placement) {
  light(x, y - o.r, o.r * 2.6, '#ffd94a', 0.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    put(o.k, f, x + cos(a) * 4.5, y + sin(a) * 4.5, ...rest, 'gold');
  }
}

/* Outline of a marked enemy in the colour of the graphics pen, thinner than the golden rim, so that both are visible.
   It fades at the end. */
function drawMarked(o: Foe, [f, x, y, ...rest]: Placement) {
  g.globalAlpha = min(1, o.marked! * 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    put(o.look || o.k, f, x + cos(a) * 3, y + sin(a) * 3, ...rest, 'marked');
  }
  g.globalAlpha = 1;
}

/* Announcement of a ring of letters: red arcs where they will fly, open where the gaps are */
function drawRingMark(e: Foe) {
  const q = e.ring;
  if (!q?.warned || e.dead) return;
  const w = 1 - clamp(q.t / LETTERS.warn, 0, 1),
    r = e.r + 28 + w * 16;
  g.lineCap = 'round';
  for (const [color, width] of [
    [INK, 11],
    ['#dc3a35', 6],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.globalAlpha = 0.45 + 0.55 * w;
    const gaps = ringGaps(q.turn),
      step = TAU / gaps.length;
    for (const a of gaps) {
      g.beginPath();
      g.arc(e.x, e.y, r, a + RING_HALF, a + step - RING_HALF);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

/* Where the colleague with a cold is about to sneeze */
function drawSneezeMark(e: Foe) {
  const { x, y } = cloudSpot(e);
  drawMark(x, y, SNEEZE.r, SNEEZE.r, 1 - clamp(e.act / SNEEZE.warn, 0, 1));
}

/* Dashed circle around someone who has an effect on everyone near them */
function drawReach({ x, y }: Point, r: number, color: string) {
  g.globalAlpha = 0.14;
  dotE(x, y, r, r, color);
  g.globalAlpha = 0.55;
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.setLineDash([10, 9]);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;
}

/* Side of the tax auditor that nothing gets through */
function drawShieldArc(e: Foe) {
  g.save();
  g.lineCap = 'round';
  g.beginPath();
  g.arc(e.x, e.y, e.r + 22, e.shield! - AUDIT.half, e.shield! + AUDIT.half);
  for (const [w, c] of [
    [8, 'rgba(31,26,36,.55)'],
    [4, e.blocked && e.blocked > 0 ? '#fff' : '#8fc7ea'],
  ] as const) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  }
  g.restore();
}
/* The files themselves, seen from the front or narrow from the side */
function drawShield(e: Foe, y: number) {
  const x = e.x + cos(e.shield!) * 25,
    wide = 0.4 + 0.6 * abs(sin(e.shield!));
  put(
    'fileshield',
    0,
    x,
    y + 3 + sin(e.shield!) * 9,
    0,
    wide,
    1,
    e.blocked && e.blocked > 0 ? 'white' : '',
  );
}

/* Piece of cake of the birthday colleague. The ring shows how long is left and how far it reaches. */
function drawTreat(q: Game['treats'][number], t: number) {
  const left = clamp(q.t / TREAT.last, 0, 1);
  g.globalAlpha = 0.1 + 0.14 * (1 - left);
  dotE(q.x, q.y, TREAT.r, TREAT.r, '#8ff0a8');
  g.globalAlpha = 0.8;
  g.lineWidth = 4;
  g.strokeStyle = '#8ff0a8';
  g.beginPath();
  g.arc(q.x, q.y, TREAT.r, -PI / 2, -PI / 2 + TAU * left);
  g.stroke();
  g.globalAlpha = 1;
  shade(q.x, q.y + 10, 20);
  put('cakeplate', 0, q.x, q.y + 14 - (calm ? 0 : abs(sin(t * 4)) * 3));
}

/* Find spot with its material. The ring fills up while you stay inside, the inner circle shrinks until it disappears. */
function drawFind(q: NonNullable<Game['find']>, t: number) {
  const color = MATERIALS[q.k],
    held = clamp(q.held / FIND.hold, 0, 1);
  g.globalAlpha = q.inside ? 0.3 : 0.18;
  dotE(q.x, q.y, FIND.r, FIND.r, color);
  g.globalAlpha = 0.16;
  const left = FIND.r * clamp(q.t / FIND.last, 0, 1);
  dotE(q.x, q.y, left, left, color);
  g.globalAlpha = 1;
  for (const [w, c, share] of [
    [9, INK, 1],
    [4, color, 1],
    [9, '#8ff0a8', held],
  ] as const) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.setLineDash(share === 1 && c !== INK && !held ? [16, 10] : []);
    g.beginPath();
    g.arc(q.x, q.y, FIND.r, -PI / 2, -PI / 2 + TAU * share);
    g.stroke();
  }
  g.setLineDash([]);
  shade(q.x, q.y + 12, 20);
  putMid(q.k, q.x, q.y - 6 - (calm ? 0 : abs(sin(t * 3)) * 5), 0);
}

/* Barrier tape in stripes between two posts, before that only its line */
function drawTape(q: Game['tapes'][number]) {
  const [x1, y1, x2, y2] = q.upright
      ? [q.x, q.y - q.h, q.x, q.y]
      : [q.x - q.w, q.y - TAPE.half, q.x + q.w, q.y - TAPE.half],
    up = q.warn > 0 ? 0 : 20;
  g.save();
  if (q.warn > 0) {
    g.globalAlpha = 0.35 + 0.5 * (1 - q.warn / TAPE.warn);
    line(
      g,
      [
        [x1, y1],
        [x2, y2],
      ],
      9,
      '#dc3a35',
    );
    g.restore();
    return;
  }
  /* it flutters away at the end */
  g.globalAlpha = min(1, q.t * 3);
  const post = (x: number, y: number) => {
    shade(x, y + 2, 9);
    line(
      g,
      [
        [x, y],
        [x, y - 30],
      ],
      8,
    );
    line(
      g,
      [
        [x, y - 1],
        [x, y - 29],
      ],
      4,
      '#c7d0dc',
    );
  };
  post(x1, y1);
  for (const [w, c, dash] of [
    [15, INK, []],
    [10, '#ffd94a', []],
    [10, '#1f1a24', [9, 11]],
  ] as const) {
    g.lineCap = 'butt';
    g.lineWidth = w;
    g.strokeStyle = c;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(x1, y1 - up);
    g.lineTo(x2, y2 - up);
    g.stroke();
  }
  g.setLineDash([]);
  post(x2, y2);
  g.restore();
}

/* Cloud made of little balls, first all the edges, then the filling */
function drawCloud(q: Game['clouds'][number], t: number) {
  const grow = min(1, (SNEEZE.last - q.t) * 7),
    fade = min(1, q.t * 2.5);
  g.save();
  for (const [extra, c, alpha] of [
    [3, '#5d7a2a', 0.45],
    [0, '#d6e87a', 0.32],
  ] as const) {
    g.globalAlpha = alpha * fade;
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * TAU + (calm ? 0 : t * 0.5),
        l = i < 8 ? SNEEZE.r * 0.66 * grow : 0,
        r = (i < 8 ? SNEEZE.r * 0.34 : SNEEZE.r * 0.62) * grow + extra,
        x = q.x + cos(a) * l,
        y = q.y + sin(a) * l;
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
    g.fill();
  }
  g.globalAlpha = 0.8 * fade;
  for (let i = 0; i < 6; i++)
    dotE(
      q.x + cos(i * 2.4 + 1) * SNEEZE.r * 0.55 * grow,
      q.y + sin(i * 2.4 + 1) * SNEEZE.r * 0.55 * grow,
      4,
      4,
      '#7f9c34',
    );
  g.restore();
}

/* Field of view of the micromanager, stronger while she sees the player */
function drawGaze(e: Foe) {
  g.save();
  g.fillStyle = g.strokeStyle = e.sees ? '#ff9dae' : '#fff';
  g.beginPath();
  g.moveTo(e.x, e.y);
  g.arc(e.x, e.y, GAZE.range, e.gaze! - GAZE.half, e.gaze! + GAZE.half);
  g.closePath();
  g.globalAlpha = e.sees ? 0.24 : 0.13;
  g.fill();
  g.globalAlpha = 0.7;
  g.lineWidth = 2.5;
  g.setLineDash([10, 9]);
  g.stroke();
  g.restore();
}

/* Eye above the player: someone is watching, the weapons reload more slowly */
function watchedSign({ x, y }: Point) {
  g.save();
  g.translate(x, y - 76);
  pen(g);
  g.beginPath();
  g.moveTo(-17, 0);
  g.quadraticCurveTo(0, -18, 17, 0);
  g.quadraticCurveTo(0, 18, -17, 0);
  g.closePath();
  g.fillStyle = '#fff';
  g.fill();
  g.stroke();
  dotE(0, 0, 6.5, 6.5, '#dc3a35');
  dotE(0, 0, 3, 3, INK);
  g.restore();
}

/* Revolving door: disc on the floor, then the rear wings, then the front ones. Whoever is inside stands between them. */
function drawDoorFloor(q: RevolvingDoor) {
  dotE(q.x, q.y, DOOR.r + 5, DOOR.r + 5, INK);
  dotE(q.x, q.y, DOOR.r + 2, DOOR.r + 2, '#d9a93f');
  dotE(q.x, q.y, DOOR.r - 5, DOOR.r - 5, '#6f6677');
  g.strokeStyle = 'rgba(255,255,255,.35)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  /* Arcs in the direction of rotation */
  for (let i = 0; i < 3; i++) {
    const a = doorAngle(q) + (i / 3) * TAU,
      to = a + q.dir * 0.9;
    g.beginPath();
    g.arc(q.x, q.y, DOOR.r * 0.72, a, to, q.dir < 0);
    g.stroke();
  }
}
const GLASS = 74;
function drawDoorWings(q: RevolvingDoor, front: boolean) {
  for (let i = 0; i < 4; i++) {
    const a = doorAngle(q) + (i / 4) * TAU,
      x = q.x + cos(a) * (DOOR.r - 5),
      y = q.y + sin(a) * (DOOR.r - 5);
    if (sin(a) > 0 !== front) continue;
    g.beginPath();
    g.moveTo(q.x, q.y);
    g.lineTo(x, y);
    g.lineTo(x, y - GLASS);
    g.lineTo(q.x, q.y - GLASS);
    g.closePath();
    g.fillStyle = 'rgba(190,232,240,.3)';
    g.fill();
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = '#d9a93f';
    g.lineWidth = 3;
    g.stroke();
  }
  if (!front) return;
  for (const [w, c] of [
    [11, INK],
    [6, '#d9a93f'],
  ] as const)
    line(
      g,
      [
        [q.x, q.y],
        [q.x, q.y - GLASS - 4],
      ],
      w,
      c,
    );
}

/* Share price and red pencil: first a warning that fills from start to end, then the strike */
function drawStrike({ k, points, t }: Game['strikes'][number]) {
  const w = BOARD.width * 2;
  g.lineCap = g.lineJoin = 'round';
  if (t > 0) {
    const part = (1 - t / BOARD.warn.strike) * (points.length - 1),
      n = floor(part),
      to = points[n + 1] || points[n]!,
      done: XY[] = [
        ...points.slice(0, n + 1),
        [
          points[n]![0] + (to[0] - points[n]![0]) * (part - n),
          points[n]![1] + (to[1] - points[n]![1]) * (part - n),
        ],
      ];
    g.globalAlpha = 0.75;
    line(g, points, w + 6, '#fff');
    g.globalAlpha = 1;
    line(g, points, w, '#8f2f3a');
    line(g, done, w, '#ff5a4a');
    return;
  }
  g.globalAlpha = clamp(1 + t / BOARD.live, 0, 1);
  line(g, points, w + 10, INK);
  line(g, points, w + 3, k === 'pen' ? '#dc3a35' : '#ffd94a');
  line(g, points, w * 0.35, '#fff');
  if (k === 'course') {
    const [x, y] = points.at(-1)!,
      [u, v] = points.at(-2)!,
      a = atan2(y - v, x - u);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    pen(g);
    poly(
      g,
      [
        [34, 0],
        [-8, -30],
        [-8, 30],
      ],
      '#ffd94a',
    );
    g.restore();
  }
  g.globalAlpha = 1;
}

/* Links between the board members and a circle below the one who has the floor */
function drawBoard(board: Board, t: number) {
  const left = board.members.filter((e) => !e.dead),
    { speaker, swap } = board;
  if (!speaker) return;
  g.lineCap = 'round';
  g.setLineDash([12, 10]);
  g.lineDashOffset = calm ? 0 : t * 30;
  for (const e of left)
    if (e.guarded)
      for (const [w, c] of [
        [7, 'rgba(31,26,36,.5)'],
        [3.5, '#ffd94a'],
      ] as const)
        line(
          g,
          [
            [speaker.x, speaker.y + speaker.r],
            [e.x, e.y + e.r],
          ],
          w,
          c,
        );
  g.setLineDash([]);
  g.globalAlpha = 0.45;
  dotE(speaker.x, speaker.y + speaker.r, 50, 21, '#ff8a3c');
  g.globalAlpha = 1;
  g.strokeStyle = '#fff';
  g.lineWidth = 3.5;
  g.beginPath();
  g.ellipse(speaker.x, speaker.y + speaker.r, 50, 21, 0, 0, TAU);
  g.stroke();
  if (swap)
    for (const { e, x, y } of swap.spots)
      if (!e.dead) drawMark(x, y + e.r, 46, 24, 1 - max(0, swap.t) / BOARD.warn.swap);
}

/* Golden shield over everyone who is protected right now */
function drawUmbrella(x: number, y: number) {
  g.save();
  g.translate(x, y - 58);
  g.beginPath();
  g.ellipse(0, 58, 60, 20, 0, 0, PI);
  g.bezierCurveTo(-66, -20, -62, -108, 0, -112);
  g.bezierCurveTo(62, -108, 66, -20, 60, 58);
  g.closePath();
  g.fillStyle = 'rgba(255,217,74,.22)';
  g.fill();
  pen(g);
  g.stroke();
  g.strokeStyle = '#ffd94a';
  g.lineWidth = 2;
  g.stroke();
  g.lineWidth = 5;
  g.strokeStyle = 'rgba(255,255,255,.7)';
  g.beginPath();
  g.moveTo(-44, -28);
  g.quadraticCurveTo(-40, -76, -14, -92);
  g.stroke();
  g.restore();
}

/* Virus mail: dashed, how close you may get to it, once triggered the range of the explosion */
function drawVirusMark(e: Foe) {
  if (e.fuse !== undefined) {
    drawMark(e.x, e.y, VIRUS.r, VIRUS.r, 1 - max(0, e.fuse) / VIRUS.warn);
    return;
  }
  g.globalAlpha = 0.5;
  g.strokeStyle = '#c6f24a';
  g.lineWidth = 2.5;
  g.setLineDash([8, 10]);
  g.beginPath();
  g.arc(e.x, e.y, VIRUS.near, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;
}

let drawnPlayer: Player | null = null,
  drawnPlace = '';
/* Doors of the lift between two bosses of the marathon, over the whole picture */
function drawLift() {
  const q = liftDoors();
  if (!q) return;
  g.setTransform(D, 0, 0, D, 0, 0);
  const w = W / 2 + 4;
  for (const s of [-1, 1]) {
    const x = s < 0 ? -w + (w - 4) * q : W - (w - 4) * q;
    g.fillStyle = '#aab4bd';
    g.fillRect(x, 0, w, H);
    /* brushed metal and the edge where the doors meet */
    g.fillStyle = '#bcc6ce';
    for (let i = 0; i < 4; i++) g.fillRect(x + (w * (i + 0.25)) / 4, 0, w / 12, H);
    g.fillStyle = INK;
    g.fillRect(s < 0 ? x + w - 4 : x, 0, 4, H);
  }
}

/* -1 if an enemy looks to the left */
function facing(o: Foe) {
  if (o.leap) return cos(o.leap.a ?? 0) < 0 ? -1 : 1;
  /* the tow truck turns its crane towards the player */
  if (o.hook) return cos(o.hook.a) < 0 ? 1 : -1;
  /* the golf cart faces where it drives */
  if (o.heading !== undefined) return cos(o.heading) < 0 ? -1 : 1;
  /* facing the player, only the fleeing thief turns their back */
  return o.x > game.p.x !== o.flee > 0 ? -1 : 1;
}

export function draw(t: number) {
  /* If a frame stops with an error, the next one should still start normally. If 'lighter', for example,
     stayed set, the playing field would get brighter with every frame until it is completely white. */
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  /* A new round or the next boss of the marathon may take place on another floor, so the old figures would only use up memory */
  if (game.p !== drawnPlayer || game.place !== drawnPlace) {
    drawnPlayer = game.p;
    drawnPlace = game.place;
    clearSprites();
  }
  const sh = shaking() ? game.shake : 0,
    sx = rnd(-sh, sh) * 0.6,
    sy = rnd(-sh, sh) * 0.6;
  cam.x = game.p.x;
  cam.y = game.p.y;
  const [a, b] = vis();
  g.setTransform(
    D * Z,
    0,
    0,
    D * Z,
    (W / 2 - (cam.x + sx) * Z) * D,
    (H / 2 - (cam.y + sy) * Z) * D,
  );
  drawFloor(a + 12, b + 12, t);
  /* warnings are then drawn on top of the darkness */
  const gloomy = game.ev?.k === 'dark' || game.place === 'archive';
  if (game.cake) {
    g.save();
    g.beginPath();
    g.roundRect(game.cake.x - 120, game.cake.y - 78, 240, 156, 14);
    g.clip();
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? '#fbf6e9' : '#e9b9a6';
        g.fillRect(game.cake.x - 120 + i * 40, game.cake.y - 78 + j * 40, 40, 40);
      }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(game.cake.x - 120, game.cake.y - 78, 240, 156, 14);
    g.stroke();
  }
  drawShockwaves();
  const trays: TrayPosition[] = [];
  for (let i = floor((cam.x - a) / CS) - 2; i <= (cam.x + a) / CS + 1; i++)
    for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++) {
      const { soup = [], trays: lanes = [] } = props(i, j);
      for (const q of lanes) {
        drawLane(q, t);
        trays.push(trayAt(q));
      }
      for (const q of soup) drawSoup(q);
    }
  for (const q of game.soup) drawSoup(q);
  const doors: RevolvingDoor[] = [],
    chutes: Chute[] = [];
  for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
    for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++) {
      doors.push(...(props(i, j).doors || []));
      chutes.push(...(props(i, j).chutes || []));
    }
  for (const q of doors) drawDoorFloor(q);
  for (const board of new Set(game.foes.map((e) => e.board))) if (board) drawBoard(board, t);
  for (const q of chutes) drawChute(q);
  for (const q of game.lanes) drawSorterLanes(q);
  if (game.scan) drawScan(game.scan);
  for (const q of game.fragile) drawFragileMark(q);
  for (const q of game.topples) if (q.t <= 0) drawFallenShelf(q);
  for (const q of game.bars) drawBar(q, false);
  if (!gloomy) {
    for (const q of game.walls) drawWallMark(q);
    for (const q of game.walls) drawWall(q);
    if (game.deadline) drawDeadline(game.deadline, a, b);
  }
  for (const q of game.skids) drawSkid(q);
  const cars: Vehicle[] = [],
    barriers: [number, number][] = [];
  if (game.place === 'carpark')
    for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++) {
      if (!laneRow(j)) continue;
      cars.push(...carsOn(j, cam.x - a - 700, cam.x + a + 700));
      for (let k = floor((cam.x - a) / TRAFFIC.stretch) - 1; barrierX(k) < cam.x + a + 60; k++)
        barriers.push([barrierX(k), j]);
    }
  for (const q of cars) drawHeadlights(q);
  if (game.gate) drawGateFloor(game.gate);
  for (const q of game.coins) drawCoin(q, false);
  for (const q of game.clamps) drawClamp(q);
  for (const q of game.tows) {
    drawTowMark(q, a + 12);
    if (q.t <= 0) cars.push({ x: towX(q), y: q.y, dir: q.dir, v: 99, k: 'towtruck' });
  }
  if (game.convoy) drawConvoyMark(game.convoy, a + 12);
  const convoy = game.convoy && game.convoy.t <= 0 ? convoyLanes(game.convoy) : [];
  for (const y of convoy)
    cars.push({ x: convoyX(game.convoy!), y, dir: game.convoy!.dir, v: 99, k: 'convoycar' });
  for (const q of game.strikes) drawStrike(q);
  for (const q of game.ladles) drawLadleMark(q);
  for (const q of game.brews) drawBrew(q, t);
  if (game.question) drawFields(game.question);
  for (const q of game.arms) if (q.t > 0) drawArm(q, t);
  for (const q of game.crates) drawCrateMark(q);
  for (const q of game.charts) drawChartMark(q);
  for (const q of game.towed) drawTowedMark(q);
  if (!gloomy) for (const q of game.treats) drawTreat(q, t);
  if (!gloomy && game.find) drawFind(game.find, t);
  for (const q of game.tapes) if (q.warn > 0) drawTape(q);
  for (const e of game.foes) if (e.role === 'virus') drawVirusMark(e);
  for (const w of game.surf) drawSurf(w);
  for (const e of game.foes) {
    if (e.gaze !== undefined && !game.ev && !gloomy) drawGaze(e);
    if (e.shield !== undefined && !gloomy) drawShieldArc(e);
    if (e.inhale) drawSneezeMark(e);
    if (e.suck && e.suck > 0) drawSuction(e, t);
    if (e.tee && e.tee > 0) drawTeeLines(e);
    drawCompanyCarMarks(e);
    if (e.jet) drawJetReach(e as Foe & { jet: Jet });
    drawMailroomMarks(e, t);
  }
  /* Barrier rope through the queue, so that you can spot it in the crowd */
  for (const e of game.foes)
    if (e.guests) {
      const rope = [e, ...e.guests.filter((o) => !o.dead)].map((o): XY => [o.x, o.y + o.r - 6]);
      g.lineCap = g.lineJoin = 'round';
      line(g, rope, 13);
      line(g, rope, 7, '#dc3a35');
    }
  for (const q of game.wet) drawWet(q);
  for (const q of game.beams) drawBeam(q);
  for (const q of game.bells) drawBellArea(q, t);
  drawPaper();
  if (game.lounge) drawWaitingArea(game.lounge, t);
  if (game.slick) drawSlick(game.slick, t);
  if (game.strip) drawErased(game.strip);
  if (game.eraser) drawEraser(game.eraser);
  if (working('accountant')) drawAudit(t);
  drawPast();
  if (game.decoy) drawDecoy(game.decoy);
  for (const o of game.pools) {
    const q = clamp(o.t * 2, 0, o.n - o.t < 0.08 ? 0.6 : 1);
    g.globalAlpha = min(1, o.t * 2) * 0.88;
    drawPuddle(
      hasGoldenShots('spill') ? 'gold' : variantId('spill') || 'coffee',
      o.x,
      o.y,
      o.r * q,
      o.r * 0.68 * q,
    );
    if (someEffects()) steam(o.x, o.y, t, o.r / 45, min(1, o.t));
    else
      for (let i = 0; i < 3; i++) {
        const w = (t * 0.8 + i / 3 + o.a) % 1;
        g.globalAlpha = (1 - w) * 0.4 * min(1, o.t);
        dotE(o.x + (i - 1) * o.r * 0.45, o.y - w * 40, 5 + w * 6, 5 + w * 6, '#fff');
      }
  }
  g.globalAlpha = 1;
  drawPaint();
  for (const o of game.litter) {
    g.globalAlpha = min(1, o.t * 2.5) * 0.85;
    putMid(shotDrawing('blaster', 'dart'), o.x, o.y, o.rot, 0.9, shotTint('blaster'));
  }
  g.globalAlpha = 1;
  for (const w of game.waves) {
    if (w.wait && w.wait > 0) continue;
    g.globalAlpha = 1 - (w.r / w.R) * 0.75;
    g.strokeStyle = shotColor('mail', '#dff3ff');
    g.lineWidth = 9;
    g.beginPath();
    g.arc(w.x, w.y, w.r, 0, TAU);
    g.stroke();
    g.strokeStyle = hasGoldenShots('mail') ? '#fff6c4' : variantOf('mail').c || '#3d8ac4';
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU + w.R;
      putMid(
        weaponDrawing('mail'),
        w.x + cos(q) * w.r,
        w.y + sin(q) * w.r,
        0,
        0.42,
        shotTint('mail'),
      );
    }
    g.globalAlpha = 1;
  }
  const inV = (o: Point, m = 70) => abs(o.x - cam.x) < a + m && abs(o.y - cam.y) < b + m;
  for (const q of game.gems)
    if (inV(q)) {
      const y = q.y + sin(q.t * 4) * 2;
      if (!q.v) shade(q.x, q.y + 14, 15);
      if (q.k === 'parcel') light(q.x, y, 70, '#ffd94a', 0.5);
      putMid(q.k, q.x, y, q.v ? 0.3 : 0, q.v ? 1.05 : 1);
    }
  const visibleCables: Cable[] = [];
  for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
    for (let j = floor((cam.y - b) / CS) - 1; j <= (cam.y + b) / CS + 1; j++)
      for (const q of props(i, j).cables || [])
        if (abs(q.x1 - cam.x) < a + 20) {
          visibleCables.push(q);
          drawCable(q, t);
        }
  for (const q of game.surge?.cables || []) {
    visibleCables.push(q);
    drawCable(q, t);
  }
  const poses: [Foe, Placement][] = [];
  const L: Standing[] = [];
  for (let i = floor((cam.x - a) / CS); i <= (cam.x + a) / CS + 1; i++)
    for (let j = floor((cam.y - b) / CS); j <= (cam.y + b) / CS + 1; j++)
      for (const q of props(i, j)) L.push([q.y, 1, q]);
  for (const e of game.foes) if (inV(e, 120)) L.push([e.y + e.r, 2, e]);
  for (const q of doors) {
    L.push([q.y - DOOR.r * 0.5, 7, q]);
    L.push([q.y + DOOR.r * 0.75, 8, q]);
  }
  for (const q of game.fragile) if (q.t <= 0) L.push([q.y + 16, 9, q]);
  for (const q of game.strays) L.push([q.y, 10, q]);
  for (const q of game.crates) if (q.t <= 0) L.push([q.y, 17, q]);
  for (const q of game.towed) if (q.t <= 0) L.push([q.y, 18, q]);
  for (const q of game.charts) if (q.t <= 0) L.push([q.y + q.r * 0.5, 19, q]);
  for (const q of game.tapes) if (q.warn <= 0) L.push([q.y - q.h / 2, 16, q]);
  for (const q of game.lanterns) L.push([q.y + 40, 11, q]);
  for (const q of cars) L.push([q.y + 21, 12, q]);
  for (const q of barriers) L.push([q[1] * CS - LANE.half, 13, q]);
  if (game.gate && game.gate.t <= 0)
    for (const q of gateArms(game.gate)) L.push([q.upright ? q.y - 2 : q.y, 15, q]);
  if (game.wreck) L.push([game.wreck.y + 24, 14, game.wreck]);
  L.push([game.p.y + 14, 3, game.p]);
  if (game.companion) L.push([game.companion.y + 14, 20, game.companion]);
  if (game.cake) L.push([game.cake.y + 22, 4, game.cake]);
  for (const o of trays) L.push([o.y + 18, 6, o]);
  for (const q of game.plants) L.push([q.y + 14, 5, q]);
  for (const q of game.typewriters) L.push([q.y + 14, 21, q]);
  L.sort((m, n) => m[0] - n[0]);
  /* All shadows first, so that none falls on a figure next to it */
  if (someEffects()) {
    /* whatever flies only has a small spot below it */
    for (const c of game.chairs) shade(c.x, c.y + 30 * c.size, 22 * c.size);
    for (const s of game.shots) shade(s.x, s.y + 17, 8 * s.size);
    for (const s of game.bad) if (inV(s)) shade(s.x, s.y + 18, 11);
    for (const [y, k, o] of L)
      if (k === 1) putShadow(furnitureAt(o), o.x, o.y - 3);
      else if (k === 3 && !o.roll) putShadow(game.p.k, o.x, y, o.fx, 1, S.looks.outfit);
      else if (
        k === 2 &&
        !o.f.fly &&
        !(o.under && o.under > 0) &&
        !(o.hide && o.hide > 0) &&
        !toppled(o)
      )
        putShadow(o.look || o.k, o.x, y - 2, facing(o) * (o.size || 1), o.size || 1);
  }
  for (const [y, k, o] of L) {
    if (k === 20) drawCompanion(o, y, t);
    else if (k === 21) drawTypewriter(o, y, t);
    else if (k === 1) {
      if (!someEffects()) {
        g.fillStyle = 'rgba(12,26,36,.3)';
        g.beginPath();
        g.roundRect(o.x - o.w + 6, o.y - o.h + 8, o.w * 2 + 4, o.h + 2, 8);
        g.fill();
      }
      const hides =
        abs(game.p.x - o.x) < o.w + 10 && game.p.y < o.y - o.h && game.p.y > o.y - o.h - 50;
      if (o.k === 'rack') {
        if (hides) g.globalAlpha = 0.6;
        put('rack', 0, o.x, o.y);
        g.globalAlpha = 1;
        for (let i = 0; i < 10; i++)
          if (sin(t * (2 + (i % 4)) + i * 2.3 + o.x) > 0) {
            const x = o.x - 110 + floor(i / 2) * 59,
              y = o.y - 44 + (i % 2) * 21,
              c = i % 3 ? '#8ff0a8' : '#ffd94a';
            dotE(x, y, 2.4, 2.4, c);
            light(x, y, 17, c, 0.6);
          }
      } else {
        const k = furnitureAt(o);
        /* the player stays visible behind the tall column */
        if (
          (k === 'column' || k === 'pillar') &&
          abs(game.p.x - o.x) < 34 &&
          game.p.y < o.y &&
          game.p.y > o.y - 170
        )
          g.globalAlpha = 0.55;
        else if (k === 'shelf' && hides) g.globalAlpha = 0.6;
        put(k, 0, o.x, o.y);
        g.globalAlpha = 1;
        furnitureEffects(k, o.x, o.y, t);
      }
    } else if (k === 19) {
      drawChartBar(o);
    } else if (k === 18) {
      const left = WRECKER.cars.last + o.t;
      shade(o.x, y - 4, 46);
      put(TOWED[o.look]!, 0, o.x, y + 5, left < 1 && !calm ? sin(t * 40) * 0.03 : 0);
    } else if (k === 17) {
      /* wobbles before it breaks apart */
      const left = FORKLIFT.crate.last + o.t;
      shade(o.x, y - 4, 30);
      put('palletbox', 0, o.x, y + 3, left < 1 && !calm ? sin(t * 40) * 0.05 : 0);
    } else if (k === 16) {
      drawTape(o);
    } else if (k === 14) {
      shade(o.x, y - 4, 100);
      put('wreck', 0, o.x, y + 4, 0, o.dir);
      steam(o.x + o.dir * 74, y - 62, t, 1.6, 0.9);
    } else if (k === 15) {
      drawGateArm(o);
    } else if (k === 13) {
      drawBarrier(...o, t);
    } else if (k === 12) {
      if (inV(o, 160)) drawCar(o, t, o.k);
    } else if (k === 11) {
      drawLantern(o, y, t, false);
    } else if (k === 10) {
      shade(o.x, y, 40);
      g.globalAlpha = min(1, (STRAY.last - o.t) * 2);
      put('bonedog', frameAt(o.t * 13), o.x, y - abs(sin(o.t * 13)) * 5, 0, o.dir);
      g.globalAlpha = 1;
    } else if (k === 9) {
      /* swells before it bursts */
      const q = 1 - o.t / -SORTER.fragile.rest,
        size = 1 + (q < 0.35 && !calm ? sin(t * 40) * 0.05 + 0.08 : 0);
      shade(o.x, y, 30);
      put('fragile', 0, o.x, y, 0, size, size);
    } else if (k >= 7) {
      drawDoorWings(o as RevolvingDoor, k === 8);
    } else if (k === 6) {
      drawTray(o, t);
    } else if (k === 5) {
      const q = min(1, (game.T - o.born) * 5, o.t * 4) * (o.evo ? 1.25 : 1);
      g.globalAlpha = 0.2;
      g.strokeStyle = '#a9e59a';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(o.x, o.y, o.R, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
      shade(o.x, y, 16);
      const sort = variantId('plant'),
        thick = sort === 'cactus' ? 0.55 : 1;
      if (o.bite > 0)
        for (const [x, u] of o.b!) {
          pen(g);
          line(
            g,
            [
              [o.x, y - 50 * q],
              [x, u],
            ],
            8 * thick,
          );
          line(
            g,
            [
              [o.x, y - 50 * q],
              [x, u],
            ],
            4 * thick,
            shotColor('plant', variantOf('plant').c || '#5cae5a'),
          );
          /* ivy grips, the cactus only stings */
          if (sort === 'cactus') continue;
          dotE(x, u, 9, 9, INK);
          dotE(x, u, 6.5, 6.5, sort ? '#7cc46a' : '#dc3a35');
        }
      put(
        weaponDrawing('plant'),
        0,
        o.x,
        y,
        sin(t * 3 + o.born) * 0.06,
        q * (o.bite > 0 ? 1.15 : 1),
        q,
        weaponTint('plant'),
      );
      twinkle('plant', o.x, y - 40 * q, t + o.born);
    } else if (k === 4) {
      shade(o.x, y, 46);
      put('cake', 0, o.x, y);
      g.fillStyle = INK;
      g.beginPath();
      g.roundRect(o.x - 34, y - 110, 68, 11, 5);
      g.fill();
      g.fillStyle = '#ff9dae';
      g.fillRect(o.x - 31, y - 107, 62 * clamp(o.hp / 60, 0, 1), 5);
    } else if (k === 2) {
      /* the pneumatic tube sinks into the floor quickly and pops out again */
      const out = o.under && o.under > 0 ? clamp(1 - (TUBE.warn - o.under) * 6, 0, 1) : 1,
        rise = min(out, o.up ? 0.35 + (game.T - o.up) * 5 : 1);
      if (rise <= 0) continue;
      if (o.role === 'consultant') drawReach(o, 150, '#ffd94a');
      if (o.elite) drawReach(o, ELITE.reach, '#ffd94a');
      if (o.role === 'council') drawReach(o, COUNCIL.r, '#6fd0ff');
      /* whoever is lying down does not bob */
      const w = o.f.v ? sin(o.t * (o.f.boss ? 7 : 11)) : 0,
        f = frameAt(o.f.v ? o.t * (o.f.boss ? 7 : 11) : null, !calm && blinks(o.t)),
        up = o.f.fly ? 12 + sin(o.t * 5) * 4 : 0;
      shade(o.x, y, o.r * 0.95);
      if (o.tele > 0 || (o.windup && o.windup > 0)) drawCharge(o);
      if ((typeof o.race === 'number' && o.race > 0) || (o.dash > 0 && !o.f.boss))
        trail(o as Foe & { rot: number }, '#fff', () => {});
      const j = o.tele > 0 || (o.fall && o.fall > TOPPLE) ? rnd(-3, 3) : 0,
        size = o.size || 1;
      const pose: Placement = [
        f,
        o.x + j,
        y - up,
        w * 0.05,
        facing(o) * size,
        (1 + abs(w) * 0.03) * rise * size,
      ];
      const lying = toppled(o);
      if (lying) {
        /* it turns around its feet until it points along the strip */
        pose[1] = o.x + cos(o.ang!) * 20 * lying;
        pose[2] = y - (y - o.y - sin(o.ang!) * 20) * lying;
        pose[3] = atan2(cos(o.ang!), -sin(o.ang!)) * lying;
        pose[5] = 1 + 0.12 * lying;
      }
      if ((o.steam && o.steam > 0) || (o.puff && o.puff > 0)) drawSteam(o, t);
      if (o.role === 'copier' && o.aim) {
        g.globalAlpha = 0.25 + 0.5 * (1 - o.act / COPY.warn);
        g.lineCap = 'round';
        line(
          g,
          [
            [o.x, y - 40],
            [o.aim.x, o.aim.y],
          ],
          13,
          '#8ff0a8',
        );
        line(
          g,
          [
            [o.x, y - 40],
            [o.aim.x, o.aim.y],
          ],
          4,
          '#fff',
        );
        g.globalAlpha = 1;
      }
      if (o.port) {
        /* The hacker dissolves, the destination is already visible as a shrinking circle */
        const q = o.port.t / o.port.n,
          { x, y: v } = o.port;
        g.globalAlpha = 0.3;
        dotE(x, v, o.r, o.r, '#8ff0a8');
        g.globalAlpha = 1;
        g.strokeStyle = '#8ff0a8';
        g.lineWidth = 4;
        g.setLineDash([12, 8]);
        g.beginPath();
        g.arc(x, v, o.r + q * 60, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 0.5 * (1 - q);
        put(o.k, f, x, v + o.r);
        g.globalAlpha = 0.25 + 0.75 * q;
      }
      /* between the false lanterns, only the way it swings gives the archivist away */
      if (o.hide && o.hide > 0) {
        drawLantern(o, y, t, true);
        continue;
      }
      if (o.k === 'dog') o.look = o.tired && o.tired > 0 ? 'tireddog' : '';
      if (o.shield !== undefined && sin(o.shield) < 0) drawShield(o, y);
      if (o.elite) drawRim(o, pose);
      if (o.marked && o.marked > 0) drawMarked(o, pose);
      put(o.look || o.k, ...pose, o.fl > 0 ? 'white' : o.by ? 'gray' : '');
      if (o.shield !== undefined && sin(o.shield) >= 0) drawShield(o, y);
      g.globalAlpha = 1;
      if (o.covered && o.covered > 0 && !o.spared)
        put('paragraph', 0, o.x + o.r * 0.8, y - o.r * 2 - 2);
      poses.push([o, pose]);
      foeLight(o);
      drawStatus(o, y, t);
      if (o.guarded) drawUmbrella(o.x + j, y);
      if (o.k === 'update') {
        const u = o.load || 0;
        g.fillStyle = u > 0.8 ? '#dc3a35' : '#5cae5a';
        g.fillRect(o.x + j - 56, y - 56, 112 * u, 14);
        g.font = '700 15px "Barlow Condensed",sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#fff';
        g.fillText(texts.percent(floor(u * 100)), o.x + j, y - 44);
      }
      if (o.sayT && o.sayT > 0)
        bubble(
          o.x + (o.f.boss ? 0 : o.x < game.p.x ? -45 : 45),
          y - (o.f.boss ? 176 : 78),
          o.say!,
          o.f.boss ? 19 : 14,
        );
    } else {
      const p = o as Player;
      shade(p.x, y, 15);
      drawRing(p, y);
      const f = frameAt(p.walk || null, !calm && blinks(t));
      if (p.tied > 0) drawTied(p, y, false);
      if (p.roll) drawRoll(p, y);
      else if (!(p.inv > 0 && !p.door && p.hurt <= 0 && floor(t * 18) % 2 && !calm)) {
        put(
          game.p.k,
          f,
          p.x,
          y - (p.walk ? abs(sin(p.walk)) * 3 : 0),
          p.walk ? sin(p.walk) * 0.05 : 0,
          p.fx,
          1,
          p.hurt > 0.1 ? 'white' : '',
          S.looks.outfit,
        );
        drawHeld(p, y);
      }
      if (p.tied > 0) drawTied(p, y, true);
      if (working('hero')) drawRules(p, y);
      if (p.reserve > 0) drawReserve(p, y);
      if (p.clamped > 0) putMid('clamp', p.x, y + 1, 0, 0.8);
    }
  }
  if (working('student')) drawCarried('caffeine', t);
  if (game.p.sample) drawCarried(weaponDrawing(game.p.sample.k), t);
  for (const q of game.coins) drawCoin(q, true);
  /* in the dark only further below, on top of the darkness */
  if (!gloomy) for (const q of game.clouds) drawCloud(q, t);
  for (const q of game.ladles)
    if (q.t < 0.3) put('ladle', 0, q.x, q.y + 12 - (q.t / 0.3) * 260, 0.2);
  for (const q of game.brews) if (q.t > 0) drawPour(q);
  for (const e of game.foes) if (e.jet) drawJet(e, t);
  for (const q of game.arms) if (q.t <= 0) drawArm(q, t);
  for (const q of game.crates)
    if (q.t > 0 && q.t < 0.35) put('palletbox', 0, q.x, q.y + 3 - (q.t / 0.35) * 300, q.t);
  for (const q of game.towed)
    if (q.t > 0 && q.t < 0.35) put(TOWED[q.look]!, 0, q.x, q.y + 5 - (q.t / 0.35) * 340, q.t * 0.6);
  drawLinks(t);
  for (const e of game.foes) if (e.k === 'wrecker') drawHook(e, t);
  for (const q of game.cans) {
    shade(q.x, q.y + 11, 14);
    drawCan(q, t);
  }
  for (const [q, left, k] of [
    ...chutes.map((q) => [q, chuteWait(q), 'express'] as const),
    ...game.fragile.map((q) => [q, q.t, 'fragile'] as const),
  ])
    if (left > 0 && left < 0.35) put(k, 0, q.x, q.y + 16 - (left / 0.35) * 300, left * 2);
  const mugs = armedLevel('mugs'),
    laser = armedLevel('laser');
  if (mugs) {
    const l = mugs - 1,
      s = weaponLevel('mugs', l + 1),
      reach = mugReach(s[2]),
      { size: big = 1 } = variantOf('mugs'),
      tint = weaponTint('mugs', l === 5);
    for (let i = 0; i < s[0]; i++) {
      const q = game.p.spin + (i / s[0]) * TAU,
        x = game.p.x + cos(q) * reach,
        y = game.p.y + sin(q) * reach;
      shade(x, y + 17, 11);
      putMid(
        weaponDrawing('mugs', l === 5),
        x,
        y,
        sin(t * 6 + i) * 0.2,
        (l === 5 ? 0.95 : 0.85) * big,
        tint,
      );
      if (l === 5) light(x, y, 38, '#ffd94a', 0.4);
      twinkle('mugs', x, y, t + i * 0.4);
      steam(x, y - 12, t + i, 0.55, 0.9);
    }
  }
  if (laser && game.p.lasT > 0) {
    const l = laser - 1,
      q = weaponLevel('laser', l + 1),
      R = q[2] * rangeFactor(),
      golden = hasGoldenShots('laser'),
      tint = shotColor('laser', variantOf('laser').c),
      /* violet like the stars above whoever is confused */
      dazzling = isDazzling();
    for (let i = 0; i < q[0]; i++) {
      const c = game.p.las + (i / q[0]) * TAU,
        m: [XY, XY] = [
          [game.p.x + cos(c) * 14, game.p.y - 6 + sin(c) * 14],
          [game.p.x + cos(c) * R, game.p.y + sin(c) * R],
        ];
      beam(
        ...m,
        l > 4 ? 13 : 9,
        dazzling ? '#b07aff' : l > 4 && !golden ? '#3d9aff' : tint || '#ff3a30',
      );
      g.lineCap = 'round';
      g.globalAlpha = 0.4;
      line(
        g,
        m,
        l > 4 ? 17 : 12,
        dazzling ? '#c9a2ff' : l > 4 && !golden ? '#6fd0ff' : tint || '#ff4a40',
      );
      g.globalAlpha = 1;
      line(
        g,
        m,
        l > 4 ? 6 : 4,
        dazzling ? '#8a4fe0' : l > 4 && !golden ? '#3d8ac4' : tint || '#dc3a35',
      );
      line(g, m, 1.8, '#fff');
      dotE(m[1][0], m[1][1], 6, 6, '#fff');
    }
  }
  for (const o of game.bands) {
    g.globalAlpha = 0.5;
    line(
      g,
      [
        [o.px * 2.5 - o.x * 1.5, o.py * 2.5 - o.y * 1.5],
        [o.x, o.y],
      ],
      3,
      shotColor('rubberband', variantOf('rubberband').c || '#ff9dae'),
    );
    g.globalAlpha = 1;
    putMid(weaponDrawing('rubberband'), o.x, o.y, o.rot, 0.55, shotTint('rubberband'));
  }
  for (const c of game.chairs) {
    const k = weaponDrawing('chair', c.evo),
      tint = weaponTint('chair', c.evo);
    trail(c, c.evo ? '#ffd94a' : shotColor('chair', '#dff3ff'), (o) =>
      putMid(k, o.x, o.y, o.rot, c.size, tint),
    );
    putMid(k, c.x, c.y, c.rot, c.size, tint);
    twinkle('chair', c.x, c.y, t);
    if (c.evo) light(c.x, c.y, 80, '#ffd94a', 0.4);
  }
  for (const c of game.cases) {
    shade(c.x, c.y + c.r + 8, c.r * 0.8);
    const k = weaponDrawing('briefcase', c.evo),
      tint = weaponTint('briefcase', c.evo);
    trail(c, c.evo ? '#ffd94a' : shotColor('briefcase', '#ffe2b8'), (o) =>
      putMid(k, o.x, o.y, o.rot, c.size * 0.9, tint),
    );
    putMid(k, c.x, c.y, c.rot, c.size * 0.9, tint);
    twinkle('briefcase', c.x, c.y, t);
    if (c.evo) light(c.x, c.y, 70, '#ffd94a', 0.4);
  }
  for (const e of game.foes) if (e.ring) drawRingMark(e);
  for (const w of game.gusts) drawGust(w);
  drawDucks();
  for (const w of game.swings) drawSwing(w);
  for (const q of game.bells) if (q.left) drawBell(q, t);
  drawTorch();
  for (const q of game.splashes) drawSplash(q);
  drawNotes();
  drawLetters();
  drawMuzzles();
  /* below the shots, those have to stay visible */
  drawPromotion();
  for (const s of game.shots)
    if (s.k === 'dot') {
      drawConfetti(s, t);
    } else if (s.k !== 'letter') {
      if (s.pins) light(s.x, s.y, 34, '#ffd94a', 0.6);
      if (s.booster) light(s.x, s.y, 40, '#8ff0c8', 0.7);
      putMid(
        shotDrawing(s.src, s.k),
        s.x,
        s.y,
        s.rot,
        s.size * (s.pins ? 1.4 : 1),
        shotTint(s.src),
      );
    }
  for (const s of game.bad)
    putMid(s.k, s.x, s.y, s.k === 'ring' ? 0 : s.rot, s.k === 'ring' ? 1 + sin(t * 12) * 0.12 : 1);
  drawBits();
  for (const q of visibleCables)
    if (cableState(q) === 2)
      for (const w of [0.15, 0.5, 0.85])
        light(q.x1 + (q.x2 - q.x1) * w, q.y1 + (q.y2 - q.y1) * w, 70, '#6fd0ff', 0.4);
  /* Daylight */
  const tint = simpleTint(clockTime());
  if (!drawLight(a, b, t) && tint) {
    g.fillStyle = tint;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
  }
  /* the flash at the bag check, only a short one */
  const flash = working('guard') ? game.p.ability.left - skill('guard').last + 0.35 : 0;
  if (flash > 0) {
    g.fillStyle = `rgba(255,250,225,${calm ? 0.2 : flash * 1.8})`;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
  }
  /* like an old photo, as long as everything is as it used to be */
  if (working('retiree')) {
    g.fillStyle = `rgba(150,100,35,${0.24 * min(1, game.p.ability.left * 2)})`;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
  }
  if (game.ev?.k === 'fire') {
    g.fillStyle = `rgba(224,40,36,${calm ? 0.2 : 0.23 + 0.11 * sin(t * 4)})`;
    g.fillRect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
    if (!calm) {
      g.strokeStyle = 'rgba(205,235,255,.55)';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 70; i++) {
        const x = cam.x - a + ((i * 137.5) % (a * 2)),
          y = cam.y - b + ((i * 91.7 + t * 900) % (b * 2));
        g.moveTo(x, y);
        g.lineTo(x - 3, y + 20);
      }
      g.stroke();
    }
  }
  if (game.place === 'archive') drawGloom(a, b);
  if (gloomy) {
    let q = 1;
    if (game.ev?.k === 'dark') {
      q = min(1, (game.ev.n - game.ev.t) * 3, game.ev.t * 2);
      const c = g.createRadialGradient(game.p.x, game.p.y, 110, game.p.x, game.p.y, 250);
      c.addColorStop(0, 'rgba(12,8,28,0)');
      c.addColorStop(1, `rgba(12,8,28,${0.94 * q})`);
      g.fillStyle = c;
      /* the flashlight keeps its cone clear */
      g.beginPath();
      g.rect(cam.x - a - 12, cam.y - b - 12, a * 2 + 24, b * 2 + 24);
      for (const o of game.beams) sector(o);
      g.fill('evenodd');
    }
    g.globalAlpha = q;
    for (const [e, pose] of poses) if (!inLight(e) && !lit(e)) putEyes(e.look || e.k, ...pose);
    for (const e of game.foes) if (e.shield !== undefined) drawShieldArc(e);
    for (const e of game.foes)
      if ((e.windup && e.windup > 0) || (e.tele > 0 && !e.f.boss)) drawCharge(e);
    for (const q of game.treats) drawTreat(q, t);
    if (game.find) drawFind(game.find, t);
    for (const q of game.tapes) drawTape(q);
    for (const q of game.topples) if (q.t > 0) drawToppleMark(q);
    if (game.deadline) drawDeadline(game.deadline, a, b);
    if (game.gate) {
      drawGateFloor(game.gate);
      if (game.gate.t <= 0) for (const q of gateArms(game.gate)) drawGateArm(q);
    }
    for (const q of game.coins) drawCoin(q, false);
    for (const q of game.clamps) drawClamp(q);
    for (const q of game.tows) drawTowMark(q, a + 12);
    if (game.convoy) drawConvoyMark(game.convoy, a + 12);
    for (const q of cars) {
      drawHeadlights(q);
      if (inV(q, 160)) drawCar(q, t, q.k);
    }
    for (const q of barriers) drawBarrier(...q, t);
    for (const q of game.bars) drawBar(q, true);
    for (const q of game.walls) drawWallMark(q);
    for (const q of game.walls) drawWall(q);
    for (const q of visibleCables) drawCable(q, t, true);
    for (const o of trays) if (o.state) drawTray(o, t);
    for (const q of chutes) if (chuteWait(q) < CHUTE.warn) drawChute(q);
    if (game.scan) drawScan(game.scan);
    for (const q of game.fragile) drawFragileMark(q);
    for (const q of game.crates) drawCrateMark(q);
    if (game.question) drawFields(game.question);
    for (const q of game.charts) drawChartMark(q);
    for (const q of game.towed) drawTowedMark(q);
    drawLinks(t);
    for (const e of game.foes) if (e.hook && e.hook.t <= 0) drawHook(e, t);
    for (const q of game.arms) drawArm(q, t);
    for (const q of game.cans) drawCan(q, t);
    for (const e of game.foes) {
      if (e.inhale) drawSneezeMark(e);
      if (e.ring) drawRingMark(e);
      if (e.tele > 0) drawCharge(e);
      drawCompanyCarMarks(e);
      if (e.gaze !== undefined && !game.ev) drawGaze(e);
      drawMailroomMarks(e, t);
    }
    for (const q of game.clouds) drawCloud(q, t);
    for (const o of game.bad) if (inV(o)) putMid(o.k, o.x, o.y, o.k === 'ring' ? 0 : o.rot);
    g.globalAlpha = 1;
  }
  if (game.noStopping) drawNoStopping(game.noStopping);
  if (game.question) drawQuestion(game.question, a, b);
  drawQuip();
  g.textAlign = 'center';
  g.lineJoin = 'round';
  for (const q of game.texts) {
    g.globalAlpha = min(1, q.t * 3);
    g.font = `700 ${q.z}px "Barlow Condensed",sans-serif`;
    g.lineWidth = 4;
    g.strokeStyle = INK;
    /* the canvas also writes numbers */
    g.strokeText(q.s as string, q.x, q.y);
    g.fillStyle = q.c;
    g.fillText(q.s as string, q.x, q.y);
  }
  g.globalAlpha = 1;
  if (game.swap) swapSign(t);
  else if (game.p.watched > 0) watchedSign(game.p);
  drawArrows(t);
  drawLift();
  if (game.stick && !game.stick.dpad) {
    g.setTransform(D, 0, 0, D, 0, 0);
    g.globalAlpha = 0.3;
    dotE(game.stick.x, game.stick.y, 58, 58, INK);
    g.globalAlpha = 0.75;
    dotE(game.stick.x + game.stick.dx * 40, game.stick.y + game.stick.dy * 40, 24, 24, '#fbf6e9');
    g.globalAlpha = 1;
  }
}

/* Lantern in the dark with a hooded shape behind it. The real one swings. */
function drawLantern(o: Point, y: number, t: number, real: boolean) {
  shade(o.x, y, 30);
  g.globalAlpha = 0.35;
  const side = o.x > game.p.x ? -1 : 1;
  put('archivist', 0, o.x, y, 0, side);
  g.globalAlpha = 1;
  /* in the hand of the drawing below */
  const angle = real ? sin(t * 7) * 0.6 : 0,
    x = o.x + side * 39;
  putMid('lantern', x - sin(angle) * 29, y - 43 + cos(angle) * 29, angle, 1.85);
  light(x, y - 14, 110, '#ffc46a', 0.6);
}

/* Red drops rise above scalded enemies, blue ones run down wet ones, violet stars circle around confused ones, yellow
   sound waves ring next to stunned ones and a Z rises above drowsy ones. Whoever is stuck wears the note itself, marked
   ones have an outline, see drawMarked.
   Guests of the queue have the status at its head, the drawing only appears there. */
function drawStatus(e: Foe, y: number, t: number) {
  const top = y - ART[e.k]![1] - 4;
  if (e.scalded && e.scalded > 0)
    for (const s of [-1, 1]) {
      const w = calm ? 0.4 : (t * 1.4 + s * 0.25 + 1) % 1;
      drop(e.x + s * e.r * 0.45, top + 8 - w * 12, 1 - w * 0.5);
    }
  if (e.frozen && e.frozen > 0)
    e.locked
      ? drawLock(e, top)
      : e.vines
        ? drawVines(e, y)
        : e.pinned
          ? drawPin(e, y)
          : drawIce(e, y);
  if (e === game.priority) drawPriority(e, y, top, t);
  if (working('lead') && !e.f.boss) drawAnger(e, top);
  if (e.dazzled && e.dazzled > 0) drawDazzle(e, top);
  if (e.wet && e.wet > 0)
    for (const s of [-1, 1]) {
      const w = calm ? 0.5 : (t * 0.9 + s * 0.25 + 1) % 1;
      drop(
        e.x + s * e.r * 0.75,
        y - e.r * (1.5 - w * 1.2),
        min(1, e.wet * 2) * (1 - w * 0.6),
        '#7fd4ff',
      );
    }
  if (e.stunned && e.stunned > 0) drawStun(e, top);
  if (e.drowsy && e.drowsy > 0) drawSleep(e, top, t);
  if ((e.confused && e.confused > 0) || (e.dizzy && e.dizzy > 0))
    for (let i = 0; i < 3; i++) {
      const q = (calm ? 0 : t * 5) + (i / 3) * TAU;
      star(e.x + cos(q) * e.r * 0.8, top + sin(q) * 5);
    }
}
/* Sound waves of the desk bell on both sides of the head */
function drawStun(e: Foe, top: number) {
  g.globalAlpha = min(1, e.stunned! * 6);
  g.lineCap = 'round';
  for (const [color, width] of [
    [INK, 6],
    ['#ffd94a', 3],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    for (const side of [0, PI])
      for (const r of [e.r * 0.8, e.r * 0.8 + 8]) {
        g.beginPath();
        g.arc(e.x, top + 8, r, side - 0.5, side + 0.5);
        g.stroke();
      }
  }
  g.globalAlpha = 1;
}
/* Two letters Z that rise to the upper right */
function drawSleep(e: Foe, top: number, t: number) {
  g.lineCap = g.lineJoin = 'round';
  for (const i of [0, 0.5]) {
    const w = calm ? 0.2 + i : (t * 0.6 + i) % 1,
      s = 3 + w * 4,
      x = e.x + e.r * 0.4 + w * 14,
      y = top + 6 - w * 20,
      z: XY[] = [
        [x - s, y - s],
        [x + s, y - s],
        [x - s, y + s],
        [x + s, y + s],
      ];
    g.globalAlpha = min(1, e.drowsy! * 2) * (1 - w * w);
    line(g, z, 6);
    line(g, z, 2.6, '#8ff0c8');
  }
  g.globalAlpha = 1;
}
/* Two big staples across an enemy that is pinned down, they fade at the end */
function drawPin(e: Foe, y: number) {
  const w = e.r + 6,
    h = min(ART[e.k]![1], e.r * 3);
  g.globalAlpha = min(1, e.frozen! * 4);
  g.lineCap = g.lineJoin = 'round';
  for (const v of [0.3, 0.68]) {
    const staple: XY[] = [
      [e.x - w, y - h * v + 9],
      [e.x - w, y - h * v],
      [e.x + w, y - h * v],
      [e.x + w, y - h * v + 9],
    ];
    line(g, staple, 8);
    line(g, staple, 4, '#ffd94a');
  }
  g.globalAlpha = 1;
}
/* Padlock above an enemy that the janitor has locked in */
function drawLock(e: Foe, top: number) {
  g.globalAlpha = min(1, e.frozen! * 4);
  putMid('padlock', e.x, top, 0, 0.42);
  g.globalAlpha = 1;
}
/* Two vines wound around an enemy, they grow quickly and wither at the end */
function drawVines(e: Foe, y: number) {
  const w = e.r + 5,
    h = min(ART[e.k]![1], e.r * 3);
  g.globalAlpha = min(1, e.frozen! * 4);
  g.lineCap = g.lineJoin = 'round';
  for (const [color, width] of [
    [INK, 8],
    ['#5cae5a', 4.2],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (const s of [-1, 1]) {
      g.moveTo(e.x + s * w, y + 3);
      g.bezierCurveTo(e.x + s * w, y - h * 0.4, e.x - s * w, y - h * 0.2, e.x - s * w, y - h * 0.6);
    }
    g.stroke();
  }
  for (const s of [-1, 1]) dotE(e.x + s * w, y - h * 0.6, 6, 4, '#8fd06a');
  g.globalAlpha = 1;
}
/* Whoever has top priority for the project manager */
function drawPriority(e: Foe, y: number, top: number, t: number) {
  g.strokeStyle = '#dc3a35';
  g.lineWidth = 4;
  g.setLineDash([14, 9]);
  g.lineDashOffset = calm ? 0 : -t * 40;
  g.beginPath();
  g.ellipse(e.x, y, e.r + 16, (e.r + 16) * 0.6, 0, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  g.lineDashOffset = 0;
  putMid('bullseye', e.x, top - 14 + (calm ? 0 : sin(t * 6) * 3), 0, 0.75);
}
/* Red zigzag above enemies that go for each other */
function drawAnger(e: Foe, top: number) {
  const zigzag: XY[] = [
    [e.x - 9, top + 2],
    [e.x - 3, top - 7],
    [e.x + 3, top + 1],
    [e.x + 9, top - 8],
  ];
  g.lineCap = g.lineJoin = 'round';
  line(g, zigzag, 6.5);
  line(g, zigzag, 3, '#ff5a4a');
}
/* Block of ice around a frozen enemy, it melts at the end */
function drawIce(e: Foe, y: number) {
  const w = e.r + 9,
    h = min(ART[e.k]![1] + 4, e.r * 3.6);
  g.globalAlpha = min(1, e.frozen! * 4);
  g.beginPath();
  g.moveTo(e.x - w, y + 4);
  g.lineTo(e.x - w * 0.94, y - h * 0.78);
  g.lineTo(e.x - w * 0.5, y - h);
  g.lineTo(e.x + w * 0.62, y - h * 0.94);
  g.lineTo(e.x + w, y - h * 0.62);
  g.lineTo(e.x + w * 0.96, y + 4);
  g.closePath();
  g.fillStyle = 'rgba(150,220,255,.5)';
  g.fill();
  g.strokeStyle = '#3d8ac4';
  g.lineWidth = 3;
  g.stroke();
  g.lineCap = 'round';
  for (const [x, v, l] of [
    [-0.62, 0.72, 0.3],
    [-0.3, 0.8, 0.16],
  ] as const)
    line(
      g,
      [
        [e.x + w * x, y - h * v],
        [e.x + w * x, y - h * (v - l)],
      ],
      4,
      '#fff',
    );
  g.globalAlpha = 1;
}
function drop(x: number, y: number, alpha: number, color = '#ff5a3c') {
  g.globalAlpha = alpha;
  for (const [r, c] of [
    [6.5, INK],
    [4.2, color],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, y - r * 1.8);
    g.quadraticCurveTo(x + r * 1.3, y, x, y + r);
    g.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.8);
    g.fill();
  }
  g.globalAlpha = 1;
}
function star(x: number, y: number) {
  for (const [r, c] of [
    [8, INK],
    [4.8, '#c9a2ff'],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU,
        l = i % 2 ? r * 0.5 : r;
      g.lineTo(x + cos(q) * l, y + sin(q) * l);
    }
    g.fill();
  }
}

/* Gust of the fan: curved lines run outwards in the cone, see src/game/fan.ts */
function drawGust(w: Gust) {
  const q = w.r / w.R,
    cold = w.freeze > 0,
    golden = hasGoldenShots('fan');
  g.lineCap = 'round';
  g.globalAlpha = (1 - q * q) * 0.22;
  g.fillStyle = golden ? GOLD.color : cold ? '#6fd0ff' : '#dff3ff';
  g.beginPath();
  g.moveTo(w.x, w.y);
  g.arc(w.x, w.y, w.r, w.a - FAN.half, w.a + FAN.half);
  g.fill();
  for (const [back, width] of [
    [0, 7],
    [26, 5],
    [50, 3],
  ] as const) {
    const r = w.r - back;
    if (r < 16) continue;
    g.globalAlpha = (1 - q * 0.75) * (1 - back / 90);
    /* three pieces instead of a whole arc, so that nobody takes it for the mass email */
    for (const s of [-1, 0, 1]) {
      const a = w.a + s * FAN.half * 0.68;
      g.strokeStyle = golden ? '#c98210' : cold ? '#3d8ac4' : '#8fb4c9';
      g.lineWidth = width + 2.5;
      g.beginPath();
      g.arc(w.x, w.y, r - abs(s) * 8, a - FAN.half * 0.24, a + FAN.half * 0.24);
      g.stroke();
      g.strokeStyle = golden ? '#ffe98a' : cold ? '#c9f1ff' : '#fff';
      g.lineWidth = width - 1;
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  /* The device is only drawn once per volley: the fan in the hand, the air conditioning above the head */
  if (!w.first) return;
  if (w.evo) putMid('aircon', w.x, w.y - 74, 0, 0.8, weaponTint('fan', true));
  else
    putMid(
      weaponDrawing('fan'),
      w.x + (cos(w.a) < 0 ? -30 : 30),
      w.y + 2,
      0,
      0.6,
      weaponTint('fan'),
    );
}

/* Smaller than the player, so that nobody takes it for an enemy */
export const COMPANION = 0.85;
function drawCompanion(o: Companion, y: number, t: number) {
  const kind = LOOKS.companion[S.looks.companion as LookId<'companion'>];
  if (!kind) return;
  const waits = companionWaits(o),
    f = frameAt(waits ? null : o.walk, !calm && blinks(t + 1.3));
  shade(o.x, y, 13);
  put(waits ? kind.still! : kind.k!, f, o.x, y, 0, o.fx * COMPANION, COMPANION);
}

/* Rubber ducks waddle and hop, a ring shows how far the squeak reaches */
function drawDucks() {
  const { size = 1 } = variantOf('duck'),
    evo = armedLevel('duck') > 5,
    tint = weaponTint('duck', evo),
    k = evo ? 'coolduck' : weaponDrawing('duck');
  for (const q of game.ducks) {
    if (q.quack > 0) {
      const w = 1 - q.quack / DUCK.quack;
      g.globalAlpha = 1 - w;
      g.strokeStyle = '#ffe88f';
      g.lineWidth = 6 * (1 - w) + 1;
      g.beginPath();
      g.arc(q.x, q.y, q.R! * (0.35 + 0.65 * w), 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
    /* it is squeezed flat while squeaking */
    const flat = q.quack > 0 && !calm ? sin((q.quack / DUCK.quack) * PI) * 0.3 : 0,
      s = 0.8 * size;
    shade(q.x, q.y + 12 * size, 13 * size);
    put(
      k,
      0,
      q.x,
      q.y + 13 * size - (calm ? 0 : abs(sin(q.walk)) * 5),
      calm ? 0 : sin(q.walk) * 0.16,
      q.fx * s * (1 + flat),
      s * (1 - flat),
      tint || '',
    );
    twinkle('duck', q.x, q.y, q.walk * 0.1);
  }
}

/* Trail of the graphics pen. All dabs of a colour are one shape, so that the overlaps don't show. */
const PAINT_COLOR = '#9b6cf0',
  RAINBOW = ['#ff5f7e', '#ff9a3c', '#ffd94a', '#5fd08a', '#4fb4ff', PAINT_COLOR],
  GOLDEN_PAINT = ['#ffc629', '#ffd552'];
function drawPaint() {
  const { ink, fills } = game;
  for (const f of fills) {
    g.globalAlpha = min(1, f.t / PAINT.show) * 0.6;
    g.fillStyle = shotColor('pen', PAINT_COLOR);
    g.beginPath();
    for (const o of f.points) g.lineTo(o.x, o.y + 10);
    g.closePath();
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#fff';
    g.stroke();
  }
  const colors = hasGoldenShots('pen')
      ? GOLDEN_PAINT
      : armedLevel('pen') > 5
        ? RAINBOW
        : [variantOf('pen').c || PAINT_COLOR],
    blob = (list: Game['ink'], wider: number) => {
      g.beginPath();
      for (const o of list) {
        const r = dabRadius(o) + wider;
        g.moveTo(o.x + r, o.y + 10);
        g.ellipse(o.x, o.y + 10, r, r * 0.8, 0, 0, TAU);
      }
      g.fill();
    };
  g.globalAlpha = 0.5;
  g.fillStyle = INK;
  blob(ink, 3);
  g.globalAlpha = 0.85;
  colors.forEach((c, i) => {
    g.fillStyle = c;
    blob(
      ink.filter((o) => floor(o.n / 5) % colors.length === i),
      0,
    );
  });
  /* the strong hit of the highest tier */
  if (game.special.flash && game.special.flash > 0) {
    g.globalAlpha = 0.7;
    g.fillStyle = '#fff';
    blob(ink, 0);
  }
  /* wet shine */
  g.globalAlpha = 0.35;
  g.fillStyle = '#fff';
  g.beginPath();
  for (const o of ink) {
    if (o.n % 4) continue;
    const r = dabRadius(o);
    g.moveTo(o.x, o.y + 10 - r * 0.4);
    g.ellipse(o.x - r * 0.3, o.y + 10 - r * 0.4, r * 0.3, r * 0.14, 0, 0, TAU);
  }
  g.fill();
  g.globalAlpha = 1;
}
/* Swing of the mop: a wiped trail that fades behind it, see src/game/mop.ts */
function drawSwing(w: Swing) {
  const now = mopAngle(w),
    c = weaponTint('mop', w.evo),
    length = min(1.7, w.t * 12);
  g.lineCap = 'butt';
  const wiped = hasGoldenShots('mop')
    ? [GOLD.color, '#ffe98a', '#fff']
    : ['#8fd4ee', '#dff3ff', '#fff'];
  for (const [i, color] of wiped.entries()) {
    const tail = now - w.dir * length * (1 - i * 0.25);
    g.globalAlpha = 0.3;
    g.strokeStyle = color;
    g.lineWidth = w.R * (0.42 - i * 0.11);
    g.beginPath();
    g.arc(w.x, w.y, w.R * 0.78, tail, now, w.dir < 0);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (w.evo) putMid('polisher', w.x + cos(now) * w.R * 0.75, w.y + sin(now) * w.R * 0.75, 0, 1, c);
  /* the strands point outwards */
  else {
    const far = w.R - 34;
    putMid(
      weaponDrawing('mop'),
      w.x + cos(now) * far,
      w.y + sin(now) * far,
      now - PI / 2,
      max(1, w.R / 100),
      c,
    );
  }
}
/* Wet floor behind the floor polisher */
function drawWet(q: Game['wet'][number]) {
  const a = min(1, q.t * 1.5, (q.n - q.t) * 6);
  g.globalAlpha = a * 0.3;
  dotE(q.x, q.y, q.r, q.r * 0.68, '#6fc4e8');
  g.globalAlpha = a * 0.55;
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.ellipse(q.x, q.y, q.r * 0.72, q.r * 0.46, 0, 3.5, 4.4);
  g.stroke();
  g.globalAlpha = 1;
}
/* How far the burst of a desk bell reaches, sound waves run outwards as far as enemies hear it */
/* Waiting area of the receptionist: a carpet with four armchairs, it fades at the end */
function drawWaitingArea({ x, y }: Point, t: number) {
  const { seat } = skill('receptionist'),
    left = game.p.ability.left;
  g.globalAlpha = min(1, left * 2);
  dotE(x, y, seat + 26, (seat + 26) * 0.62, INK);
  dotE(x, y, seat + 22, (seat + 22) * 0.62, '#b5483f');
  dotE(x, y, seat + 12, (seat + 12) * 0.62, '#d9695c');
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const)
    put('armchair', 0, x + i * seat * 0.62, y + j * seat * 0.32 + 16, 0, -i * 0.8, 0.8);
  if (!calm && someEffects()) {
    g.strokeStyle = '#ffd94a';
    g.lineWidth = 3;
    const w = (t * 0.7) % 1;
    g.globalAlpha = (1 - w) * 0.5 * min(1, left * 2);
    g.beginPath();
    g.arc(x, y, seat + w * 180, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}
/* Wet floor of the cleaner, a warning sign stands in the middle */
function drawSlick({ x, y }: Point, t: number) {
  const r = skill('cleaner').reach,
    a = min(1, game.p.ability.left * 2);
  g.globalAlpha = a * 0.36;
  dotE(x, y, r, r, '#6fc4e8');
  g.globalAlpha = a * 0.7;
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.lineCap = 'round';
  const turn = calm ? 0 : t * 0.5;
  for (const [far, from] of [
    [0.94, 0],
    [0.62, 2],
    [0.34, 4],
  ] as const)
    for (const s of [0, PI]) {
      g.beginPath();
      g.arc(x, y, r * far, from + turn + s, from + turn + s + 0.9);
      g.stroke();
    }
  g.globalAlpha = a;
  put('wetsign', 0, x, y + 14);
  g.globalAlpha = 1;
}
/* Blank strip behind the eraser */
function drawEraser({ x, y, a }: Point & { a: number }) {
  const { wide } = skill('designer'),
    far = erased();
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha = 0.8;
  g.fillStyle = '#fffaf0';
  g.fillRect(0, -wide, far, wide * 2);
  g.strokeStyle = '#ff9dae';
  g.lineWidth = 3;
  g.strokeRect(0, -wide, far, wide * 2);
  g.restore();
  g.globalAlpha = 1;
  putMid('eraser', x + cos(a) * far, y + sin(a) * far, a + PI / 2, 2.4);
}
/* Within this circle the accountant gets twice the experience */
function drawAudit(t: number) {
  const { x, y } = game.p,
    { reach } = skill('accountant'),
    a = min(1, game.p.ability.left * 2);
  g.globalAlpha = a * 0.09;
  dotE(x, y, reach, reach, '#ffd94a');
  g.globalAlpha = a * 0.85;
  g.strokeStyle = '#ffd94a';
  g.lineWidth = 4;
  g.setLineDash([16, 10]);
  g.lineDashOffset = calm ? 0 : -t * 30;
  g.beginPath();
  g.arc(x, y, reach, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  g.lineDashOffset = 0;
  g.globalAlpha = 1;
}
/* What a special ability has just given the player floats next to them, above the crowd, and blinks
   before it is gone */
function drawCarried(k: string, t: number) {
  const { p } = game,
    { left } = p.ability,
    [width, height] = ART[k]!;
  g.globalAlpha = left < 1.5 && !calm && sin(left * 25) > 0.2 ? 0.35 : 1;
  putMid(k, p.x + 30, p.y + p.r - 58 + (calm ? 0 : sin(t * 5) * 3), 0.1, 32 / max(width, height));
  g.globalAlpha = 1;
}
/* Where the developer would get back to, as soon as the ability is ready */
function drawPast() {
  const [q] = game.past,
    { p } = game;
  if (!q || p.ability.wait > 0 || hypot(q.x - p.x, q.y - p.y) < 30) return;
  g.globalAlpha = 0.32;
  put(p.k, 0, q.x, q.y + p.r, 0, p.fx, 1, '', S.looks.outfit);
  g.globalAlpha = 1;
}
/* The copy the developer leaves behind, tinted like the light when jumping back */
function drawDecoy({ x, y }: Point) {
  const { p } = game;
  g.globalAlpha = 0.8 * min(1, p.ability.left * 2);
  dotE(x, y + p.r, 26, 11, '#7fd4ff');
  put(p.k, 0, x, y + p.r, 0, p.fx, 1, '', S.looks.outfit);
  g.globalAlpha = 1;
}
/* What is left of the eraser's path */
function drawErased({ x, y, a, t }: Point & { a: number; t: number }) {
  const { wide, way } = skill('designer');
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha = 0.35 * min(1, t);
  g.fillStyle = '#fffaf0';
  g.fillRect(0, -wide, way, wide * 2);
  g.restore();
  g.globalAlpha = 1;
}
/* Reserve of the company doctor, the thicker the more is left */
function drawReserve(p: Player, y: number) {
  const { left } = p.ability;
  g.globalAlpha = left < 1.5 && !calm && sin(left * 25) > 0.2 ? 0.35 : 0.85;
  g.strokeStyle = '#8fc7ea';
  g.lineWidth = 2 + min(5, (p.reserve / p.mh) * 14);
  g.beginPath();
  g.ellipse(p.x, y - 27, 30, 38, 0, 0, TAU);
  g.stroke();
  g.globalAlpha = 1;
}
/* Glow of the rulebook, while it lasts nothing hurts the office clerk */
function drawRules(p: Player, y: number) {
  const { left } = p.ability;
  g.globalAlpha = min(1, left * 2) * (left < 1 && !calm && sin(left * 30) > 0 ? 0.4 : 1);
  g.fillStyle = 'rgba(127,212,255,.25)';
  g.strokeStyle = '#7fd4ff';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(p.x, y - 27, 32, 40, 0, 0, TAU);
  g.fill();
  g.stroke();
  putMid('rulebook', p.x + 30, y - 58, 0.15, 0.5);
  g.globalAlpha = 1;
}
function drawBellArea(q: Bell, t: number) {
  const calm = !someEffects();
  if (q.fly <= 0 && q.left) {
    g.globalAlpha = 0.1;
    dotE(q.x, q.y, q.R, q.R, '#ffd94a');
    g.strokeStyle = '#ffd94a';
    g.lineWidth = 3;
    for (const i of calm ? [0] : [0, 0.5]) {
      const w = calm ? 0.45 : (t * 0.9 + i) % 1;
      g.globalAlpha = (1 - w) * 0.5;
      g.beginPath();
      g.arc(q.x, q.y, 14 + w * (q.R * BELL.lure - 14), 0, TAU);
      g.stroke();
    }
  }
  if (q.pop) {
    const w = 1 - q.pop / RING,
      r = q.R * (0.4 + 0.6 * w);
    g.globalAlpha = (1 - w) * 0.7;
    dotE(q.x, q.y, r, r, '#fff3b0');
    g.strokeStyle = shotColor('bell', '#ff8a3c');
    g.lineWidth = 5;
    g.beginPath();
    g.arc(q.x, q.y, r, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}
/* The bell flies in an arc and shakes while ringing. It is drawn above the enemies that crowd around it. */
function drawBell(q: Bell, t: number) {
  const landed = q.fly <= 0,
    way = landed ? 1 : 1 - q.fly / BELL.fly,
    x = q.from.x + (q.x - q.from.x) * way,
    y = q.from.y + (q.y - q.from.y) * way;
  shade(x, y + 12, 15);
  putMid(
    weaponDrawing('bell', q.evo),
    x,
    y - sin(way * PI) * 45,
    landed && someEffects() ? sin(t * 42) * 0.12 : 0,
    q.evo ? 0.95 : 0.8,
    weaponTint('bell', q.evo),
  );
  twinkle('bell', x, y - sin(way * PI) * 45, t);
}

/* Drops a little when it is put down, shakes with every letter */
function drawTypewriter(q: Typewriter, y: number, t: number) {
  const evo = armedLevel('typewriter') > 5,
    size = (evo ? 0.8 : 0.72) * (variantOf('typewriter').size || 1),
    shake = calm || q.cd <= 0.1 ? 0 : (q.n % 2 ? 1 : -1) * 0.04;
  shade(q.x, y, 21 * size);
  const top = y - 22 * size - (max(0, q.wait) / TYPE.set) * 26;
  putMid(weaponDrawing('typewriter', evo), q.x, top, shake, size, weaponTint('typewriter', evo));
  twinkle('typewriter', q.x, top, t);
}
/* Letters on their way. In the colour of the paper with an outline, so that they stand out on every floor. */
function drawLetters() {
  const letters = game.shots.filter((s) => s.k === 'letter');
  if (!letters.length) return;
  const text = [...texts.typed.toUpperCase().replace(/ /g, '')];
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.fillStyle = shotColor('typewriter', '#fff6dc');
  for (const s of letters) {
    g.font = `700 ${Math.round(27 * s.size)}px "Barlow Condensed",sans-serif`;
    const letter = text[s.n! % text.length]!;
    g.strokeText(letter, s.x, s.y + 9 * s.size);
    g.fillText(letter, s.x, s.y + 9 * s.size);
  }
}
/* Paper strip of the teleprinter on the floor and the shove of the carriages */
function drawPaper() {
  for (const o of game.paper) {
    g.save();
    g.globalAlpha = min(1, o.t * 2);
    g.translate(o.x, o.y);
    g.rotate(o.a);
    const long = TYPE.piece / 2 + 2;
    g.fillStyle = 'rgba(42,22,74,.55)';
    g.fillRect(-long, -TYPE.wide - 1.5, long * 2, TYPE.wide * 2 + 3);
    g.fillStyle = hasGoldenShots('typewriter') ? '#ffe9a0' : '#fbf6e9';
    g.fillRect(-long, -TYPE.wide, long * 2, TYPE.wide * 2);
    g.fillStyle = 'rgba(42,22,74,.45)';
    g.fillRect(-long + 4, -3, long * 2 - 10, 2);
    g.fillRect(-long + 4, 2, long * 2 - 15, 2);
    g.restore();
  }
  for (const q of game.plings) {
    const w = 1 - q.t / PLING,
      r = q.R * (0.35 + 0.65 * w);
    g.globalAlpha = (1 - w) * 0.35;
    dotE(q.x, q.y, r, r, '#fff6dc');
    g.globalAlpha = (1 - w) * 0.9;
    g.strokeStyle = shotColor('typewriter', '#fff6dc');
    g.lineWidth = 6;
    g.beginPath();
    g.arc(q.x, q.y, r, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/* Outline of a cone of the flashlight, added to the current path */
function sector(q: Beam) {
  const half = (q.width * PI) / 360;
  g.moveTo(game.p.x, game.p.y);
  g.arc(game.p.x, game.p.y, q.R, q.a - half, q.a + half);
  g.closePath();
}
const lit = (e: Foe) => game.beams.some((q) => inBeam(q, e.x, e.y));
/* Cone of the flashlight on the floor, brighter near the player. The high beam is white. */
function drawBeam(q: Beam) {
  const { x, y, highBeam } = game.p,
    c = g.createRadialGradient(x, y, 10, x, y, q.R),
    color = hasGoldenShots('flashlight') ? '255,190,40' : highBeam ? '255,255,255' : '255,236,140',
    strength = highBeam ? 0.75 : 0.5;
  c.addColorStop(0, `rgba(${color},${strength})`);
  c.addColorStop(0.7, `rgba(${color},${strength * 0.55})`);
  c.addColorStop(1, `rgba(${color},${strength * 0.2})`);
  g.fillStyle = c;
  g.beginPath();
  sector(q);
  g.fill();
  /* so that you can see on every floor how far it reaches */
  g.strokeStyle = `rgba(${color},.7)`;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(x, y, q.R - 1, q.a - (q.width * PI) / 360, q.a + (q.width * PI) / 360);
  g.stroke();
}
/* The flashlight in the hand, the floodlight above the head */
function drawTorch() {
  if (!game.beams.length) return;
  const { x, y } = game.p,
    [{ a, R }] = game.beams as [Beam],
    high = game.beams.length > 1,
    tint = weaponTint('flashlight', high);
  for (const q of game.beams)
    light(x + cos(q.a) * R * 0.45, y + sin(q.a) * R * 0.45, R * 0.6, '#ffe98a', 0.35);
  if (high) putMid('floodlight', x, y - 84, 0, 0.7, tint);
  /* on the forehead, in front of any hat */
  else if (variantId('flashlight') === 'headlamp') putMid('headlamp', x, y - 44, 0, 0.7, tint);
  else
    putMid(
      weaponDrawing('flashlight'),
      x + cos(a) * 26,
      y - 4 + sin(a) * 20,
      a + PI / 2,
      0.6,
      tint,
    );
}
/* Bright rays in front of the eyes of whoever is dazzled */
function drawDazzle(e: Foe, top: number) {
  g.globalAlpha = min(1, e.dazzled! * 4);
  g.lineCap = 'round';
  for (const s of [-1, 0, 1]) {
    const x = e.x + s * 9,
      ray: XY[] = [
        [x, top + 2 + abs(s) * 2],
        [x + s * 5, top - 6 + abs(s) * 3],
      ];
    line(g, ray, 5.5);
    line(g, ray, 2.6, '#ffe98a');
  }
  g.globalAlpha = 1;
}
/* Vaccine of the jet injector that hits the neighbours */
function drawSplash(q: Game['splashes'][number]) {
  const w = 1 - q.t / SPLASH,
    r = SYRINGE.splash * (0.45 + 0.55 * w);
  g.globalAlpha = (1 - w) * 0.45;
  dotE(q.x, q.y, r, r, shotColor('syringe', '#8ff0c8'));
  g.globalAlpha = 1 - w;
  g.strokeStyle = hasGoldenShots('syringe') ? '#c98210' : '#2fa37c';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(q.x, q.y, r, 0, TAU);
  g.stroke();
  g.globalAlpha = 1;
}

/* Confetti of the hole punch: the ticket punch cuts stars, the party popper scatters tumbling strips */
function drawConfetti({ x, y, size, c }: Shot, t: number) {
  const color = shotColor('punch', c!),
    sort = variantId('punch'),
    turn = calm ? 0.5 : t * 9 + size + (c === '#fff' ? 1 : c === '#ffd94a' ? 2 : 3);
  if (sort) {
    g.lineWidth = 3.6 * size;
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.fillStyle = color;
    if (sort === 'singlehole') starPath(g, x, y, 5.6 * size, turn * 0.5);
    else {
      const u = cos(turn) * 5.5 * size,
        v = sin(turn) * 5.5 * size;
      g.beginPath();
      g.moveTo(x + u - v * 0.45, y + v + u * 0.45);
      g.lineTo(x + u + v * 0.45, y + v - u * 0.45);
      g.lineTo(x - u + v * 0.45, y - v - u * 0.45);
      g.lineTo(x - u - v * 0.45, y - v + u * 0.45);
      g.closePath();
    }
    g.stroke();
    g.fill();
    return;
  }
  dotE(x, y, 5.5 * size, 5.5 * size, INK);
  dotE(x, y, 3.6 * size, 3.6 * size, color);
  dotE(x - size, y - 1.2 * size, 1.2 * size, 1.2 * size, 'rgba(255,255,255,.75)');
}

/* Sticky notes in flight and on enemies. Shortly before the burst they flutter. */
function drawNotes() {
  for (const q of game.notes) {
    if (q.pop) {
      const w = 1 - q.pop / POP;
      g.globalAlpha = (1 - w) * 0.7;
      g.strokeStyle = shotColor('sticky', '#ffd3ea');
      g.lineWidth = 5 * (1 - w) + 1;
      g.beginPath();
      g.arc(q.x, q.y, q.R * (0.4 + 0.6 * w), 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
      continue;
    }
    const hurry = q.e && q.t < 0.4 && !calm;
    putMid(
      q.k === 'pinknote' ? shotDrawing('sticky', q.k) : q.k,
      q.x,
      q.y,
      q.rot + (hurry ? sin(q.t * 45) * 0.22 : 0),
      hurry ? 1.25 - q.t * 0.6 : 1,
      shotTint('sticky'),
    );
  }
}

/* Ring under the player. While the dodge roll recharges, it fills up again and flashes briefly at the end. */
const FLASH = 0.25;
function drawRing(p: Player, y: number) {
  const left = p.rollWait,
    arc = (from: number, part: number, color: string, width: number) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.ellipse(p.x, y, 23, 10, 0, from, from + TAU * part);
      g.stroke();
    };
  if (left > FLASH) {
    arc(0, 1, 'rgba(20,14,28,.6)', 5);
    /* starts at the front, where the figure does not cover it */
    arc(TAU / 4, 1 - left / rollPause(), '#ffd94a', 3.5);
  } else arc(0, 1, left > 0 ? '#fff' : '#ffd94a', left > 0 ? 6 : 3.5);
}

/* Weapons that can be seen in the room anyway. Of the others there are only shots, so once golden the player holds them. */
const VISIBLE: WeaponId[] = [
  'mugs',
  'chair',
  'briefcase',
  'plant',
  'fan',
  'duck',
  'mop',
  'bell',
  'flashlight',
  'typewriter',
];
function drawHeld(p: Player, y: number) {
  const { w } = game.character;
  if (!p.w[w] || VISIBLE.includes(w) || !isGolden(w)) return;
  const k = weaponDrawing(w, p.w[w] > 5),
    [width, height] = ART[k]!;
  putMid(k, p.x + p.fx * 17, y - 17, p.fx * 0.15, 26 / max(width, height), GOLD.tint);
}
/* Star that flashes now and then on a golden weapon that is thrown or placed as a whole, when its shots are golden too */
function twinkle(weapon: WeaponId, x: number, y: number, t: number) {
  if (!hasGoldenShots(weapon)) return;
  light(x, y, 46, '#ffd94a', 0.4);
  const q = calm ? 0.5 : (t * 1.3) % 1;
  glint(g, x + 9, y - 11, 9 * sin(q * PI));
}

/* Player on the chair of the dodge roll, with speed lines behind */
function drawRoll(p: Player, y: number) {
  const { x: dx, y: dy, t } = p.roll!;
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.globalAlpha = 0.75 * min(1, (t / ROLL.last) * 1.5);
  for (const [side, from, to] of [
    [-20, 40, 78],
    [0, 46, 100],
    [20, 40, 78],
  ] as const) {
    const x = p.x - dy * side,
      z = y - 24 + dx * side;
    g.beginPath();
    g.moveTo(x - dx * from, z - dy * from);
    g.lineTo(x - dx * to, z - dy * to);
    g.stroke();
  }
  g.globalAlpha = 1;
  const lean = calm ? 0 : p.fx * 0.1;
  put(p.k, 0, p.x, y - 20, lean, p.fx, 1, '', S.looks.outfit);
  put(rollingChair(), 0, p.x, y, lean, p.fx);
}

/* Swapped controls: ring around the player. It fills up as a warning and then runs down. */
function swapSign(t: number) {
  const { warn, t: left } = game.swap!,
    on = warn <= 0,
    color = on ? '#ff9dae' : '#ffd94a',
    { x, y } = game.p,
    part = on ? left / SWAP.last : 1 - warn / SWAP.warn,
    blink = on || calm || sin(t * 18) > -0.3;
  for (const [w, c] of [
    [10, INK],
    [5, color],
  ] as const) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.beginPath();
    g.arc(x, y - 14, 52, -TAU / 4, -TAU / 4 + TAU * clamp(part, 0, 1));
    g.stroke();
  }
  /* two arrows pointing in opposite directions */
  pen(g);
  for (const s of blink ? [-1, 1] : [])
    poly(
      g,
      [
        [x + s * 84, y - 14],
        [x + s * 64, y - 28],
        [x + s * 64, y],
      ],
      color,
    );
  g.font = '700 24px "Barlow Condensed",sans-serif';
  g.lineWidth = 5;
  g.strokeStyle = INK;
  const text = on ? texts.swap.on : texts.swap.warn;
  g.strokeText(text, x, y - 80);
  g.fillStyle = color;
  g.fillText(text, x, y - 80);
}

function dotE(x: number, y: number, r: number, s: number, f: string) {
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(x, y, r, s, 0, 0, TAU);
  g.fill();
}

/* What the character is saying. Signs above their head that matter for the fight come first. */
function drawQuip() {
  if (!game.quip || game.quip.t < 0) return;
  if (game.swap || game.p.watched > 0 || game.noStopping || game.question) return;
  const { k, n, t } = game.quip,
    x = game.p.x,
    y = game.p.y - 62,
    z = 21;
  g.save();
  g.globalAlpha = 0.94 * clamp(min(t * 8, (QUIP.last - t) * 5), 0, 1);
  g.font = `700 ${z}px Kalam,cursive`;
  g.textAlign = 'center';
  const lines = wrapped(texts.quips[game.p.k][k][n]!, 210),
    w = max(...lines.map((s) => g.measureText(s).width)) + 28,
    h = lines.length * 25 + 14;
  pen(g);
  box(g, x - w / 2, y - h, w, h, 11, '#fff');
  poly(
    g,
    [
      [x - 9, y - 2],
      [x + 11, y - 2],
      [x + 1, y + 15],
    ],
    '#fff',
  );
  /* no line between the tip and the bubble */
  g.fillStyle = '#fff';
  g.fillRect(x - 7, y - 5, 16, 5);
  g.fillStyle = INK;
  lines.forEach((s, i) => g.fillText(s, x, y - h + 26 + i * 25));
  g.restore();
}

function bubble(x: number, y: number, s: string, z = 19) {
  g.font = '700 ' + z + 'px Kalam,cursive';
  g.textAlign = 'center';
  const w = g.measureText(s).width + 26;
  pen(g);
  poly(
    g,
    [
      [x - 8, y - 4],
      [x + 12, y - 4],
      [x + 2, y + 14],
    ],
    '#fff',
  );
  box(g, x - w / 2, y - 21 - z, w, z * 2, 10, '#fff');
  g.fillStyle = INK;
  g.fillText(s, x, y - 21 + z * 0.35);
}
