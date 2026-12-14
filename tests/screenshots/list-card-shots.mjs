// Screenshots of list pages in their white card, with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/list-card-shots.mjs <out dir> [base url]
//
// In Indonesian: the medicines list at 1280 px (light and dark) and 390 px,
// the categories tree and Cash & bank at 1280 px. Each shot checks the list's
// surface (a card from md on, none on phones) and fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const shots = [
  ['products', 1280, 'light', 'listcard-products-1280-light-id', 'card'],
  ['products', 1280, 'dark', 'listcard-products-1280-dark-id', 'card'],
  ['categories', 1280, 'light', 'listcard-categories-1280-light-id', 'card'],
  ['cash-bank', 1280, 'light', 'listcard-cash-1280-light-id', 'card'],
  ['products', 390, 'light', 'listcard-products-390-light-id', 'none'],
];

const browser = await chromium.launch();
const errors = [];
for (const [frame, width, mode, name, want] of shots) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 860 } });
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(`${base}#/frame/${frame}?mode=${mode}&lang=id`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-testid=data-table]').first().waitFor();
  await page.waitForTimeout(800);
  const border = await page
    .locator('[data-testid=data-table]')
    .first()
    .evaluate((e) => getComputedStyle(e).borderTopWidth);
  const got = border === '1px' ? 'card' : 'none';
  if (got !== want) errors.push(`${name}: surface is ${got}, want ${want}`);
  const file = join(out, `${name}.png`);
  await page.screenshot({ path: file });
  console.log(`${file} (${got})`);
  await page.close();
}
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
