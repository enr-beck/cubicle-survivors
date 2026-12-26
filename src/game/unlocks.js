/* Unlocking characters through tasks with their starting weapon. */
import { texts } from '../i18n.js';
import { CHARACTERS } from '../data/career.js';
import { WEAP } from '../data/weapons.js';
import { S, isUnlocked, save } from '../save.js';
import { sfx } from '../sound.js';
import { game } from '../state.js';
import { say } from './messages.js';

/* The daily shift also offers locked weapons, their characters stay locked nevertheless. */
export function unlockCharacters(task) {
  for (const [k, o] of Object.entries(CHARACTERS)) {
    if (o.unlock !== task || S.owned.includes(k)) continue;
    if (!(game.p.w[o.w] > 5) || !isUnlocked(WEAP[o.w])) continue;
    S.owned.push(k);
    save();
    game.newCharacters.push(k);
    sfx('lvl');
    say(texts.messages.newCharacter(texts.characters[k].name));
  }
}
