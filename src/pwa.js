/* Installierbare App: meldet den Service Worker an, sucht neue Versionen und weist auf sie hin. */
import { $ } from './util.js';
import { game } from './state.js';
import { showUpdate } from './ui/screens.js';

/* So oft sieht ein offenes Spiel nach, in Millisekunden */
const INTERVAL = 5 * 60 * 1000;

export function startServiceWorker() {
  const worker = navigator.serviceWorker;
  if (!worker) return;
  /* Browser suchen nicht zuverlässig selbst nach einer neuen Offline-Kopie */
  const update = async () => {
    try {
      await (await worker.register('./service-worker.js', { updateViaCache: 'none' })).update();
    } catch (e) {}
  };
  update();
  const updateIfVisible = () => {
    if (!document.hidden) update();
  };
  setInterval(updateIfVisible, INTERVAL);
  document.addEventListener('visibilitychange', updateIfVisible);

  /* Der Service Worker wechselt auch beim ersten Besuch oder wenn die Seite schon neu aus dem Netz kam.
     Veraltet ist sie nur, wenn er die Dateien ihrer eigenen Version gelöscht hat. */
  const { content: version } = document.querySelector('meta[name=version]');
  const compare = async () => {
    game.outdated = !(await caches.has('cubicle-survivors-files-' + version));
    showUpdate();
  };
  worker.addEventListener('controllerchange', () => {
    /* Der Browser meldet den Wechsel schon, bevor die alten Dateien gelöscht sind */
    const { controller } = worker;
    if (controller.state === 'activated') compare();
    else
      controller.addEventListener('statechange', () => {
        if (controller.state === 'activated') compare();
      });
  });
  $('reload').onclick = () => location.reload();
}
