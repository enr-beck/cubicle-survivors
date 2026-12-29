/* Privacy notice and imprint. Name and address of the operator are not in the repository, the leaderboard service has them. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { game } from '../state.ts';
import { loadImprint } from '../leaderboard.ts';
import { show } from './screens.ts';
import type { Screen } from '../types.ts';

const element = (tag: string, text: string) =>
  Object.assign(document.createElement(tag), { textContent: text });

async function refreshImprint() {
  const box = $('imprint');
  box.replaceChildren(element('p', texts.ranking.loading));
  try {
    const { name, address, email } = await loadImprint();
    box.replaceChildren(...[name, ...address, email].map((line) => element('p', line)));
  } catch (e) {
    box.replaceChildren(element('p', texts.legal.missing));
  }
}

for (const b of document.querySelectorAll<HTMLElement>('.tolegal'))
  b.onclick = () => {
    game.legalFrom = b.closest('.over')!.id as Screen;
    $('privacy').replaceChildren(
      ...texts.legal.privacy.flatMap(({ title, text }) => [
        element('h3', title),
        element('p', text),
      ]),
    );
    refreshImprint();
    show('legal');
    $('legal').scrollTop = 0;
    $('legalBack').focus({ preventScroll: true });
  };
export function closeLegal() {
  show(game.legalFrom);
  $(game.legalFrom).querySelector<HTMLElement>('.tolegal')!.focus({ preventScroll: true });
}
$('legalBack').onclick = closeLegal;
