// Screenshots of the Analytics example (docs/src/examples/apotek-sehat/reports/analytics), with Playwright.
//
//   node tests/screenshots/k4-analytics-shots.mjs <out dir> [base url]
//
// In Indonesian, against the docs dev server (default http://127.0.0.1:6100/):
// at 1280 px the Daily view (chart), Products and Users (tables), Daily in
// dark mode, the "..." menu open and the CSV download; at 390 px Daily and
// Products, and the Products sort sheet. Every shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6100/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(width, { mode = 'light', params = '' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 }, acceptDownloads: true });
  page.on('pageerror', (e) => errors.push(`${width} ${mode} ${params}: ${e.message}`));
  await page.goto(`${base}#/frame/analytics?mode=${mode}&lang=id${params}`);
  await page.waitForLoadState('networkidle');
  await page.getByTestId('page').waitFor();
  await page.waitForTimeout(800);
  return page;
}

async function shot(page, name, { full = true, close = true } = {}) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file, fullPage: full });
  results.push(file);
  if (close) await page.close();
}

try {
  for (const mode of ['light', 'dark']) {
    const page = await open(1280, { mode });
    await page.getByTestId('chart-card').waitFor();
    await shot(page, `k4-ana-daily-1280-${mode}-id`);
  }
  for (const view of ['products', 'users']) {
    const page = await open(1280, { params: `&view=${view}` });
    await page.getByTestId('analytics-table').waitFor();
    await shot(page, `k4-ana-${view}-1280-light-id`);
  }
  // The "..." menu (Columns, Export CSV) and the download it makes.
  {
    const page = await open(1280, { params: '&view=products' });
    await page.getByTestId('more-menu').click();
    await page.getByTestId('export').waitFor();
    await shot(page, 'k4-ana-menu-1280-light-id', { full: false, close: false });
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export').click()]);
    const path = join(out, download.suggestedFilename());
    await download.saveAs(path);
    console.log('csv', path);
    await page.close();
  }
  // Custom range: the period menu, then the range picker.
  {
    const page = await open(1280);
    await page.getByTestId('period').click();
    await page.getByTestId('period-custom').click();
    await page.waitForTimeout(500);
    await shot(page, 'k4-ana-custom-1280-light-id', { full: false });
  }
  // Phones: the viewport only (a full-page shot draws the fixed bottom bar mid-page).
  for (const view of ['daily', 'products']) {
    const page = await open(390, { params: `&view=${view}` });
    await shot(page, `k4-ana-${view}-390-light-id`, { full: false });
  }
  {
    const page = await open(390, { params: '&view=products' });
    await page.getByTestId('phone-sort').click();
    await page.getByTestId('sort-sheet').waitFor();
    await shot(page, 'k4-ana-sort-390-light-id', { full: false });
  }
} finally {
  await browser.close();
}

for (const f of results) console.log(f);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
