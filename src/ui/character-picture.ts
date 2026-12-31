/* Large portrait of a character: face, background and stamp show the highest stress level won with it.
   On the cards in the HR office and on the start screen. */
import { S, highestStress } from '../save.ts';
import { CHARACTERS } from '../data/career.ts';
import { STRESS, STRESSED } from '../data/days.ts';
import { portrait, stressScenes } from '../graphics/sprites.ts';
import { sceneStep } from '../graphics/stress-scene.ts';
import type { CharacterId } from '../types.ts';

/* The backgrounds are the same for everyone, so they are only drawn and stored once, when the first one is needed */
let scenesReady = false;
function prepareScenes() {
  if (scenesReady) return;
  scenesReady = true;
  stressScenes().forEach((url, i) =>
    document.documentElement.style.setProperty('--scene' + (i + 1), url),
  );
}

export function characterPicture(k: CharacterId) {
  const stress = highestStress(k),
    step = sceneStep(stress),
    metal = stress >= STRESS.length ? 'gold' : stress >= STRESSED ? 'silver' : 'bronze';
  if (step) prepareScenes();
  return `<div class="picture"><img class="scene" src="${portrait(k, S.looks.outfit, stress)}" alt="" style="--c:${CHARACTERS[k].c}${step ? `;background-image:var(--scene${step})` : ''}">${stress ? `<b class="stamp ${metal}" aria-hidden="true">${stress}</b>` : ''}</div>`;
}
