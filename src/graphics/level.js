/* Wie viele Effekte gezeichnet werden: 'off', 'low' oder 'full'. „low“ lässt alles weg, was Licht, Zeitlupe
   oder große Flächen braucht. Ohne eigene Wahl entscheidet, ob das Gerät weniger Bewegung wünscht. */
import { calm } from '../canvas.js';
import { settings } from '../settings.js';

export const effectLevel = () => settings.effects ?? (calm ? 'low' : 'full');
export const someEffects = () => effectLevel() !== 'off';
export const allEffects = () => effectLevel() === 'full';
