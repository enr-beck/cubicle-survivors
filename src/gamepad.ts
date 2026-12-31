/* Controller: walking, all menus and pause. The browser does not report buttons as events,
   so the game loop polls it every frame. */
import { $, abs, hypot, max, min } from './util.ts';
import { game } from './state.ts';
import { pad } from './input.ts';
import { roll, rolledJustNow } from './game/roll.ts';
import { useAbility } from './game/ability.ts';
import { back, toggle } from './controls.ts';
import { skipCredits } from './ui/credits.ts';
import { toggleSound } from './ui/settings.ts';
import { openSheet } from './ui/team.ts';
import type { Screen } from './types.ts';

/* Buttons of the standard mapping, named as on Xbox: https://w3c.github.io/gamepad/#remapping */
const A = 0,
  B = 1,
  X = 2,
  LB = 4,
  RB = 5,
  BACK = 8,
  START = 9,
  UP = 12,
  DOWN = 13,
  LEFT = 14,
  RIGHT = 15;
/* Sticks at rest are rarely exactly at zero */
const DEAD = 0.2,
  /* The stick has to be pushed this far in a menu */
  TILT = 0.5,
  /* Repetition while a direction is held, in milliseconds */
  FIRST_REPEAT = 400,
  NEXT_REPEAT = 130,
  SCROLL_SPEED = 1100;

/* Where the controller starts if the screen itself does not select anything */
const FIRST: Partial<Record<Screen, string>> = {
  title: '#start',
  changelog: '#newsBack',
  controls: '#controlsBack',
  shop: '#tabs [aria-selected=true]',
  packing: '#packingList button:enabled',
  daily: '#dstart',
  marathon: '#mstart',
  week: '#wstart',
  evening: '#nextFloors button',
  call: '#accept',
  pause: '#resume',
  end: '#again',
  ranking: '#rankingBack',
  legal: '#legalBack',
  transfer: '#transferBack',
};

/* Was the controller used last? Then the selection has a clear outline and the mouse pointer is hidden. */
let active = false,
  held: boolean[] = [],
  screen = '',
  /* A picks nothing for this long if it was just used for the dodge roll */
  lockedUntil = 0,
  /* direction held in the menu and when it counts next */
  direction = '',
  repeatAt = 0,
  before = 0,
  /* button pressed last on the start screen, going back leads there */
  titleButton: HTMLElement | null = null;

function setActive(on: boolean) {
  if (active === on) return;
  active = on;
  document.documentElement.classList.toggle('controller', on);
}
for (const type of ['keydown', 'pointerdown', 'mousemove'] as const)
  addEventListener(type, (e) => {
    /* Chrome also reports a mouse movement if only the page under the pointer changes */
    if (type !== 'mousemove' || (e as MouseEvent).movementX || (e as MouseEvent).movementY)
      setActive(false);
  });

/* All connected controllers together. Mappings other than the usual one would have the buttons elsewhere. */
interface PadInput {
  x: number;
  y: number;
  scroll: number;
  pressed: boolean[];
}
function read(): PadInput | null {
  let pads: Gamepad[] = [];
  try {
    pads = [...(navigator.getGamepads?.() || [])].filter(
      (p): p is Gamepad => !!p?.connected && p.mapping === 'standard',
    );
  } catch (e) {}
  if (!pads.length) return null;
  const axis = (i: number) =>
      pads.map((p) => p.axes[i] || 0).reduce((a, b) => (abs(b) > abs(a) ? b : a), 0),
    stick = (i: number): [number, number] => {
      const x = axis(i),
        y = axis(i + 1),
        l = hypot(x, y),
        s = l > DEAD ? min(1, (l - DEAD) / (1 - DEAD)) / l : 0;
      return [x * s, y * s];
    },
    pressed = pads[0]!.buttons.map((_, i) => pads.some((p) => p.buttons[i]?.pressed));
  let [x, y] = stick(0);
  const dx = +!!pressed[RIGHT] - +!!pressed[LEFT],
    dy = +!!pressed[DOWN] - +!!pressed[UP];
  if (dx || dy) [x, y] = [dx, dy];
  return { x, y, scroll: stick(2)[1], pressed };
}

