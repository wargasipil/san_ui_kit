// Screenshots of the Import example (docs/src/examples/apotek-sehat/inventory/import) and its
// ImportDialog, with Playwright, against the docs dev server.
//
//   node tests/screenshots/k4-import-shots.mjs <out dir> [base url]
//
// In Indonesian: at 1280 px the three steps of the medicines import (choose
// file, check, the Errors chip, result) and the page after the import; at
// 390 px the first two steps and the page; the check step in dark. One run
// sets a real file on the file input (stock import). Any page error fails it.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6100/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

// open loads the page; with click, it opens that kind's import the way a user
// does (a ?kind= link opens it without a click, and shows the focus ring of
// the first control, as no pointer was used yet).
async function open(width, { mode = 'light', params = '', click = 'products' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 } });
  page.on('pageerror', (e) => errors.push(`${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/import?mode=${mode}&lang=id${params}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(700);
  if (click) await page.getByTestId(`import-${click}`).click();
  return page;
}

async function shot(page, name, { close = false } = {}) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: file });
  results.push(file);
  if (close) await page.close();
}

async function toCheck(page) {
  await page.getByTestId('import-sample').click();
  await page.getByTestId('import-next').click();
  await page.locator('[data-step=check]').waitFor();
}

// Desktop: the three steps, then the page with the imported medicines.
{
  const page = await open(1280);
  await page.getByTestId('import-drop').waitFor();
  await shot(page, 'k4-imp-pick-1280-light-id');
  await toCheck(page);
  await page.getByTestId('import-table').waitFor();
  await shot(page, 'k4-imp-check-1280-light-id');
  await page.getByRole('radio', { name: /Salah/ }).click();
  await shot(page, 'k4-imp-check-errors-1280-light-id');
  await page.getByTestId('import-run').click();
  await page.getByTestId('import-result').waitFor();
  await shot(page, 'k4-imp-result-1280-light-id');
  await page.getByTestId('import-done').click();
  await page.getByTestId('import-dialog').waitFor({ state: 'detached' });
  await page.getByTestId('last-import').waitFor();
  await shot(page, 'k4-imp-page-1280-light-id', { close: true });
}

// Dark: the check step.
{
  const page = await open(1280, { mode: 'dark' });
  await toCheck(page);
  await page.getByTestId('import-table').waitFor();
  await shot(page, 'k4-imp-check-1280-dark-id', { close: true });
}

// Phone: choose file, check (Errors first), the page.
{
  const page = await open(390);
  await page.getByTestId('import-drop').waitFor();
  await shot(page, 'k4-imp-pick-390-light-id');
  await toCheck(page);
  await page.getByTestId('import-cards').waitFor();
  await shot(page, 'k4-imp-check-390-light-id');
  await page.getByTestId('import-bar-back').click();
  await page.locator('[data-step=pick]').waitFor();
  await page.keyboard.press('Escape');
  await page.getByTestId('import-dialog').waitFor({ state: 'detached' });
  await shot(page, 'k4-imp-page-390-light-id', { close: true });
}

// A real file on the input: the stock import with one new and one wrong row.
{
  const page = await open(1280, { params: '&kind=stock', click: null });
  const csv = 'sku,gudang,jumlah\nCTM-004,depan,120\nPCT-500,lemari,5\n';
  await page.getByTestId('import-input').setInputFiles({ name: 'stok.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByTestId('import-next').click();
  await page.getByTestId('import-table').waitFor();
  const run = await page.getByTestId('import-run').textContent();
  if (!/Impor 1 baris stok/.test(run ?? '')) errors.push(`stock import button says "${run}"`);
  await page.close();
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
