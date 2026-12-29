/* Unlocking characters through tasks with their starting weapon. */
import { texts } from '../i18n.ts';
import { CHARACTERS } from '../data/career.ts';
import { WEAP } from '../data/weapons.ts';
import { S, isUnlocked, save } from '../save.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { say } from './messages.ts';
import type { Character, CharacterId } from '../types.ts';

/* The daily shift also offers locked weapons, their characters stay locked nevertheless. */
export function unlockCharacters(task: NonNullable<Character['unlock']>) {
  for (const [id, o] of Object.entries(CHARACTERS)) {
    const k = id as CharacterId;
    if (o.unlock !== task || S.owned.includes(k)) continue;
    if (!((game.p.w[o.w] || 0) > 5) || !isUnlocked(WEAP[o.w])) continue;
    S.owned.push(k);
    save();
    game.newCharacters.push(k);
    sfx('lvl');
    say(texts.messages.newCharacter(texts.characters[k].name));
  }
}
