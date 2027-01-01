/* Music and sound effects. */
import { random, $ } from './util.ts';
import { S, stored } from './save.ts';
import { game, outsideRun } from './state.ts';
import { CREDITS_TRACK } from './data/music.ts';
import { playlist, playNote } from './music.ts';
import { settings, volume } from './settings.ts';
import type { PlaceId, Player } from './types.ts';

let AC: AudioContext | null = null,
  out: GainNode | null = null,
  /* separate volume for music and sound effects */
  /* both exist as soon as AC does */
  musicOut: GainNode,
  soundsOut: GainNode,
  mute = false,
  music: ReturnType<typeof playlist> | null = null,
  player: Player | null = null,
  farewell = false,
  /* suspended, because the game is in the background */
  quiet = false,
  floor: PlaceId | '' = '',
  nextT = 0;
const lastS: Record<string, number> = {};
try {
  mute = stored('sound') === '0';
} catch (e) {}

/* In the background means: another tab, a minimised or inactive window, another app or a locked phone */
export const silenced = () => !settings.background && (document.hidden || !document.hasFocus());

export function audio() {
  try {
    if (!AC) {
      AC = new (self.AudioContext || self.webkitAudioContext!)();
      out = AC.createGain();
      out.gain.value = mute ? 0 : 0.5;
      out.connect(AC.destination);
      musicOut = AC.createGain();
      soundsOut = AC.createGain();
      applyVolume();
      musicOut.connect(out);
      soundsOut.connect(out);
    }
    if (AC.state !== 'running' && !silenced()) AC.resume().catch(() => {});
  } catch (e) {}
}

export function applyVolume() {
  if (!AC) return;
  musicOut.gain.value = volume('music');
  soundsOut.gain.value = volume('sounds');
}
export const isMuted = () => mute;

function tone(
  f: number,
  t: number,
  d: number,
  v: number,
  type: OscillatorType = 'triangle',
  to = f,
) {
  if (AC) playNote(AC, soundsOut, t, { f, to, v, d, type });
}

