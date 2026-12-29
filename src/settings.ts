/* Settings of the device. They are kept apart from the save, because volume and resolution
   fit the device and not the career. Sound on or off and the language have keys of their own. */
import { clamp } from './util.js';

const KEY = 'cubicle-survivors-settings';
/* Share of the full resolution in percent */
export const RESOLUTIONS = [100, 75, 50];
/* How many effects are drawn, see src/graphics/level.js */
export const EFFECT_LEVELS = ['off', 'low', 'full'];
/* How close the camera is, see src/canvas.js */
export const CAMERAS = ['far', 'medium', 'near'];
export const VOLUME_STEP = 10;

/* Invalid values are discarded. shake and effects stay null until someone chooses:
   until then it depends on whether the device asks for reduced motion. */
export function loadSettings() {
  const settings = {
    music: 100,
    sounds: 100,
    resolution: 100,
    camera: 'far',
    shake: null,
    effects: null,
    /* newest version when "What's new?" was last open */
    seenVersion: '',
  };
  try {
    const o = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const k of ['music', 'sounds'])
      if (Number.isFinite(o[k]))
        settings[k] = clamp(Math.round(o[k] / VOLUME_STEP) * VOLUME_STEP, 0, 100);
    if (RESOLUTIONS.includes(o.resolution)) settings.resolution = o.resolution;
    if (CAMERAS.includes(o.camera)) settings.camera = o.camera;
    if (typeof o.shake === 'boolean') settings.shake = o.shake;
    if (EFFECT_LEVELS.includes(o.effects)) settings.effects = o.effects;
    if (/^\d+\.\d+\.\d+$/.test(o.seenVersion)) settings.seenVersion = o.seenVersion;
  } catch (e) {}
  return settings;
}
export const settings = loadSettings();

export function changeSetting(k, value) {
  settings[k] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {}
}
/* The ear is more sensitive to differences in quiet sounds, hence squared */
export const volume = (k) => (settings[k] / 100) ** 2;
