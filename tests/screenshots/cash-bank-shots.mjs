// Screenshots of the Cash & bank example (the docs' Examples menu), with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/cash-bank-shots.mjs <out dir> [base url]
//
// The page alone (its #/frame/ route) in Indonesian: at 1280 px the list, an
// account's summary and statement, reconciling the bank (a typed balance with
// a difference), counting the cash drawer (it matches), both dialogs filled
// in, and the list in dark mode; at 390 px the cards and the full-screen Move
// money form. Every shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(width, { mode = 'light', lang = 'id', height, params = '' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/cash-bank?mode=${mode}&lang=${lang}${params}`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-testid=data-row], [data-testid=data-card], [data-testid=detail-header]').first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name, { full = false } = {}) {
  const file = join(out, `cash-${name}.png`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: file, fullPage: full });
  results.push(file);
  await page.close();
}

// Chooses an account in one of the dialog's account fields.
async function choose(page, field, id) {
  await page.locator(`[data-testid=${field}] button`).first().click();
  await page.getByTestId(`${field}-${id}`).click();
}

// Desktop: the list, light and dark.
await shot(await open(1280), 'list-1280-light-id');
await shot(await open(1280, { mode: 'dark' }), 'list-1280-dark-id');

// Desktop: the bank account's summary (a row click), then its statement.
{
  const page = await open(1280);
  await page.getByText('Nusantara operasional').first().click();
  await page.getByTestId('panel-summary').waitFor();
  await shot(page, 'detail-1280-light-id');
}
{
  const page = await open(1280, { params: '&account=ops&tab=statement' });
  await page.getByTestId('panel-statement').waitFor();
  await shot(page, 'mutasi-1280-light-id');
}

// Desktop: reconciling the bank: the statement shows 15.000 less.
{
  const page = await open(1280, { params: '&account=ops&tab=reconcile', height: 900 });
  await page.getByTestId('bank-balance').fill('148305000');
  await page.getByTestId('cause-list').waitFor();
  await shot(page, 'recon-bank-1280-light-id');
}

// Desktop: counting the cash drawer, note by note: it matches.
{
  const page = await open(1280, { params: '&account=drawer&tab=count', height: 900 });
  const counts = { 100000: '18', 50000: '9', 20000: '6', 10000: '4', 5000: '5', 2000: '3', 1000: '4' };
  for (const [note, n] of Object.entries(counts)) await page.getByTestId(`count-${note}`).fill(n);
  await page.getByTestId('count-coins').fill('5000');
  await page.getByTestId('difference-match').waitFor();
  await shot(page, 'count-1280-light-id');
}

// Desktop: Move money, filled in from the header button.
{
  const page = await open(1280, { height: 900 });
  await page.getByTestId('page-action-move').click();
  await page.getByTestId('transfer-dialog').waitFor();
  await choose(page, 'from', 'safe');
  await choose(page, 'to', 'ops');
  await page.getByTestId('transfer-amount').fill('12000000');
  await page.getByPlaceholder('Setoran harian').fill('Setoran harian');
  await page.getByTestId('balances-after').waitFor();
  await shot(page, 'transfer-1280-light-id');
}

// Desktop: Record transaction on the bank account, money out.
{
  const page = await open(1280, { params: '&account=ops', height: 900 });
  await page.getByRole('button', { name: 'Catat transaksi' }).first().click();
  await page.getByTestId('record-dialog').waitFor();
  await page.getByTestId('record-amount').fill('1450000');
  await page.getByTestId('record-category').selectOption('utilities');
  await page.getByPlaceholder('Tagihan PLN November').fill('Tagihan PLN Desember');
  await shot(page, 'record-1280-light-id');
}

// Phone: the cards, then Move money from the safe's card menu (full screen).
await shot(await open(390), 'list-390-light-id', { full: true });
{
  const page = await open(390);
  await page.getByTestId('account-menu-safe').click();
  await page.getByRole('menuitem', { name: 'Pindahkan uang' }).click();
  await page.getByTestId('transfer-dialog').waitFor();
  await choose(page, 'to', 'ops');
  await page.getByTestId('transfer-amount').fill('12000000');
  await shot(page, 'transfer-390-light-id');
}

await browser.close();
if (errors.length > 0) {
  console.error(`page errors:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(results.join('\n'));