export function sfx(k: string) {
  if (!AC || mute || silenced()) return;
  const t = AC.currentTime;
  if (
    t - (lastS[k] || -9) <
    (({ hit: 0.06, get: 0.05, shot: 0.08, rattle: 0.32, type: 0.07 } as Record<string, number>)[
      k
    ] || 0.1)
  )
    return;
  lastS[k] = t;
  if (k === 'shot') tone(900, t, 0.05, 0.05, 'square', 300);
  if (k === 'hit') tone(220, t, 0.06, 0.06, 'square', 110);
  if (k === 'get') tone(1100 + random() * 250, t, 0.08, 0.08, 'sine', 1700);
  if (k === 'steal') tone(1300, t, 0.12, 0.09, 'sine', 500);
  if (k === 'copy') tone(260, t, 0.3, 0.05, 'triangle', 620);
  if (k === 'rattle')
    for (const i of [0, 1, 2]) tone(1500 + i * 260, t + i * 0.07, 0.05, 0.03, 'square');
  if (k === 'sneeze') {
    tone(700, t, 0.07, 0.07, 'square', 1100);
    tone(1000, t + 0.08, 0.2, 0.09, 'sawtooth', 160);
  }
  if (k === 'block') tone(420, t, 0.07, 0.06, 'square', 300);
  if (k === 'munch')
    for (const i of [0, 1]) tone(620 + i * 160, t + i * 0.08, 0.07, 0.07, 'triangle');
  if (k === 'tape') tone(500, t, 0.35, 0.05, 'sawtooth', 1500);
  if (k === 'fuse')
    for (const i of [0, 1, 2, 3]) tone(1250 + i * 90, t + i * 0.24, 0.08, 0.06, 'square');
  if (k === 'steam')
    for (let i = 0; i < 6; i++) tone(2600 - i * 330, t + i * 0.05, 0.16, 0.035, 'sawtooth', 900);
  if (k === 'jet') tone(1900, t, 3.4, 0.022, 'sawtooth', 2700);
  if (k === 'roll') {
    tone(240, t, 0.16, 0.12, 'triangle', 520);
    tone(520, t + 0.14, 0.2, 0.08, 'triangle', 300);
  }
  if (k === 'door')
    for (const i of [0, 1, 2]) tone(300 - i * 40, t + i * 0.16, 0.18, 0.07, 'sine', 200);
  if (k === 'gavel') for (const i of [0, 1]) tone(340, t + i * 0.15, 0.09, 0.16, 'triangle', 120);
  if (k === 'pen') tone(1700, t, 0.22, 0.07, 'sawtooth', 500);
  if (k === 'squeak')
    for (const i of [0, 1])
      tone(980 - i * 260, t + i * 0.06, 0.07, 0.035, 'triangle', 1500 - i * 700);
  if (k === 'gust') tone(520, t, 0.26, 0.025, 'triangle', 210);
  if (k === 'swish') tone(340, t, 0.16, 0.035, 'triangle', 760);
  if (k === 'ding') for (const f of [2093, 4186]) tone(f, t, 0.5, f > 3000 ? 0.012 : 0.05, 'sine');
  if (k === 'type') tone(1500 + random() * 500, t, 0.025, 0.035, 'square', 700);
  /* bell at the end of the line, then the carriage */
  if (k === 'pling') {
    tone(2637, t, 0.4, 0.045, 'sine');
    tone(420, t + 0.08, 0.16, 0.05, 'sawtooth', 900);
  }
  if (k === 'rewind')
    for (let i = 0; i < 7; i++) tone(500 + i * 170, t + i * 0.07, 0.09, 0.05, 'triangle', 300);
  if (k === 'gong') for (const f of [196, 294, 466]) tone(f, t, 0.9, 0.05, 'sine', f * 0.97);
  if (k === 'thud') tone(150, t, 0.16, 0.2, 'triangle', 55);
  if (k === 'belt') tone(95, t, 1.4, 0.07, 'sawtooth', 130);
  if (k === 'scan') tone(760, t, 2.2, 0.035, 'square', 900);
  if (k === 'lamp')
    for (const i of [0, 1]) tone(1900 + i * 500, t + i * 0.05, 0.03, 0.025, 'square');
  if (k === 'cards')
    for (let i = 0; i < 6; i++) tone(900 + i * 130, t + i * 0.035, 0.04, 0.05, 'triangle', 400);
  if (k === 'trundle') tone(70, t, 1.6, 0.09, 'sawtooth', 110);
  if (k === 'creak') tone(130, t, 1.1, 0.06, 'sawtooth', 75);
  if (k === 'honk') for (const f of [392, 494]) tone(f, t, 0.28, 0.06, 'square');
  if (k === 'coin')
    for (const i of [0, 1]) tone(1320 + i * 440, t + i * 0.06, 0.16, 0.05, 'triangle');
  if (k === 'clamp') for (const i of [0, 1]) tone(520, t + i * 0.09, 0.07, 0.1, 'square', 260);
  if (k === 'whip') {
    tone(700, t, 0.12, 0.06, 'triangle', 2400);
    tone(1500, t + 0.08, 0.07, 0.09, 'square', 200);
  }
  if (k === 'chart') tone(330, t, 0.13, 0.09, 'triangle', 780);
  if (k === 'can') tone(980, t, 0.07, 0.04, 'triangle', 640);
  if (k === 'whistle')
    for (let i = 0; i < 5; i++) tone(2300 + (i % 2) * 180, t + i * 0.05, 0.06, 0.05, 'square');
  if (k === 'engine') tone(60, t, 0.8, 0.12, 'sawtooth', 150);
  if (k === 'tyres') tone(1300, t, 0.5, 0.05, 'sawtooth', 820);
  if (k === 'flash') for (const i of [0, 1]) tone(1700, t + i * 0.08, 0.05, 0.08, 'square');
  if (k === 'whoosh') tone(300, t, 0.9, 0.08, 'sawtooth', 1500);
  if (k === 'growl') tone(85, t, 0.45, 0.13, 'sawtooth', 70);
  if (k === 'leap') tone(300, t, 0.2, 0.09, 'triangle', 620);
  if (k === 'bark') for (const i of [0, 1]) tone(420, t + i * 0.2, 0.12, 0.2, 'sawtooth', 170);
  if (k === 'suck') {
    tone(90, t, 2.5, 0.1, 'sawtooth', 210);
    tone(1500, t, 2.4, 0.02, 'sawtooth', 2300);
  }
  if (k === 'tee') {
    tone(1900, t, 0.05, 0.12, 'square', 700);
    tone(900, t + 0.04, 0.3, 0.05, 'sine', 1700);
  }
  if (k === 'splash') tone(420, t, 0.28, 0.16, 'sine', 90);
  if (k === 'hurt') tone(180, t, 0.22, 0.28, 'sawtooth', 60);
  if (k === 'boom') tone(130, t, 0.35, 0.3, 'sawtooth', 35);
  if (k === 'lvl') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.25, 0.18));
  if (k === 'promotion') {
    [392, 523, 659].forEach((f, i) => tone(f, t + i * 0.1, 0.16, 0.16));
    for (const f of [523, 659, 784, 1047]) tone(f, t + 0.32, 0.7, 0.1);
  }
  if (k === 'stamp') {
    tone(170, t, 0.14, 0.3, 'triangle', 60);
    tone(900, t, 0.04, 0.06, 'square', 300);
  }
  if (k === 'boss')
    [196, 185, 175, 165].forEach((f, i) => tone(f, t + i * 0.2, 0.35, 0.25, 'sawtooth'));
  if (k === 'siren') {
    tone(620, t, 0.45, 0.1, 'triangle', 880);
    tone(880, t + 0.5, 0.45, 0.1, 'triangle', 620);
  }
  if (k === 'power') tone(400, t, 0.9, 0.22, 'sawtooth', 30);
  /* the phone in the office, from up close and from the car */
  if (k === 'ring' || k === 'ringfar')
    for (const i of [0, 1])
      for (let j = 0; j < 8; j++)
        tone(
          j % 2 ? 1180 : 940,
          t + i * 0.62 + j * 0.055,
          0.06,
          k === 'ring' ? 0.05 : 0.02,
          'square',
        );
  if (k === 'clunk') {
    tone(190, t, 0.12, 0.2, 'triangle', 60);
    tone(420, t, 0.04, 0.06, 'square', 200);
  }
  if (k === 'party')
    [392, 392, 440, 392, 523, 494].forEach((f, i) =>
      tone(f, t + [0, 0.15, 0.3, 0.6, 0.9, 1.2][i]!, 0.3, 0.16),
    );
  if (k === 'win')
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.13, 0.4, 0.2));
}
/* On the start screen, in the menus behind it and in the settings. A pause of the run stays silent, and so do power cuts.
   The credits need the picture for their timing, which stands still while the page is hidden. */
