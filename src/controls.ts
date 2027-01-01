/* Keyboard, touch and buttons. */
import { $, hypot } from './util.ts';
import { cv } from './canvas.ts';
import { audio } from './sound.ts';
import { game, outsideRun } from './state.ts';
import { roll, rolledJustNow } from './game/roll.ts';
import { useAbility } from './game/ability.ts';
import { reset } from './game/run.ts';
import { show } from './ui/screens.ts';
import { choose, cancelVeto } from './ui/offers.ts';
import { finish } from './ui/result.ts';
import { reply } from './ui/call.ts';
import { skipCredits } from './ui/credits.ts';
import { closeRanking } from './ui/ranking.ts';
import { closeLegal } from './ui/legal.ts';
import { closePacking } from './ui/packing.ts';
import { closeSheet } from './ui/team.ts';
import { closeSettings, toggleSound } from './ui/settings.ts';
import { closeTransfer } from './ui/transfer.ts';
import { dpadDirection, keys } from './input.ts';
import type { Screen } from './types.ts';

export const toggle = () => {
  if (game.state === 'play') {
    show('pause');
    $('resume').focus({ preventScroll: true });
  } else if (game.state === 'pause') show('play');
};
/* Escape and B on the controller */
export const back = () => {
  if (game.state === 'level') cancelVeto();
  else if (game.state === 'settings') closeSettings();
  else if (game.state === 'transfer') closeTransfer();
  else if (game.state === 'ranking') closeRanking();
  else if (game.state === 'legal') closeLegal();
  else if (game.state === 'packing') closePacking();
  /* First only the details of a character on phones */
  else if (game.state === 'shop' && closeSheet()) return;
  else if (outsideRun()) show('title');
  else toggle();
};
/* Where the arrow keys go from one choice to the next */
const CHOICES: Partial<Record<Screen, string>> = {
  level: 'cards',
  call: 'answers',
  evening: 'nextFloors',
};
/* Space bar still held down from the dodge roll */
let rollKey = false;
addEventListener('keydown', (e) => {
  /* While typing a name or code, letters are only letters */
  if ((e.target as Partial<Element>).matches?.('input, textarea')) {
    if (e.code === 'Escape') back();
    return;
  }
  keys[e.code] = true;
  if (/^Arrow|Space/.test(e.code) && game.state === 'play') e.preventDefault();
  if (e.repeat) {
    if (['level', 'call', 'evening'].includes(game.state)) e.preventDefault();
    return;
  }
  if (game.state === 'credits') {
    if (e.code === 'KeyM') toggleSound();
    else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      /* Letting go must not press the button that is selected afterwards */
      if (e.code === 'Space') rollKey = true;
      skipCredits();
    }
    return;
  }
  if (e.code === 'Space' && game.state === 'play') {
    rollKey = true;
    roll();
  }
  if (e.code === 'KeyE') useAbility();
  /* Otherwise hasty pressing after a defeat would start the next day right away */
  if (e.code === 'Space' && game.state === 'end' && rolledJustNow()) e.preventDefault();
  if (e.code === 'Escape') back();
  if (e.code === 'KeyP') toggle();
  if (e.code === 'KeyM') toggleSound();
  const list = CHOICES[game.state];
  if (list) {
    const n = +e.key;
    if (game.state === 'call' && (n === 1 || n === 2)) reply(n === 1);
    else if (game.state === 'level' && n > 0 && n < 5) choose(n - 1);
    else if (game.state === 'evening' && n > 0) $(list).querySelectorAll('button')[n - 1]?.click();
    const s = { ArrowLeft: -1, ArrowUp: -1, KeyA: -1, ArrowRight: 1, ArrowDown: 1, KeyD: 1 }[
      e.code
    ];
    if (s) {
      e.preventDefault();
      const b = ([...$(list).children] as HTMLButtonElement[]).filter((o) => !o.disabled),
        i = b.indexOf(document.activeElement as HTMLButtonElement);
      b[(i + s + b.length) % b.length]!.focus();
    }
  }
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'Space' && rollKey) {
    /* If this opens the selection, letting go must not pick a card */
    e.preventDefault();
    rollKey = false;
  }
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  game.stick = null;
});
/* No browser menu on right click or long press, except where text is pasted or copied */
addEventListener('contextmenu', (e) => {
  if (!(e.target as Partial<Element>).closest?.('input, textarea, #imprint p')) e.preventDefault();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'play' && !game.bot) toggle();
});
cv.addEventListener('pointerdown', (e) => {
  /* a second finger next to the button for the dodge roll must not stop whoever walks with the D-pad */
  if (game.state !== 'play' || game.stick?.dpad) return;
  game.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, dpad: false };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointermove', (e) => {
  if (!game.stick || e.pointerId !== game.stick.id) return;
  let x = e.clientX - game.stick.x,
    y = e.clientY - game.stick.y;
  const l = hypot(x, y),
    R = 52;
  if (l > R) {
    game.stick.x += (x / l) * (l - R);
    game.stick.y += (y / l) * (l - R);
    x *= R / l;
    y *= R / l;
  }
  game.stick.dx = x / R;
  game.stick.dy = y / R;
});
/* On-screen D-pad. The finger may slide from one direction to the next and also leave it. */
const dpad = $('dpad');
const steer = (e: PointerEvent) => {
  const { left, top, width, height } = dpad.getBoundingClientRect(),
    x = left + width / 2,
    y = top + height / 2,
    [dx, dy] = dpadDirection(e.clientX - x, e.clientY - y);
  game.stick = { id: e.pointerId, x, y, dx, dy, dpad: true };
};
dpad.addEventListener('pointerdown', (e) => {
  if (game.state !== 'play') return;
  steer(e);
  try {
    dpad.setPointerCapture(e.pointerId);
  } catch (_) {}
});
dpad.addEventListener('pointermove', (e) => {
  if (game.stick?.dpad && e.pointerId === game.stick.id) steer(e);
});
for (const o of [cv, dpad])
  for (const t of ['pointerup', 'pointercancel'] as const)
    o.addEventListener(t, (e) => {
      if (game.stick && e.pointerId === game.stick.id) game.stick = null;
    });
$('start').onclick = $('start2').onclick = () => {
  audio();
  reset();
};
$('again').onclick = () => {
  audio();
  reset(game.dailyRun, game.marathon ? 'marathon' : game.week ? 'week' : undefined);
};
$('resume').onclick = () => show('play');
$('quit').onclick = () => finish(false);
$('pau').onclick = toggle;
/* Already on touch, a second finger does not trigger a click while walking */
$('roll').addEventListener('pointerdown', roll);
$('ability').addEventListener('pointerdown', useAbility);
$('snd').onclick = (e) => {
  toggleSound();
  (e.currentTarget as HTMLElement).blur();
};
$('more').onclick = () => {
  game.newAchievements = [];
  game.p.hp = game.p.mh;
  game.p.inv = 2;
  show('play');
};
