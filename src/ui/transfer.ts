/* Takes the save to another device as a code, reachable from the settings on the start screen. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { loadMember } from '../leaderboard.ts';
import { stored } from '../save.ts';
import { readCode, takeSave, writeCode } from '../transfer.ts';
import { show } from './screens.ts';

const code = () => $<HTMLTextAreaElement>('ownCode'),
  pasted = () => $<HTMLTextAreaElement>('pastedCode');
const say = (text: string) => {
  $('transferStatus').textContent = text;
};

async function open() {
  say('');
  pasted().value = '';
  code().value = '';
  $('copyCode').textContent = texts.transfer.copy;
  $('giveCode').hidden = true;
  show('transfer');
  $('transfer').scrollTop = 0;
  $('transferBack').focus({ preventScroll: true });
  try {
    /* Whoever has not played yet can only take a save over */
    if (stored('career') === null && !loadMember()) return;
    code().value = await writeCode();
    $('giveCode').hidden = false;
  } catch (e) {
    /* No storage, or a browser that cannot pack it */
  }
}
$('toTransfer').onclick = open;

export function closeTransfer() {
  show('settings');
  $('toTransfer').focus({ preventScroll: true });
}
$('transferBack').onclick = closeTransfer;

$('copyCode').onclick = async () => {
  code().select();
  try {
    await navigator.clipboard.writeText(code().value);
    $('copyCode').textContent = texts.transfer.copied;
  } catch (e) {
    /* The code stays selected, so it can be copied by hand */
  }
};

$('takeForm').onsubmit = async (e) => {
  e.preventDefault();
  say('');
  const packed = await readCode(pasted().value);
  let refused = false;
  try {
    const taken =
      packed !== null &&
      takeSave(packed, () => {
        refused = !confirm(texts.transfer.replace);
        return !refused;
      });
    /* Everything loads the save anew */
    if (taken) location.reload();
    else if (!refused) say(texts.transfer.wrong);
  } catch (e) {
    say(texts.transfer.wrong);
  }
};
