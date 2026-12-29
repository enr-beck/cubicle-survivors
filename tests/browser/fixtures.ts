/* Shared setup of the browser tests. */
import { test as base, expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import type { Language } from '../../src/i18n.ts';
import { startServer } from './server.ts';

/* What the tests put into the page themselves */
declare global {
  var graphicsCard: (() => void) | undefined;
  /* stand-in for a controller */
  var pad: {
    connected: boolean;
    mapping: string;
    axes: number[];
    buttons: { pressed: boolean }[];
  };
}

export interface Fixtures {
  server: Awaited<ReturnType<typeof startServer>>;
  press(locator: Locator): Promise<void>;
  chooseLanguage(k: Language): Promise<void>;
}

export { expect };
export const test = base.extend<Fixtures>({
  /* a server for each test, so that disconnecting the network does not disturb other tests */
  server: async ({}, use) => {
    const server = await startServer();
    await use(server);
    await server.stop();
  },
  /* Every test fails on errors in the console. Without a network, loading errors are normal. */
  page: async ({ page, server, browserName }, use) => {
    /* The game leaves out the post-processing if the processor has to imitate the graphics card. WebKit does not tell,
       and there it would leave two pictures per second. The test for it puts graphicsCard back. */
    if (browserName === 'webkit')
      await page.addInitScript(() => {
        const { getContext } = HTMLCanvasElement.prototype;
        window.graphicsCard = () => (HTMLCanvasElement.prototype.getContext = getContext);
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          type: string,
          ...rest: unknown[]
        ) {
          return type.startsWith('webgl') ? null : getContext.call(this, type as '2d', ...rest);
        } as typeof getContext;
      });
    const errors: string[] = [];
    page.on('pageerror', (e) => {
      /* WebKit reports it here when it looks for a new version without a network, although the game catches that */
      if (!server.online && /service-worker\.js due to access control/.test(e.message)) return;
      errors.push(e.message);
    });
    page.on('console', (m) => {
      /* this is what WebKit calls a cut connection, and it can say so when the network is already back */
      if (/WebKit encountered an internal error/.test(m.text())) return;
      if (m.type() === 'error' && server.online) errors.push(`${m.text()} (${m.location().url})`);
    });
    await use(page);
    expect(errors, 'Errors in the console').toEqual([]);
  },
  /* Tap on the phone, click on the desktop */
  press: async ({ hasTouch }, use) => {
    await use((locator) => (hasTouch ? locator.tap() : locator.click()));
  },
  /* on the title */
  chooseLanguage: async ({ page, press }, use) => {
    await use(async (k) => {
      await press(page.locator('#language summary'));
      await press(page.locator(`#language [data-language=${k}]`));
    });
  },
});