export const musicPlays = () =>
  (outsideRun() && !window.softCapSplash?.active) ||
  game.state === 'settings' ||
  (game.state === 'credits' && !document.hidden) ||
  (game.state === 'play' && game.ev?.k !== 'dark');

/* How far ahead notes are scheduled, in seconds. Browsers run timers of hidden pages only once per second. */
const AHEAD = 0.25,
  AHEAD_HIDDEN = 2.5;

function keepPlaying() {
  if (!AC) return;
  /* Suspending stops everything in the middle of the note and goes on from there later */
  if (silenced() !== quiet) {
    quiet = !quiet;
    if (quiet) AC.suspend().catch(() => {});
    else audio();
  }
  if (quiet) return;
  if (mute || !musicPlays()) {
    nextT = 0;
    return;
  }
  /* Every run has a new player and starts with a new track, and so does every other floor, whether chosen in the
     HR office or reached in the marathon and the work week. The credits have a track of their own. */
  const credits = game.state === 'credits',
    outside = outsideRun(),
    place = outside ? S.place : game.place;
  if (!music || game.p !== player || credits !== farewell || place !== floor) {
    player = game.p;
    floor = place;
    farewell = credits;
    music = playlist(place, credits && CREDITS_TRACK);
  }
  if (!nextT) nextT = AC.currentTime + 0.05;
  while (nextT < AC.currentTime + (document.hidden ? AHEAD_HIDDEN : AHEAD)) {
    /* After a defeat the boss is still there, but the start screen has nothing to hurry about */
    const { notes, late, wait } = music.next(outside ? null : game.boss);
    for (const note of notes) playNote(AC, musicOut, nextT + late, note);
    nextT += wait;
  }
}
setInterval(keepPlaying, 80);
document.addEventListener('visibilitychange', keepPlaying);
addEventListener('blur', keepPlaying);
addEventListener('focus', keepPlaying);

/* Most browsers allow sound only after the first click, tap or key press, no matter where. After that it is also
   needed when the phone has taken the sound away, for example for a call. */
const unlock = () => {
  if (!mute && AC?.state !== 'running') audio();
};
for (const type of ['click', 'touchend', 'keydown', 'keyup']) addEventListener(type, unlock, true);
/* Some allow it right away, for example for the installed app. The logo keeps key presses to itself. */
if (window.softCapSplash) window.softCapSplash.done.then(unlock);
else unlock();

export const sound = () => {
  mute = !mute;
  audio();
  if (out) out.gain.value = mute ? 0 : 0.5;
  $('waves').style.opacity = mute ? '0' : '1';
  try {
    localStorage.setItem('cubicle-survivors-sound', mute ? '0' : '1');
  } catch (e) {}
};
$('waves').style.opacity = mute ? '0' : '1';
