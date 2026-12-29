/* The page at the old address (GitHub Pages). It shows the way to the new one and takes the save along.
   Whoever has not played yet goes there right away. */
import { ADDRESS, addressWithSave, legalPage } from '../address.ts';
import { moodOf, paintPortrait } from '../graphics/portraits.ts';
import { language, texts } from '../i18n.ts';
import { loadMember } from '../leaderboard.ts';
import { S, highestStress } from '../save.ts';
import { $ } from '../util.ts';

const MOVED = 'cubicle-survivors-moved';

/* Replaces the offline copy of the game, which would otherwise still start without a network */
navigator.serviceWorker?.register('./service-worker.js', { updateViaCache: 'none' }).catch(() => {
  /* No network, or not allowed here */
});

const played = !!(S.money || S.rounds.length || S.achievements.length || loadMember());
/* The installed app belongs to the old address, so it always explains what to do */
if (played || matchMedia('(display-mode: standalone)').matches) show();
else location.replace(ADDRESS);

function show() {
  const t = texts.move,
    go = $<HTMLAnchorElement>('go'),
    again = $<HTMLAnchorElement>('again'),
    main = document.querySelector('main')!;
  /* The second time the career is already going on over there, so it only comes along on request */
  const moved = played && !!localStorage.getItem(MOVED),
    link = moved ? again : go;
  document.documentElement.lang = language;
  document.title = t.title;
  main.querySelector('h1')!.textContent = t.title;
  $('text').textContent = !played ? t.fresh : moved ? t.moved : t.text;
  go.textContent = t.plain;
  $('address').textContent = new URL(ADDRESS).host;
  $('app').textContent = t.app;
  if (played) {
    link.textContent = moved ? t.again : t.go;
    link.href = addressWithSave();
    link.hidden = false;
    link.onclick = () => localStorage.setItem(MOVED, '1');
  }
  for (const page of ['imprint', 'privacy'] as const) {
    $(page).textContent = t[page];
    $<HTMLAnchorElement>(page).href = legalPage(page);
  }
  const canvas = main.querySelector('canvas')!;
  paintPortrait(
    canvas.getContext('2d')!,
    S.character,
    S.looks.outfit,
    canvas.width,
    moodOf(highestStress(S.character)),
  );
  main.hidden = false;
}
