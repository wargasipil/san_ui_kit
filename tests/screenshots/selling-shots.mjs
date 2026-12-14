// Screenshots of the selling examples (Cashier, Orders, Prescriptions), with Playwright.
//
//   npm run docs:dev      (or docs:build + docs:preview on 127.0.0.1:6107)
//   node tests/screenshots/selling-shots.mjs <out dir> [base url] [only]
//
// In Indonesian, light, at 1280 px and 390 px (and the cashier at 1280 × 720), plus one dark shot per
// example: the cashier as in the mockup (search "amox", 150.000 paid), its
// result window and the phone's cart sheet; the orders list, a sale's page
// and the refund dialog; the prescriptions list, a prescription's page and
// the new prescription form. Every shot fails the run on a page error.
// `only` (pos, orders or rx) takes the shots of one example.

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

async function shot(page, name, { full = false } = {}) {
  const file = join(out, `k2-${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file, fullPage: full });
  results.push(file);
}

const want = (name) => !only || only === name;

// fillRx fills New prescription as in the mockup: the patient, the doctor and two medicines.
async function fillRx(page) {
  await page.getByTestId('rx-patient').selectOption('P-001');
  await page.getByTestId('rx-doctor').fill('dr. Andi Wijaya');
  await page.getByTestId('rx-add-line').click();
  const lines = [
    ['AML-005', '3', '1 × sehari pagi'],
    ['MET-500', '6', '2 × sehari sesudah makan'],
  ];
  for (const [i, [sku, qty, use]] of lines.entries()) {
    const line = page.getByTestId(`rx-line-${i + 1}`);
    await line.locator('select').selectOption(sku);
    await line.locator('input').nth(0).fill(qty);
    await line.locator('input').nth(1).fill(use);
  }
}

if (want('pos')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('pos', 1280, { mode });
    await page.getByTestId('pos-search').fill('amox');
    await page.getByTestId('quick-3').click();
    await page.getByTestId('pos-search').focus();
    await shot(page, `pos-1280-${mode}-id`);
    if (mode === 'light') {
      await page.getByTestId('pos-attach-rx').click();
      await page.getByTestId('pos-rx-dialog').waitFor();
      await shot(page, 'pos-rx-1280-light-id');
      await page.getByTestId('pick-rx-R-0412').click();
      await page.keyboard.press('F8');
      await page.getByTestId('pos-done').waitFor();
      await shot(page, 'pos-done-1280-light-id');
    }
    await page.close();
  }
  // 1280 × 720: Total, the payment, Change and Finish stay in view (the cart scrolls in its own area).
  const short = await open('pos', 1280, { height: 720 });
  await short.getByTestId('pos-search').fill('amox');
  await short.getByTestId('quick-3').click();
  await short.getByTestId('pos-search').focus();
  await shot(short, 'pos-720-light-id');
  await short.close();
  const page = await open('pos', 390);
  await shot(page, 'pos-390-light-id');
  await page.getByTestId('pos-cart-bar').click();
  await page.getByTestId('pos-cart-sheet').waitFor();
  await shot(page, 'pos-cart-390-light-id');
  await page.close();
}

if (want('orders')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('orders', 1280, { mode });
    await page.locator('[data-testid=data-row]').first().waitFor();
    await shot(page, `orders-1280-${mode}-id`);
    await page.close();
  }
  let page = await open('orders', 1280, { params: '&no=J-2612-0194' });
  await page.getByTestId('detail-page').waitFor();
  await shot(page, 'order-1280-light-id');
  await page.getByTestId('detail-more').click();
  await page.getByRole('menuitem', { name: /Refund/ }).click();
  await page.getByTestId('refund-dialog').waitFor();
  await shot(page, 'order-refund-1280-light-id');
  await page.close();
  page = await open('orders', 390);
  await shot(page, 'orders-390-light-id');
  await page.close();
  page = await open('orders', 390, { params: '&no=J-2612-0194' });
  await shot(page, 'order-390-light-id', { full: true });
  await page.close();
}

if (want('rx')) {
  for (const mode of ['light', 'dark']) {
    const page = await open('prescriptions', 1280, { mode });
    await page.locator('[data-testid=data-row]').first().waitFor();
    await shot(page, `rx-1280-${mode}-id`);
    await page.close();
  }
  let page = await open('prescriptions', 1280, { params: '&no=R-0412' });
  await page.getByTestId('detail-page').waitFor();
  await shot(page, 'rx-detail-1280-light-id');
  await page.close();
  page = await open('prescriptions', 1280, { params: '&new=1', height: 1000 });
  await page.getByTestId('form-page').waitFor();
  await fillRx(page);
  await shot(page, 'rx-new-1280-light-id');
  await page.close();
  page = await open('prescriptions', 390);
  await shot(page, 'rx-390-light-id');
  await page.close();
  page = await open('prescriptions', 390, { params: '&no=R-0412' });
  await shot(page, 'rx-detail-390-light-id', { full: true });
  await page.close();
  page = await open('prescriptions', 390, { params: '&new=1' });
  await shot(page, 'rx-new-390-light-id', { full: true });
  await page.close();
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
