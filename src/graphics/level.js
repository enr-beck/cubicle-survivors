/* How many effects are drawn: 'off', 'low' or 'full'. 'low' leaves out everything that needs light, slow motion
   or large areas. Without an explicit choice, it depends on whether the device asks for reduced motion. */
import { calm } from '../canvas.js';
import { settings } from '../settings.js';

export const effectLevel = () => settings.effects ?? (calm ? 'low' : 'full');
export const someEffects = () => effectLevel() !== 'off';
export const allEffects = () => effectLevel() === 'full';
