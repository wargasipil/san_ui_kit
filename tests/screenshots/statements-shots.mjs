// Screenshots of the financial statements example and the product detail's
// phone fixes (the docs' Examples menu), with Playwright.
//
//   npm run docs:dev  (or docs:build && docs:preview)
//   node tests/screenshots/statements-shots.mjs <out dir> [base url]
//
// The pages alone (their #/frame/ route) in Indonesian: at 1280 px the
// profit and loss, the balance sheet, a closed month (Final) and the print
// preview; at 390 px the profit and loss; the profit and loss in dark mode;
// and the product detail's summary at 390 px. Every shot fails the run on a
// page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(name, width, { mode = 'light', lang = 'id', height, ready = 'statement' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 900) } });
  page.on('pageerror', (e) => errors.push(`${name} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${name}?mode=${mode}&lang=${lang}`);
  await page.waitForLoadState('networkidle');
  await page.getByTestId(ready).first().waitFor();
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

const fin = (width, opts) => open('financial-statements', width, opts);
const menu = async (page, value) => {
  await page.getByTestId(`nav-${value}`).first().click();
  // Move the focus away, so the shot shows the menu's "you are here", not its focus ring.
  await page.evaluate(() => document.activeElement?.blur());
};

// Desktop: the profit and loss of 2026 (closed: Final), light and dark.
await shot(await fin(1280, { height: 1100 }), 'fin-laba-rugi-1280-light-id');
await shot(await fin(1280, { height: 1100, mode: 'dark' }), 'fin-laba-rugi-1280-dark-id');

// Desktop: the balance sheet (stacked, the balance check under it).
{
  const page = await fin(1280, { height: 1300 });
  await menu(page, 'balance');
  await page.getByTestId('statement-check').waitFor();
  await shot(page, 'fin-neraca-1280-light-id');
}

// Desktop: January 2027 by month is open (Draft, "Tutup buku" in "..."); then
// a closed month (November 2026) with Final and the owner's "..." menu.
{
  const page = await fin(1280);
  await page.getByTestId('statement-kind-month').click();
  await page.getByTestId('date-picker').locator('input').first().fill('15/1/27');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  await page.getByTestId('statement-more').click();
  await page.getByTestId('statement-more-close').waitFor();
  await shot(page, 'fin-draft-month-1280-light-id');
}
{
  const page = await fin(1280);
  await page.getByTestId('statement-kind-month').click();
  await page.getByTestId('date-picker').locator('input').first().fill('13/11/26');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.getByTestId('statement-final').waitFor();
  await page.getByTestId('statement-more').click();
  await page.getByTestId('statement-more-reopen').waitFor();
  await shot(page, 'fin-final-1280-light-id');
}

// Desktop: the print preview (letterhead, signatures, Final footer).
{
  const page = await fin(1280, { height: 1600 });
  await page.getByTestId('view-print').click();
  await page.getByTestId('statement-print').waitFor();
  await shot(page, 'fin-print-1280-light-id', { full: true });
}

// Phone: the profit and loss (one column, statements-phone-shots.mjs has more).
await shot(await fin(390), 'fin-laba-rugi-390-light-id');

// Product detail at 390 px: the compact warning bar and the bell next to the back arrow.
await shot(await open('product-detail', 390, { ready: 'detail-page' }), 'detail-fix-summary-390-light-id');

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
