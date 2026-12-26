/* Shared setup of the browser tests. */
import { test as base, expect } from '@playwright/test';
import { startServer } from './server.js';

export { expect };
export const test = base.extend({
  /* a server for each test, so that disconnecting the network does not disturb other tests */
  server: async ({}, use) => {
    const server = await startServer();
    await use(server);
    await server.stop();
  },
  /* Every test fails on errors in the console. Without a network, loading errors are normal. */
  page: async ({ page, server }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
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
