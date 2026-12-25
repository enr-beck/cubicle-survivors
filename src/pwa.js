/* Installierbare App: meldet den Service Worker an und lädt neue Versionen nach. */
import { game } from './state.js';

export function startServiceWorker() {
  const worker = navigator.serviceWorker;
  if (!worker) return;
  /* Browser suchen beim Öffnen nicht zuverlässig selbst nach einer neuen Offline-Kopie */
  const update = async () => {
    try {
      await (await worker.register('./service-worker.js', { updateViaCache: 'none' })).update();
    } catch (e) {}
  };
  update();

  /* Beim Öffnen kommt die neueste Version ohnehin aus dem Netz. Eine installierte App bleibt aber oft
     tagelang im Hintergrund offen, deshalb bei der Rückkehr nachsehen und auf dem Startbildschirm neu laden. */
  let returned = false,
    outdated = false;
  const refresh = () => {
    if (outdated && game.state === 'title') location.reload();
  };
  worker.addEventListener('controllerchange', () => {
    outdated = returned;
    refresh();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    returned = true;
    refresh();
    update();
  });
}
