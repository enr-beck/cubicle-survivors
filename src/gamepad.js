/* Controller: Laufen, alle Menüs und Pause. Der Browser meldet Knöpfe nicht als Ereignis,
   deshalb fragt die Spielschleife ihn in jedem Bild ab. */
import { $, abs, hypot, max, min } from './util.js';
import { game } from './state.js';
import { pad } from './input.js';
import { roll, rolledJustNow } from './game/roll.js';
import { back, toggle } from './controls.js';
import { toggleSound } from './ui/settings.js';

/* Knöpfe der Standardbelegung, benannt wie bei Xbox: https://w3c.github.io/gamepad/#remapping */
const A = 0,
  B = 1,
  LB = 4,
  RB = 5,
  BACK = 8,
  START = 9,
  UP = 12,
  DOWN = 13,
  LEFT = 14,
  RIGHT = 15;
/* Ruhende Sticks stehen selten genau auf null */
const DEAD = 0.2,
  /* So weit muss der Stick im Menü ausschlagen */
  TILT = 0.5,
  /* Wiederholung bei gehaltener Richtung, in Millisekunden */
  FIRST_REPEAT = 400,
  NEXT_REPEAT = 130,
  SCROLL_SPEED = 1100;

/* Worauf der Controller zuerst steht, wenn der Bildschirm selbst nichts auswählt */
const FIRST = {
  title: '#start',
  changelog: '#newsBack',
  shop: '#tabs [aria-selected=true]',
  daily: '#dstart',
  pause: '#resume',
  end: '#again',
};

/* Wurde zuletzt der Controller benutzt? Dann ist die Auswahl deutlich umrandet und der Mauszeiger weg. */
let active = false,
  held = [],
  screen = '',
  /* So lange nimmt A nichts, wenn es gerade noch die Ausweichrolle war */
  lockedUntil = 0,
  /* gehaltene Richtung im Menü und wann sie das nächste Mal zählt */
  direction = '',
  repeatAt = 0,
  before = 0,
  /* zuletzt gedrückter Knopf auf dem Startbildschirm, dorthin geht es zurück */
  titleButton = null;

function setActive(on) {
  if (active === on) return;
  active = on;
  document.documentElement.classList.toggle('controller', on);
}
for (const type of ['keydown', 'pointerdown', 'mousemove'])
  addEventListener(type, (e) => {
    /* Chrome meldet auch dann eine Mausbewegung, wenn sich nur die Seite unter dem Zeiger ändert */
    if (type !== 'mousemove' || e.movementX || e.movementY) setActive(false);
  });

/* Alle angeschlossenen Controller zusammen. Andere Belegungen als die übliche hätten die Knöpfe woanders. */
function read() {
  let pads = [];
  try {
    pads = [...(navigator.getGamepads?.() || [])].filter(
      (p) => p?.connected && p.mapping === 'standard',
    );
  } catch (e) {}
  if (!pads.length) return null;
  const axis = (i) =>
      pads.map((p) => p.axes[i] || 0).reduce((a, b) => (abs(b) > abs(a) ? b : a), 0),
    stick = (i) => {
      const x = axis(i),
        y = axis(i + 1),
        l = hypot(x, y),
        s = l > DEAD ? min(1, (l - DEAD) / (1 - DEAD)) / l : 0;
      return [x * s, y * s];
    },
    pressed = pads[0].buttons.map((_, i) => pads.some((p) => p.buttons[i]?.pressed));
  let [x, y] = stick(0);
  const dx = !!pressed[RIGHT] - !!pressed[LEFT],
    dy = !!pressed[DOWN] - !!pressed[UP];
  if (dx || dy) [x, y] = [dx, dy];
  return { x, y, scroll: stick(2)[1], pressed };
}

/* Knöpfe und aufklappbare Überschriften */
const SELECTABLE = 'button:enabled, summary',
  usable = (b) => b.matches(SELECTABLE) && b.getClientRects().length > 0,
  /* auch der Hinweis auf eine neue Version über dem Bildschirm */
  buttons = () =>
    [$(game.state), $('update')]
      .flatMap((box) => [...box.querySelectorAll(SELECTABLE)])
      .filter(usable),
  center = (r) => [r.left + r.width / 2, r.top + r.height / 2];

/* Hinweis auf eine neue Version und Bereiche des Personalbüros oben, Fußzeile unten, dazwischen der Inhalt */
const CONTENT = 1,
  zone = (b) => (b.closest('.foot') ? 2 : b.closest('#tabs, #update') ? 0 : CONTENT);

function focus(b) {
  b.focus({ preventScroll: true });
  if (zone(b) === CONTENT) b.scrollIntoView({ block: 'center' });
}

/* Der nächste Knopf in einer Richtung. overlapping: Leisten liegen über dem Inhalt, dort zählt nur die Mitte. */
function nearest(list, from, dx, dy, overlapping = false) {
  const [fx, fy] = center(from);
  let best = null,
    least = Infinity;
  for (const b of list) {
    const r = b.getBoundingClientRect(),
      [x, y] = center(r),
      right = max(r.left - from.right, from.left - r.right),
      below = max(r.top - from.bottom, from.top - r.bottom),
      [along, across] = dx ? [right, below] : [below, right],
      ahead = (x - fx) * dx + (y - fy) * dy;
    /* Haftnotizen sind schräg, ihre Kanten dürfen sich etwas überschneiden */
    if (ahead <= 0 || (!overlapping && along < -10)) continue;
    const cost = max(0, along) + max(0, across) * 2 + hypot(x - fx, y - fy) / 100;
    if (cost < least) [best, least] = [b, cost];
  }
  return best;
}