/* Buttons and collapsible headings */
const SELECTABLE = 'button:enabled, summary',
  /* Chrome also measures what is inside collapsed details, although nothing there can be selected */
  usable = (b: Element) =>
    b.matches(SELECTABLE) &&
    b.getClientRects().length > 0 &&
    !b.closest('details:not([open]) > :not(summary)'),
  /* What scrolls: the screen or the sheet that covers it */
  view = () => (game.state === 'shop' && openSheet()) || $(game.state),
  /* also the notice about a new version above the screen */
  buttons = () =>
    (view() === $(game.state) ? [view(), $('update')] : [view()])
      .flatMap((box) => [...box.querySelectorAll<HTMLElement>(SELECTABLE)])
      .filter(usable),
  center = (r: DOMRect): [number, number] => [r.left + r.width / 2, r.top + r.height / 2];

/* Notice about a new version and tabs of the HR office at the top, footer at the bottom, content in between */
const CONTENT = 1,
  zone = (b: Element) => (b.closest('.foot') ? 2 : b.closest('#tabs, #update') ? 0 : CONTENT);

function focus(b: HTMLElement) {
  b.focus({ preventScroll: true });
  if (zone(b) === CONTENT) b.scrollIntoView({ block: 'center' });
}

/* The next button in a direction. overlapping: bars lie on top of the content, only the centre counts there. */
function nearest(list: HTMLElement[], from: DOMRect, dx: number, dy: number, overlapping = false) {
  const [fx, fy] = center(from);
  let best: HTMLElement | null = null,
    least = Infinity;
  for (const b of list) {
    const r = b.getBoundingClientRect(),
      [x, y] = center(r),
      right = max(r.left - from.right, from.left - r.right),
      below = max(r.top - from.bottom, from.top - r.bottom),
      [along, across] = (dx ? [right, below] : [below, right]) as [number, number],
      ahead = (x - fx) * dx + (y - fy) * dy;
    /* Sticky notes are tilted, their edges may overlap a little */
    if (ahead <= 0 || (!overlapping && along < -10)) continue;
    const cost = max(0, along) + max(0, across) * 2 + hypot(x - fx, y - fy) / 100;
    if (cost < least) [best, least] = [b, cost];
  }
  return best;
}

const step = () => view().clientHeight * 0.6;

/* Scrolls on a bit. Returns true if there is more to come after that. */
function scroll(dy: number) {
  const box = view(),
    rest = dy > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop;
  box.scrollTop += dy * step();
  return rest > step();
}

function move(dx: number, dy: number) {
  const current = document.activeElement as HTMLElement,
    from = current.getBoundingClientRect(),
    others = buttons().filter((b) => b !== current),
    here = zone(current);
  if (dx) {
    /* only within the same row, except when switching between cards and sidebar */
    const sidebar = (b: Element) => !!b.closest('.equipment'),
      sameRow = (b: Element) => {
        const r = b.getBoundingClientRect();
        return r.top < from.bottom && r.bottom > from.top;
      };
    const target = nearest(
      others.filter((b) => zone(b) === here && (sameRow(b) || sidebar(b) !== sidebar(current))),
      from,
      dx,
      0,
    );
    if (target) focus(target);
    return;
  }
  const inZone = (test: (z: number) => boolean, overlapping?: boolean) =>
    nearest(
      others.filter((b) => test(zone(b))),
      from,
      0,
      dy,
      overlapping,
    );
  let target = inZone((z) => z === here);
  if (!target && here !== CONTENT) target = inZone((z) => z === CONTENT, true);
  if (target) {
    /* There are many locked things in between, for example characters with their tasks: scroll there first */
    const r = target.getBoundingClientRect(),
      hidden = dy > 0 ? r.top - view().clientHeight : -r.bottom;
    if (hidden > step() && scroll(dy)) return;
  } else {
    if (scroll(dy)) return;
    target = inZone((z) => z !== here, true);
  }
  if (target) focus(target);
}

