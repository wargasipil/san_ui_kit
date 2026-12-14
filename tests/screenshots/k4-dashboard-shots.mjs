// Screenshots of the Shop dashboard example (owner and cashier) and of the
// BarChart docs page, with Playwright.
//
//   node tests/screenshots/k4-dashboard-shots.mjs <out dir> [base url] [only]
//
// In Indonesian: the owner's and the cashier's dashboard at 1280 px and at
// 390 px (full page), the owner's in dark mode, and the BarChart page at
// 1280 px. `only` limits the run to shots whose name contains it. Every shot
// fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6100/';
const only = process.argv[4] ?? '';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(path, width, mode = 'light') {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 } });
  page.on('pageerror', (e) => errors.push(`${path} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}${path.replace('{mode}', mode)}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(900);
  return page;
}

async function shot(page, name, fullPage = false) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file, fullPage });
  results.push(file);
  await page.close();
}

const shots = [
  { name: 'k4-dash-owner-1280-light-id', path: '#/frame/shop-dashboard?mode={mode}&lang=id&role=owner', width: 1280, full: true },
  { name: 'k4-dash-cashier-1280-light-id', path: '#/frame/shop-dashboard?mode={mode}&lang=id&role=cashier', width: 1280, full: true },
  { name: 'k4-dash-owner-390-light-id', path: '#/frame/shop-dashboard?mode={mode}&lang=id&role=owner', width: 390, full: true },
  { name: 'k4-dash-cashier-390-light-id', path: '#/frame/shop-dashboard?mode={mode}&lang=id&role=cashier', width: 390, full: true },
  { name: 'k4-dash-owner-1280-dark-id', path: '#/frame/shop-dashboard?mode={mode}&lang=id&role=owner', width: 1280, mode: 'dark', full: true },
  { name: 'k4-dash-barchart-1280-light-id', path: '#/bar-chart?mode={mode}&lang=id', width: 1280, full: true },
];

for (const s of shots) {
  if (only && !s.name.includes(only)) continue;
  const page = await open(s.path, s.width, s.mode);
  await shot(page, s.name, s.full);
}

// The role switch and the period really work: Kasir shows Dewi's page, and
// "7 hari terakhir" changes her sales tile.
if (!only || 'switch'.includes(only)) {
  const page = await open('#/frame/shop-dashboard?mode={mode}&lang=id&role=owner', 1280);
  await page.getByTestId('role-cashier').click();
  await page.getByText('Halo, Dewi').waitFor();
  await page.getByTestId('period').click();
  await page.getByTestId('period-week').click();
  await page.getByText('Penjualan saya 7 hari terakhir').waitFor();
  await page.getByText('Rp 11.940.000').waitFor();
  if (!page.url().includes('role=cashier')) errors.push(`role not in the link: ${page.url()}`);
  console.log('role switch and period: ok');
  await page.close();
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
