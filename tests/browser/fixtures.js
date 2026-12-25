/* Gemeinsame Vorbereitung der Browser-Tests. */
import { test as base, expect } from '@playwright/test';
import { startServer } from './server.js';

export { expect };
export const test = base.extend({
  /* eigener Server je Test, damit das Trennen des Netzes keine anderen Tests stört */
  server: async ({}, use) => {
    const server = await startServer();
    await use(server);
    await server.stop();
  },
  /* Jeder Test schlägt bei Fehlern in der Konsole fehl. Ohne Netz sind Ladefehler normal. */
  page: async ({ page, server }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && server.online) errors.push(`${m.text()} (${m.location().url})`);
    });
    await use(page);
    expect(errors, 'Fehler in der Konsole').toEqual([]);
  },
  /* Tippen auf dem Handy, Klicken am Desktop */
  press: async ({ hasTouch }, use) => {
    await use((locator) => (hasTouch ? locator.tap() : locator.click()));
  },
});