const step = () => $(game.state).clientHeight * 0.6;

/* Rollt ein Stück weiter. Liefert true, wenn danach noch etwas kommt. */
function scroll(dy) {
  const box = $(game.state),
    rest = dy > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop;
  box.scrollTop += dy * step();
  return rest > step();
}

function move(dx, dy) {
  const current = document.activeElement,
    from = current.getBoundingClientRect(),
    others = buttons().filter((b) => b !== current),
    here = zone(current);
  if (dx) {
    /* nur in derselben Zeile, außer beim Wechsel zwischen Karten und Seitenleiste */
    const sidebar = (b) => !!b.closest('.equipment'),
      sameRow = (b) => {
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
  const inZone = (test, overlapping) =>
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
    /* Dazwischen liegt viel Gesperrtes, zum Beispiel Figuren mit ihren Aufgaben: erst dorthin rollen */
    const r = target.getBoundingClientRect(),
      hidden = dy > 0 ? r.top - $(game.state).clientHeight : -r.bottom;
    if (hidden > step() && scroll(dy)) return;
  } else {
    if (scroll(dy)) return;
    target = inZone((z) => z !== here, true);
  }
  if (target) focus(target);
}

/* Nach einem Wechsel oder Kauf steht die Auswahl manchmal auf nichts oder auf einem gesperrten Knopf */
function keepFocus(from) {
  const box = $(game.state),
    list = buttons();
  if (list.includes(document.activeElement)) return;
  let target = null;
  if (from) {
    const distance = (b) => {
      const [x, y] = center(b.getBoundingClientRect()),
        [fx, fy] = center(from);
      return hypot(x - fx, y - fy);
    };
    target = list.reduce((a, b) => (a && distance(a) <= distance(b) ? a : b), null);
  } else if (game.state === 'title') target = titleButton;
  target ||= box.querySelector(FIRST[game.state] || SELECTABLE) || list[0];
  if (target) focus(target);
}

function press() {
  const b = document.activeElement,
    from = b.getBoundingClientRect(),
    { state } = game;
  if (state === 'title') titleButton = b;
  b.click();
  if (game.state === state) keepFocus(from);
}

/* LB und RB blättern im Personalbüro durch die Bereiche */
function turnTab(by) {
  const tabs = [...$('tabs').children],
    i = tabs.findIndex((b) => b.getAttribute('aria-selected') === 'true'),
    b = tabs[(i + by + tabs.length) % tabs.length];
  b.click();
  focus(b);
}

function menu(now, dt, input, hit) {
  const { x, y } = input,
    tilted = max(abs(x), abs(y)) > TILT,
    wanted = !tilted ? '' : abs(x) > abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
  if (screen !== game.state) {
    /* Wer beim Laufen in die Auswahl gerät, soll nicht gleich verrutschen: erst loslassen */
    if (screen === 'play' && rolledJustNow()) lockedUntil = now + 900;
    screen = game.state;
    direction = wanted;
    repeatAt = wanted ? Infinity : 0;
  }
  /* Der erste Druck nach Maus oder Tastatur zeigt nur, was ausgewählt ist */
  const waking = !active;
  if (waking && (tilted || input.scroll || hit.some(Boolean))) setActive(true);
  if (!active) return;
  keepFocus();
  /* Nach einem Wechsel des Bildschirms zählt erst wieder eine neue Richtung aus der Mitte */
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
    move({ left: -1, right: 1 }[direction] || 0, { up: -1, down: 1 }[direction] || 0);
  if (input.scroll) $(game.state).scrollTop += input.scroll * SCROLL_SPEED * dt;
  if (hit[A]) {
    if (now >= lockedUntil) press();
  } else if (hit[B]) back();
  else if (game.state === 'shop' && (hit[LB] || hit[RB])) turnTab(hit[RB] ? 1 : -1);
}

export function pollGamepad(now) {
  const dt = min(0.05, (now - before) / 1000);
  before = now;
  /* In einem anderen Fenster soll der Controller hier nichts auslösen */
  const input = document.hasFocus() ? read() : null;
  pad.x = input?.x || 0;
  pad.y = input?.y || 0;
  if (!input) {
    /* Verbindung weg oder Akku leer: nicht schutzlos weiterlaufen */
    if (active && game.state === 'play') toggle();
    if (active) setActive(false);
    return;
  }
  const hit = input.pressed.map((on, i) => on && !held[i]);
  held = input.pressed;
  if (hit[BACK]) toggleSound();
  if (hit[START] && (game.state === 'play' || game.state === 'pause')) {
    setActive(true);
    toggle();
  } else if (game.state === 'play') {
    screen = 'play';
    if (pad.x || pad.y || hit[A]) setActive(true);
    if (hit[A]) roll();
  } else menu(now, dt, input, hit);
}
