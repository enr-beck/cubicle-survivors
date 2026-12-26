/* Tastatur, Touch und Knöpfe. */
import { $, hypot } from './util.js';
import { cv } from './canvas.js';
import { audio } from './sound.js';
import { game, outsideRun } from './state.js';
import { reset } from './game/run.js';
import { show } from './ui/screens.js';
import { choose, cancelVeto } from './ui/offers.js';
import { finish } from './ui/result.js';
import { closeSettings, toggleSound } from './ui/settings.js';
import { keys } from './input.js';

export const toggle = () => {
  if (game.state === 'play') {
    show('pause');
    $('resume').focus({ preventScroll: true });
  } else if (game.state === 'pause') show('play');
};
/* Escape und B am Controller */
export const back = () => {
  if (game.state === 'level') cancelVeto();
  else if (game.state === 'settings') closeSettings();
  else if (outsideRun()) show('title');
  else toggle();
};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (/^Arrow|Space/.test(e.code) && game.state === 'play') e.preventDefault();
  if (e.repeat) {
    if (game.state === 'level') e.preventDefault();
    return;
  }
  if (e.code === 'Escape') back();
  if (e.code === 'KeyP') toggle();
  if (e.code === 'KeyM') toggleSound();
  if (game.state === 'level') {
    const n = +e.key;
    if (n > 0 && n < 4) choose(n - 1);
    const s = { ArrowLeft: -1, ArrowUp: -1, KeyA: -1, ArrowRight: 1, ArrowDown: 1, KeyD: 1 }[
      e.code
    ];
    if (s) {
      e.preventDefault();
      const b = [...$('cards').children].filter((o) => !o.disabled),
        i = b.indexOf(document.activeElement);
      b[(i + s + b.length) % b.length].focus();
    }
  }
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  game.stick = null;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'play' && !game.bot) toggle();
});
cv.addEventListener('pointerdown', (e) => {
  if (game.state !== 'play') return;
  game.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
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
for (const t of ['pointerup', 'pointercancel'])
  cv.addEventListener(t, (e) => {
    if (game.stick && e.pointerId === game.stick.id) game.stick = null;
  });
$('start').onclick = $('start2').onclick = () => {
  audio();
  reset();
};
$('again').onclick = () => {
  audio();
  reset(game.dailyRun);
};
$('resume').onclick = () => show('play');
$('quit').onclick = () => finish(false);
$('pau').onclick = toggle;
$('snd').onclick = (e) => {
  toggleSound();
  e.currentTarget.blur();
};
$('more').onclick = () => {
  game.newAchievements = [];
  game.p.hp = game.p.mh;
  game.p.inv = 2;
  show('play');
};
