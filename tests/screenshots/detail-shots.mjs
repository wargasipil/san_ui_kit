// Screenshots of the product detail example (the docs' Examples menu), with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/detail-shots.mjs <out dir> [base url]
//
// The page alone (its #/frame/ route) in Indonesian: at 1280 px the summary, the
// batches tab, the one-line header after scrolling and the cashier's view; at
// 390 px the summary with the chips and the batches; plus the summary in dark
// mode. Every shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(width, { mode = 'light', lang = 'id', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/product-detail?mode=${mode}&lang=${lang}`);
  await page.waitForLoadState('networkidle');
  await page.getByTestId('detail-page').waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name) {
  const file = join(out, `detail-${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file });
  results.push(file);
  await page.close();
}

// Desktop: the summary, light and dark.
await shot(await open(1280), 'summary-1280-light-id');
await shot(await open(1280, { mode: 'dark' }), 'summary-1280-dark-id');

// Desktop: the Batches tab.
{
  const page = await open(1280);
  await page.getByTestId('tab-batches').click();
  await page.getByTestId('panel-batches').waitFor();
  await shot(page, 'batches-1280-light-id');
}

// Desktop: scrolled, the one-line header at the top (a shorter window, so the
// summary scrolls far enough).
{
  const page = await open(1280, { height: 600 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.locator('[data-testid=detail-compact][data-shown]').waitFor();
  await shot(page, 'sticky-1280-light-id');
}

// Desktop: the cashier sees no Edit, no "..." menu and no Makers tab (a
// taller window shows the whole rail).
{
  const page = await open(1280, { height: 1000 });
  await page.getByTestId('role-cashier').click();
  await page.waitForTimeout(200);
  await shot(page, 'cashier-1280-light-id');
}

// Phone: the summary with the chips, and the Batches tab.
await shot(await open(390), 'summary-390-light-id');
{
  const page = await open(390);
  await page.getByTestId('chip-batches').click();
  await page.getByTestId('panel-batches').waitFor();
  await shot(page, 'batches-390-light-id');
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
