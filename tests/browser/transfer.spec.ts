/* Taking the save to another device with a code. */
import type { Page } from '@playwright/test';
import { LANGUAGES } from '../../src/i18n.ts';
import { expect, test } from './fixtures.ts';

const t = LANGUAGES.de.transfer;
const member = { key: 'k'.repeat(32), name: 'Müller 7' };
const put = (page: Page, saved: Record<string, unknown>) =>
  page.evaluate((entries) => {
    for (const [k, value] of Object.entries(entries))
      localStorage.setItem('cubicle-survivors-' + k, JSON.stringify(value));
  }, saved);
/* After loading anew, the page is there before the game */
const money = async (page: Page) => {
  await page.waitForFunction(() => window.test);
  return page.evaluate(() => window.test.S.money);
};

test('A code brings the save to another device', async ({ page, server, press, browser }) => {
  const open = async (p: Page) => {
    await p.locator('#titleSettings').click();
    await p.locator('#toTransfer').click();
    await expect(p.locator('#transfer')).toBeVisible();
  };
  await page.goto(server.url + '#test');
  await put(page, { career: { money: 1234 }, leaderboard: member });
  await page.reload();
  await open(page);
  await expect(page.locator('#ownCode')).toHaveValue(/^CUBICLE1-/);
  const code = await page.locator('#ownCode').inputValue();
  await press(page.locator('#copyCode'));

  /* The other device has never been played on, so it has nothing to give */
  const context = await browser.newContext({ locale: 'de-DE' });
  const other = await context.newPage();
  await other.goto(server.url + '#test');
  await open(other);
  await expect(other.locator('#giveCode')).toBeHidden();
  const status = other.locator('#transferStatus');
  const take = async (text: string) => {
    await other.locator('#pastedCode').fill(text);
    await other.locator('#takeCode').click();
  };
  for (const wrong of ['', 'abc', code.slice(0, -9), 'CUBICLE1-abc']) {
    await take(wrong);
    await expect(status).toHaveText(t.wrong);
  }
  /* A mail may break the line */
  await take(` ${code.slice(0, 20)}\n${code.slice(20)} `);
  await expect(other.locator('#start')).toBeVisible();
  expect(await money(other)).toBe(1234);
  expect(
    await other.evaluate(() => JSON.parse(localStorage.getItem('cubicle-survivors-leaderboard'))),
  ).toEqual(member);

  /* Another career is only replaced on request */
  await put(other, { career: { money: 5 } });
  await other.reload();
  for (const accept of [false, true]) {
    other.once('dialog', (dialog) => {
      expect(dialog.message()).toBe(t.replace);
      return accept ? dialog.accept() : dialog.dismiss();
    });
    await open(other);
    await take(code);
    if (accept) await expect(other.locator('#start')).toBeVisible();
    else {
      await expect(other.locator('#transfer')).toBeVisible();
      await other.keyboard.press('Escape');
      await expect(other.locator('#settings')).toBeVisible();
      await other.keyboard.press('Escape');
    }
    expect(await money(other)).toBe(accept ? 1234 : 5);
  }
  await context.close();
});

test('During a run, the settings do not offer to take over a save', async ({ page, server }) => {
  await page.goto(server.url + '#test');
  await page.locator('#start').click();
  await page.keyboard.press('Escape');
  await page.locator('#pauseSettings').click();
  await expect(page.locator('#settings')).toBeVisible();
  await expect(page.locator('#toTransfer')).toBeHidden();
});