/* After a switch or purchase, the selection is sometimes on nothing or on a disabled button */
function keepFocus(from?: DOMRect) {
  const box = $(game.state),
    list = buttons();
  if (list.includes(document.activeElement as HTMLElement)) return;
  let target: HTMLElement | null | undefined = null;
  if (from) {
    const distance = (b: Element) => {
      const [x, y] = center(b.getBoundingClientRect()),
        [fx, fy] = center(from);
      return hypot(x - fx, y - fy);
    };
    target = list.reduce<HTMLElement | null>(
      (a, b) => (a && distance(a) <= distance(b) ? a : b),
      null,
    );
  } else if (game.state === 'title') target = titleButton;
  target ||= box.querySelector<HTMLElement>(FIRST[game.state] || SELECTABLE) || list[0];
  if (target) focus(target);
}

function press() {
  const b = document.activeElement as HTMLElement,
    from = b.getBoundingClientRect(),
    { state } = game;
  if (state === 'title') titleButton = b;
  b.click();
  if (game.state === state) keepFocus(from);
}

/* LB and RB go through the tabs of the HR office */
function turnTab(by: number) {
  const tabs = [...$('tabs').children] as HTMLElement[],
    i = tabs.findIndex((b) => b.getAttribute('aria-selected') === 'true'),
    b = tabs[(i + by + tabs.length) % tabs.length]!;
  b.click();
  focus(b);
}

function menu(now: number, dt: number, input: PadInput, hit: boolean[]) {
  const { x, y } = input,
    tilted = max(abs(x), abs(y)) > TILT,
    wanted = !tilted ? '' : abs(x) > abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
  if (screen !== game.state) {
    /* If the selection opens while walking, it should not slip right away: let go first */
    if (screen === 'play' && rolledJustNow()) lockedUntil = now + 900;
    screen = game.state;
    direction = wanted;
    repeatAt = wanted ? Infinity : 0;
  }
  /* The first press after mouse or keyboard only shows what is selected */
  const waking = !active;
  if (waking && (tilted || input.scroll || hit.some(Boolean))) setActive(true);
  if (!active) return;
  keepFocus();
  /* After a change of screen, only a new direction starting from the centre counts */
  const blocked = wanted && repeatAt === Infinity;
  let moves = false;
  if (!blocked && wanted !== direction) {
    direction = wanted;
    repeatAt = now + FIRST_REPEAT;
    moves = true;
  } else if (now >= repeatAt) {
    repeatAt = now + NEXT_REPEAT;
    moves = true;
  }
  if (waking) return;
  if (moves && direction)
    move(
      ({ left: -1, right: 1 } as Record<string, number>)[direction] || 0,
      ({ up: -1, down: 1 } as Record<string, number>)[direction] || 0,
    );
  if (input.scroll) view().scrollTop += input.scroll * SCROLL_SPEED * dt;
  if (hit[A]) {
    if (now >= lockedUntil) press();
  } else if (hit[B]) back();
  else if (game.state === 'shop' && (hit[LB] || hit[RB])) turnTab(hit[RB] ? 1 : -1);
}

export function pollGamepad(now: number) {
  const dt = min(0.05, (now - before) / 1000);
  before = now;
  /* While another window is active, the controller should not trigger anything here */
  const input = document.hasFocus() ? read() : null;
  pad.x = input?.x || 0;
  pad.y = input?.y || 0;
  if (!input) {
    /* Connection lost or battery empty: do not keep walking defenceless */
    if (active && game.state === 'play') toggle();
    if (active) setActive(false);
    return;
  }
  const hit = input.pressed.map((on, i) => on && !held[i]);
  held = input.pressed;
  if (hit[BACK]) toggleSound();
  if (game.state === 'credits') {
    if (hit.some((on, i) => on && i !== BACK)) {
      setActive(true);
      skipCredits();
    }
  } else if (hit[START] && (game.state === 'play' || game.state === 'pause')) {
    setActive(true);
    toggle();
  } else if (game.state === 'play') {
    screen = 'play';
    if (pad.x || pad.y || hit[A] || hit[X]) setActive(true);
    if (hit[A]) roll();
    if (hit[X]) useAbility();
  } else menu(now, dt, input, hit);
}
