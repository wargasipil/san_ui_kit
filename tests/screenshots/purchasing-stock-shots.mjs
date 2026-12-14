// Screenshots of the purchasing and stock examples (Purchase orders, Price agreements, Batches / stock count /
// movements), with Playwright.
//
//   npm run docs:dev      (or docs:build + docs:preview on 127.0.0.1)
//   node tests/screenshots/purchasing-stock-shots.mjs <out dir> [base url] [only]
//
// In Indonesian, light, at 1280 px and 390 px, plus one dark shot per example: the purchase orders list, a partly
// received PO, Create PO filled as in the mockup (one line above the agreed price), the Receive goods dialog with a
// missing expiry; the price agreements list and the new agreement form with a duplicate line; the batches list, the
// Dispose confirm, a stock count with a difference, its finish summary and the movements. Every shot fails the run
// on a page error. `only` (po, agr or stock) takes the shots of one example.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6100/';
const only = process.argv[4];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(frame, width, { mode = 'light', params = '', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${frame} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${frame}?mode=${mode}&lang=id${params}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(600);
  return page;
}

async function shot(page, name) {
  const file = join(out, `k3-${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file });
  results.push(file);
}

const want = (name) => !only || only === name;

// fillPo fills Create PO as in the mockup: three lines, the last one above its agreed price.
async function fillPo(page) {
  const lines = [
    ['Amoxicillin', '30'],
    ['Paracetamol', '50'],
    ['Omeprazole', '10'],
  ];
  for (const [i, [name, qty]] of lines.entries()) {
    await page.getByTestId('po-line-search').fill(name);
    await page.getByTestId('po-line-search').press('Enter');
    await page.getByTestId(`po-line-${i + 1}-qty`).fill(qty);
  }
  await page.getByTestId('po-line-3-price').fill('96000');
  await page.getByTestId('po-line-3-price').blur();
}

async function openReceive(page) {
  await page.getByTestId('fast-PO-2612-018').first().click();
  await page.getByTestId('recv-invoice').waitFor();
  await page.getByTestId('recv-invoice').fill('F-88231');
  await page.getByTestId('recv-PCT-500-batch').fill('B2612-31');
  await page.getByTestId('recv-PCT-500-expiry').fill('12/2028');
  await page.getByTestId('recv-OMP-020-batch').fill('B2612-11');
  await page.getByTestId('form-dialog-save').click();
}

if (want('po')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('purchases', 1280, { mode });
    await shot(page, `po-list-1280-${mode}-id`);
    await page.close();
  }
  let page = await open('purchases', 1280, { params: '&no=PO-2612-018', height: 1000 });
  await shot(page, 'po-doc-1280-light-id');
  await page.close();
  page = await open('purchases', 1280, { params: '&new=1&supplier=PEM-001', height: 1000 });
  await fillPo(page);
  await shot(page, 'po-new-1280-light-id');
  await page.close();
  page = await open('purchases', 1280);
  await openReceive(page);
  await shot(page, 'po-receive-1280-light-id');
  await page.close();

  page = await open('purchases', 390);
  await shot(page, 'po-list-390-light-id');
  await page.close();
  page = await open('purchases', 390, { params: '&no=PO-2612-018', height: 1500 });
  await shot(page, 'po-doc-390-light-id');
  await page.close();
  page = await open('purchases', 390, { params: '&new=1&supplier=PEM-001', height: 1500 });
  await fillPo(page);
  await shot(page, 'po-new-390-light-id');
  await page.close();
  page = await open('purchases', 390);
  await openReceive(page);
  await shot(page, 'po-receive-390-light-id');
  await page.close();
}

async function fillAgreement(page) {
  for (let i = 0; i < 2; i++) {
    await page.getByTestId('line-search').fill('Omeprazole');
    await page.getByTestId('line-search').press('Enter');
  }
}

if (want('agr')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('agreements', 1280, { mode });
    await shot(page, `agr-list-1280-${mode}-id`);
    await page.close();
  }
  let page = await open('agreements', 1280, { params: '&new=1&supplier=PEM-004', height: 1000 });
  await fillAgreement(page);
  await shot(page, 'agr-new-1280-light-id');
  await page.close();
  page = await open('agreements', 390);
  await shot(page, 'agr-list-390-light-id');
  await page.close();
  page = await open('agreements', 390, { params: '&new=1&supplier=PEM-004', height: 1500 });
  await fillAgreement(page);
  await shot(page, 'agr-new-390-light-id');
  await page.close();
}

if (want('stock')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('stock', 1280, { mode, params: '&page=batches' });
    await shot(page, `batch-list-1280-${mode}-id`);
    if (mode === 'light') {
      await page.getByTestId('dispose-B2510-03').click();
      await page.getByTestId('confirm-dialog').waitFor();
      await shot(page, 'batch-dispose-1280-light-id');
    }
    await page.close();
  }
  let page = await open('stock', 1280, { params: '&page=counts&warehouse=depan' });
  await page.getByTestId('count-input-A2603-07').fill('30');
  await shot(page, 'count-1280-light-id');
  await page.getByTestId('count-finish').click();
  await page.getByTestId('finish-diffs').waitFor();
  await shot(page, 'count-finish-1280-light-id');
  await page.close();
  page = await open('stock', 1280, { params: '&page=counts' });
  await shot(page, 'count-list-1280-light-id');
  await page.close();
  page = await open('stock', 1280, { params: '&page=movements' });
  await shot(page, 'movements-1280-light-id');
  await page.close();

  page = await open('stock', 390, { params: '&page=batches' });
  await shot(page, 'batch-list-390-light-id');
  await page.close();
  page = await open('stock', 390, { params: '&page=counts&warehouse=depan' });
  await page.getByTestId('count-scan').fill('B2512-11');
  await page.getByTestId('count-scan').press('Enter');
  await page.getByTestId('count-big-input').fill('40');
  await page.getByTestId('count-scan').fill('A2603-07');
  await page.getByTestId('count-scan').press('Enter');
  await page.getByTestId('count-big-input').fill('30');
  await shot(page, 'count-390-light-id');
  await page.close();
  page = await open('stock', 390, { params: '&page=movements' });
  await page.getByTestId('filter-sheet-button').click();
  await page.getByTestId('sheet-period-week').click();
  await page.getByTestId('filter-sheet-done').click();
  await page.mouse.wheel(0, -5000);
  await shot(page, 'movements-390-light-id');
  await page.close();
  page = await open('warehouses', 1280, { params: '&id=depan&tab=batches' });
  await shot(page, 'wh-batches-link-1280-light-id');
  await page.close();
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
