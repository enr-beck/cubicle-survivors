/* Einstellungen, vom Startbildschirm und aus der Pause erreichbar. */
import { $, clamp } from '../util.js';
import { texts } from '../i18n.js';
import { game } from '../state.js';
import { cv, resize, shaking } from '../canvas.js';
import { allEffects, effectLevel } from '../graphics/level.js';
import { canPost } from '../graphics/post.js';
import { settings, changeSetting, VOLUME_STEP } from '../settings.js';
import { audio, sound, isMuted, applyVolume, sfx } from '../sound.js';
import { show } from './screens.js';

/* Auf dem iPhone kann der Browser keine Seite im Vollbild zeigen */
$('fullscreen').hidden = !document.fullscreenEnabled;

const press = (id, value) => {
  for (const b of $(id).querySelectorAll('button'))
    b.setAttribute('aria-pressed', b.dataset.value === String(value));
};
function refresh() {
  press('soundSwitch', isMuted() ? 'off' : 'on');
  for (const k of ['music', 'sounds'])
    $(k).querySelector('output').textContent = texts.percent(settings[k]);
  press('fullscreen', document.fullscreenElement ? 'on' : 'off');
  press('resolution', settings.resolution);
  for (const b of $('resolution').querySelectorAll('button'))
    b.textContent = texts.percent(+b.dataset.value);
  $('resolutionHint').textContent = texts.settings.resolution(cv.width, cv.height);
  press('effects', effectLevel());
  press('webgl', settings.webgl ? 'on' : 'off');
  $('webgl').hidden = !canPost() || !allEffects();
  press('shake', shaking() ? 'on' : 'off');
}

export const toggleSound = () => {
  sound();
  refresh();
};

async function setFullscreen(on) {
  $('settingsStatus').textContent = '';
  try {
    if (!on) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      /* Escape macht dann Pause wie sonst auch, statt das Vollbild zu beenden. Das können nicht alle Browser. */
      await navigator.keyboard?.lock?.(['Escape']).catch(() => {});
    }
  } catch (e) {
    /* Browser erlauben Vollbild nur nach Klick, Tippen oder Taste, nicht nach einem Knopf am Controller */
    $('settingsStatus').textContent = texts.settings.fullscreenFailed;
  }
}
document.addEventListener('fullscreenchange', () => {
  refresh();
  /* Wo Escape das Vollbild beendet, kommt die Taste selbst nicht im Spiel an */
  if (!document.fullscreenElement && game.state === 'play') show('pause');
});

const actions = {
  soundSwitch: (value) => {
    if (isMuted() === (value === 'on')) sound();
  },
  fullscreen: (value) => {
    if (!!document.fullscreenElement !== (value === 'on')) setFullscreen(value === 'on');
  },
  resolution: (value) => {
    changeSetting('resolution', +value);
    resize();
  },
  effects: (value) => changeSetting('effects', value),
  webgl: (value) => changeSetting('webgl', value === 'on'),
  shake: (value) => changeSetting('shake', value === 'on'),
};
for (const k of ['music', 'sounds'])
  actions[k] = (value) => {
    changeSetting(k, clamp(settings[k] + value * VOLUME_STEP, 0, 100));
    applyVolume();
    /* lauter stellen und nichts hören wäre verwirrend */
    if (value > 0 && isMuted()) sound();
    if (k === 'sounds') sfx('get');
  };

$('settings').onclick = (e) => {
  const b = e.target.closest('button[data-value]');
  if (b) actions[b.closest('.setting').id](b.dataset.value);
  /* auch nach dem Wechsel der Sprache */
  refresh();
};
addEventListener('resize', refresh);

function open(from) {
  game.settingsFrom = from;
  /* vor der ersten Runde ist der Ton noch nicht gestartet */
  audio();
  $('settingsStatus').textContent = '';
  refresh();
  show('settings');
  $('settings').scrollTop = 0;
  $('soundSwitch').querySelector('button').focus({ preventScroll: true });
}
$('titleSettings').onclick = () => open('title');
$('pauseSettings').onclick = () => open('pause');
export const closeSettings = () => {
  show(game.settingsFrom);
  $(game.settingsFrom + 'Settings').focus({ preventScroll: true });
};
$('settingsBack').onclick = closeSettings;
