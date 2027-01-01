/* Settings of the device. They are kept apart from the save, because volume and resolution
   fit the device and not the career. Sound on or off and the language have keys of their own. */
import { clamp } from './util.ts';
import type { Camera, EffectLevel, Settings } from './types.ts';

const KEY = 'cubicle-survivors-settings';
/* Share of the full resolution in percent */
export const RESOLUTIONS = [100, 75, 50];
/* How many effects are drawn, see src/graphics/level.ts */
export const EFFECT_LEVELS: EffectLevel[] = ['off', 'low', 'full'];
/* How close the camera is, see src/canvas.ts */
export const CAMERAS: Camera[] = ['far', 'medium', 'near'];
export const VOLUME_STEP = 10;

/* Invalid values are discarded. shake and effects stay null until someone chooses:
   until then it depends on whether the device asks for reduced motion. */
export function loadSettings(): Settings {
  const settings: Settings = {
    music: 100,
    sounds: 100,
    background: false,
    resolution: 100,
    camera: 'far',
    shake: null,
    effects: null,
    quips: true,
    dpad: false,
    /* newest version when "What's new?" was last open */
    seenVersion: '',
  };
  try {
    const o = (JSON.parse(localStorage.getItem(KEY)) || {}) as Partial<
      Record<keyof Settings, unknown>
    >;
    for (const k of ['music', 'sounds'] as const)
      if (Number.isFinite(o[k]))
        settings[k] = clamp(Math.round((o[k] as number) / VOLUME_STEP) * VOLUME_STEP, 0, 100);
    if (RESOLUTIONS.includes(o.resolution as number)) settings.resolution = o.resolution as number;
    if (CAMERAS.includes(o.camera as Camera)) settings.camera = o.camera as Camera;
    if (typeof o.background === 'boolean') settings.background = o.background;
    if (typeof o.shake === 'boolean') settings.shake = o.shake;
    if (typeof o.quips === 'boolean') settings.quips = o.quips;
    if (typeof o.dpad === 'boolean') settings.dpad = o.dpad;
    if (EFFECT_LEVELS.includes(o.effects as EffectLevel))
      settings.effects = o.effects as EffectLevel;
    if (/^\d+\.\d+\.\d+$/.test(o.seenVersion as string))
      settings.seenVersion = o.seenVersion as string;
  } catch (e) {}
  return settings;
}
export const settings = loadSettings();

export function changeSetting<K extends keyof Settings>(k: K, value: Settings[K]) {
  settings[k] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {}
}
/* The ear is more sensitive to differences in quiet sounds, hence squared */
export const volume = (k: 'music' | 'sounds') => (settings[k] / 100) ** 2;
