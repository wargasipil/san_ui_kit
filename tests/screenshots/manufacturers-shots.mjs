// Screenshots of the Manufacturers example (the docs' Examples menu), with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/manufacturers-shots.mjs <out dir> [base url]
//
// The page alone (its #/frame/ route) in Indonesian: at 1280 px the list, the
// add dialog (filled in, and with the name left empty), the detail page and
// its Medicines tab, the list in dark mode; at 390 px the cards, the
// full-screen add form and the detail page. Every shot fails the run on a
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

async function open(width, { mode = 'light', lang = 'id', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/manufacturers?mode=${mode}&lang=${lang}`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-testid=data-row], [data-testid=data-card]').first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name) {
  const file = join(out, `mf-${name}.png`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: file });
  results.push(file);
  await page.close();
}

const addButton = (page) => page.getByRole('button', { name: 'Tambah pabrik' }).first();

// Desktop: the list, light and dark.
await shot(await open(1280), 'list-1280-light-id');
await shot(await open(1280, { mode: 'dark' }), 'list-1280-dark-id');

// Desktop: the add dialog, filled in.
{
  const page = await open(1280);
  await addButton(page).click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Farma Sejahtera');
  await shot(page, 'add-1280-light-id');
}

// Desktop: Save with the name left empty.
{
  const page = await open(1280);
  await addButton(page).click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=email]').fill('order@');
  await page.getByTestId('form-dialog-save').click();
  await page.getByText('Isi nama pabrik.').waitFor();
  await shot(page, 'add-error-1280-light-id');
}

// Desktop: the detail page, then its Medicines tab.
{
  const page = await open(1280);
  await page.getByText('Kimia Sehat Nusantara').first().click();
  await page.getByTestId('detail-page').waitFor();
  await shot(page, 'detail-1280-light-id');
}
{
  const page = await open(1280);
  await page.getByText('Kimia Sehat Nusantara').first().click();
  await page.getByTestId('tab-medicines').click();
  await page.getByTestId('panel-medicines').waitFor();
  await shot(page, 'detail-obat-1280-light-id');
}

// Desktop: adding one opens its page.
{
  const page = await open(1280);
  await addButton(page).click();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Farma Sejahtera');
  await page.getByTestId('form-dialog-save').click();
  await page.getByTestId('detail-page').waitFor();
  await page.getByRole('heading', { level: 1, name: 'Farma Sejahtera' }).waitFor();
  await shot(page, 'added-1280-light-id');
}

// Phone: the cards, the full-screen add form, the detail page.
await shot(await open(390), 'list-390-light-id');
{
  const page = await open(390);
  await addButton(page).click();
  await page.getByTestId('form-dialog-bar').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Farma Sejahtera');
  await shot(page, 'add-390-light-id');
}
{
  const page = await open(390);
  await page.getByText('Kimia Sehat Nusantara').first().click();
  await page.getByTestId('detail-page').waitFor();
  await shot(page, 'detail-390-light-id');
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
