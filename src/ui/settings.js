/* Settings, reachable from the start screen and from the pause menu. */
import { $, clamp } from '../util.js';
import { texts } from '../i18n.js';
import { game } from '../state.js';
import { cv, resize, shaking } from '../canvas.js';
import { effectLevel } from '../graphics/level.js';
import { settings, changeSetting, VOLUME_STEP } from '../settings.js';
import { audio, sound, isMuted, applyVolume, sfx } from '../sound.js';
import { show } from './screens.js';

/* On the iPhone the browser cannot show a page in full screen */
$('fullscreen').hidden = !document.fullscreenEnabled;

const press = (id, value) => {
  for (const b of $(id).querySelectorAll('button'))
    b.setAttribute('aria-pressed', b.dataset.value === String(value));
};
/* On phones the pause menu has the switch too */
function refreshSound() {
  for (const id of ['soundSwitch', 'pauseSound']) press(id, isMuted() ? 'off' : 'on');
}
function refresh() {
  refreshSound();
  for (const k of ['music', 'sounds'])
    $(k).querySelector('output').textContent = texts.percent(settings[k]);
  press('fullscreen', document.fullscreenElement ? 'on' : 'off');
  press('resolution', settings.resolution);
  for (const b of $('resolution').querySelectorAll('button'))
    b.textContent = texts.percent(+b.dataset.value);
  $('resolutionHint').textContent = texts.settings.resolution(cv.width, cv.height);
  press('camera', settings.camera);
  press('effects', effectLevel());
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
      /* Escape then pauses as usual instead of leaving full screen. Not all browsers can do that. */
      await navigator.keyboard?.lock?.(['Escape']).catch(() => {});
    }
  } catch (e) {
    /* Browsers only allow full screen after a click, tap or key press, not after a button on the controller */
    $('settingsStatus').textContent = texts.settings.fullscreenFailed;
  }
}
document.addEventListener('fullscreenchange', () => {
  refresh();
  /* Where Escape leaves full screen, the key itself does not reach the game */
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
  camera: (value) => {
    changeSetting('camera', value);
    resize();
  },
  effects: (value) => changeSetting('effects', value),
  shake: (value) => changeSetting('shake', value === 'on'),
};
for (const k of ['music', 'sounds'])
  actions[k] = (value) => {
    changeSetting(k, clamp(settings[k] + value * VOLUME_STEP, 0, 100));
    applyVolume();
    /* turning it up and hearing nothing would be confusing */
    if (value > 0 && isMuted()) sound();
    if (k === 'sounds') sfx('get');
  };

$('settings').onclick = (e) => {
  const b = e.target.closest('button[data-value]');
  if (b) actions[b.closest('.setting').id](b.dataset.value);
  /* also after switching the language */
  refresh();
};
addEventListener('resize', refresh);
$('pauseSound').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) actions.soundSwitch(b.dataset.value);
  refreshSound();
};
refreshSound();

function open(from) {
  game.settingsFrom = from;
  /* before the first run the sound has not been started yet */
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
