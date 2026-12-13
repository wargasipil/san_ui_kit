// Screenshots of the financial statements example on phones (guidelines
// section 5, "Financial statements", rule 7) and of its paper copy, with
// Playwright.
//
//   npm run docs:dev  (or docs:build && docs:preview)
//   node tests/screenshots/statements-phone-shots.mjs <out dir> [base url]
//
// In Indonesian, the page alone (its #/frame/ route): at 390 px the profit
// and loss with compare on and off, the period sheet, the balance sheet and
// the dark mode; at 1280 px the print preview and the desktop page. Every
// shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(width, { mode = 'light', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 1100) } });
  page.on('pageerror', (e) => errors.push(`${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/financial-statements?mode=${mode}&lang=id`);
  await page.waitForLoadState('networkidle');
  await page.getByTestId('statement').first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, file, { full = false } = {}) {
  const path = join(out, `${file}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path, fullPage: full });
  results.push(path);
  await page.close();
}

// Phone: the profit and loss with compare on (the default), then off.
await shot(await open(390), 'fin2-laba-rugi-390-compare-light-id', { full: true });
{
  const page = await open(390);
  await page.getByTestId('statement-compare').click();
  await page.getByTestId('statement-compare-label').first().waitFor({ state: 'detached' });
  await shot(page, 'fin2-laba-rugi-390-nocompare-light-id', { full: true });
}

// Phone: the period button's sheet, Bulanan chosen.
{
  const page = await open(390);
  await page.getByTestId('statement-period-button').click();
  await page.getByTestId('statement-period-sheet').waitFor();
  await page.getByTestId('statement-period-sheet').getByTestId('statement-kind-month').click();
  await shot(page, 'fin2-period-sheet-390-light-id');
}

// Phone: the balance sheet, from the menu drawer.
{
  const page = await open(390);
  await page.getByTestId('bottom-menu').click();
  const drawer = page.getByTestId('menu-drawer');
  await drawer.waitFor();
  const item = drawer.getByTestId('menu-balance');
  if (!(await item.isVisible())) await drawer.getByTestId('menu-reports').click();
  await item.click();
  await page.getByTestId('statement-check').waitFor();
  await page.evaluate(() => document.activeElement?.blur());
  await shot(page, 'fin2-neraca-390-light-id', { full: true });
}

// Phone: dark mode.
await shot(await open(390, { mode: 'dark' }), 'fin2-laba-rugi-390-dark-id', { full: true });

// Desktop: the print preview (no chevrons, no links), then the page itself.
{
  const page = await open(1280, { height: 1600 });
  await page.getByTestId('view-print').click();
  await page.getByTestId('statement-print').waitFor();
  await shot(page, 'fin2-print-1280-light-id', { full: true });
}
await shot(await open(1280), 'fin2-laba-rugi-1280-light-id');

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
