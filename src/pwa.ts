/* Installable app: registers the service worker, looks for new versions and points them out. */
import { $ } from './util.ts';
import { game } from './state.ts';
import { showUpdate } from './ui/screens.ts';

/* How often an open game checks, in milliseconds */
const INTERVAL = 5 * 60 * 1000;

export function startServiceWorker() {
  const worker = navigator.serviceWorker;
  if (!worker) return;
  /* Browsers do not reliably look for a new offline copy by themselves */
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

  /* The service worker also changes on the first visit or if the page already came fresh from the network.
     The page is only outdated if the service worker has deleted the files of its own version. */
  const { content: version } = document.querySelector<HTMLMetaElement>('meta[name=version]')!;
  const compare = async () => {
    game.outdated = !(await caches.has('cubicle-survivors-files-' + version));
    showUpdate();
  };
  worker.addEventListener('controllerchange', () => {
    /* The browser reports the change before the old files are deleted */
    const controller = worker.controller!;
    if (controller.state === 'activated') compare();
    else
      controller.addEventListener('statechange', () => {
        if (controller.state === 'activated') compare();
      });
  });
  $('reload').onclick = () => location.reload();
}
