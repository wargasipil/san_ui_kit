// Screenshots of the Suppliers and Customers examples (the docs' Examples menu), with Playwright.
//
//   npm run docs:dev        (or docs:build && docs:preview, served on 127.0.0.1)
//   node tests/screenshots/k1-people-shots.mjs <out dir> [base url]
//
// Each page alone (its #/frame/ route) in Indonesian. Suppliers: at 1280 px
// the list (light and dark), a supplier's summary with its overdue warning,
// its bills tab, and the Pay bills dialog; at 390 px the cards. Customers:
// at 1280 px the list, a customer's summary with the allergy warning and the
// add dialog; at 390 px the cards and the detail page. Every shot fails the
// run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(example, width, { mode = 'light', lang = 'id', height, params = '' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${example} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${example}?mode=${mode}&lang=${lang}${params}`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-testid=data-row], [data-testid=data-card], [data-testid=detail-header]').first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name, { full = false } = {}) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: file, fullPage: full });
  results.push(file);
  await page.close();
}

// Suppliers: the list, light and dark, and the cards.
await shot(await open('suppliers', 1280), 'sup-list-1280-light-id');
await shot(await open('suppliers', 1280, { mode: 'dark' }), 'sup-list-1280-dark-id');
await shot(await open('suppliers', 390), 'sup-list-390-light-id');

// Suppliers: a row click opens the summary, with the red warning.
{
  const page = await open('suppliers', 1280);
  await page.getByText('Rimba Sehat Farma').first().click();
  await page.getByTestId('panel-summary').waitFor();
  await shot(page, 'sup-detail-1280-light-id');
}

// Suppliers: the bills tab (through the warning's link).
{
  const page = await open('suppliers', 1280, { params: '&code=PEM-001' });
  await page.getByRole('button', { name: 'Lihat tagihan' }).first().click();
  await page.getByTestId('panel-bills').waitFor();
  await shot(page, 'sup-bills-1280-light-id');
}

// Suppliers: Pay bills from the row's fast button.
{
  const page = await open('suppliers', 1280);
  await page.getByTestId('pay-PEM-001').click();
  await page.getByTestId('pay-dialog').waitFor();
  await shot(page, 'sup-pay-1280-light-id');
}

// Suppliers: paying the overdue bill in full clears the warning and the red tile.
{
  const page = await open('suppliers', 1280, { params: '&code=PEM-001' });
  await page.getByRole('button', { name: 'Bayar tagihan' }).first().click();
  await page.getByTestId('pay-dialog').waitFor();
  await page.getByTestId('form-dialog-save').click();
  await page.getByTestId('pay-dialog').waitFor({ state: 'detached' });
  await page.getByText('Rp 8.420.000 dibayar ke Rimba Sehat Farma dari Nusantara operasional').waitFor();
  await shot(page, 'sup-paid-1280-light-id');
}

// Customers: a customer who owes money (amber warning) and Receive payment.
{
  const page = await open('customers', 1280, { params: '&id=C-0003&tab=receivables' });
  await page.getByTestId('panel-receivables').waitFor();
  await page.getByTestId('receive-S-2611-0352').click();
  await page.getByTestId('receive-dialog').waitFor();
  await shot(page, 'cust-receive-1280-light-id');
}

// Customers: the list, the summary with the allergy warning, the add dialog.
await shot(await open('customers', 1280), 'cust-list-1280-light-id');
{
  const page = await open('customers', 1280);
  await page.getByText('Laras Pratiwi').first().click();
  await page.getByTestId('panel-summary').waitFor();
  await shot(page, 'cust-detail-1280-light-id');
}
{
  const page = await open('customers', 1280);
  await page.getByRole('button', { name: 'Tambah pelanggan' }).first().click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Nadia Puspita');
  await page.locator('[data-testid=form-dialog] input[name=bpjs]').fill('0005 1234 5678');
  await page.getByTestId('form-dialog-save').click();
  await page.getByText('Nomor BPJS terdiri dari 13 angka (ini 12 angka).').waitFor();
  await shot(page, 'cust-add-1280-light-id');
}

// Customers: the cards and the detail page on a phone.
await shot(await open('customers', 390), 'cust-list-390-light-id');
{
  const page = await open('customers', 390);
  await page.getByText('Laras Pratiwi').first().click();
  await page.getByTestId('detail-page').waitFor();
  await shot(page, 'cust-detail-390-light-id');
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
