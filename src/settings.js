/* Einstellungen des Geräts. Sie liegen getrennt vom Spielstand, denn Lautstärke und Auflösung
   passen zum Gerät und nicht zur Karriere. Der Ton an sich und die Sprache haben eigene Schlüssel. */
import { clamp } from './util.js';

const KEY = 'cubicle-survivors-settings';
/* Anteil der vollen Auflösung in Prozent */
export const RESOLUTIONS = [100, 75, 50];
/* Wie viele Effekte gezeichnet werden, siehe src/graphics/level.js */
export const EFFECT_LEVELS = ['off', 'low', 'full'];
/* How close the camera is, see src/canvas.js */
export const CAMERAS = ['far', 'near'];
export const VOLUME_STEP = 10;

/* Ungültige Werte werden verworfen. shake und effects bleiben null, bis jemand selbst wählt:
   Dann entscheidet, ob das Gerät weniger Bewegung wünscht. */
export function loadSettings() {
  const settings = {
    music: 100,
    sounds: 100,
    resolution: 100,
    camera: 'far',
    shake: null,
    effects: null,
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
/* Das Ohr hört Unterschiede bei leisen Tönen stärker, deshalb quadratisch */
export const volume = (k) => (settings[k] / 100) ** 2;
