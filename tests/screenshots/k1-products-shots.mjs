// Screenshots of the Products example (the docs' Examples menu), with Playwright.
//
//   npm run docs:dev        (or docs:build && docs:preview, served on 127.0.0.1)
//   node tests/screenshots/k1-products-shots.mjs <out dir> [base url]
//
// The page alone (its #/frame/ route) in Indonesian. At 1280 px: the list
// (light and dark), the list with the Kategori filter on, the add page, the
// add page after Simpan with a missing name and a strip cheaper than ten
// tablets, and the edit page of Amoxicillin; at 390 px the cards and the
// add form. Plus the flows: Simpan shows the new medicine in the list,
// Simpan & tambah lagi empties the form, Batal with changes asks first, the
// search finds a barcode. Every shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6117/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(width, { mode = 'light', lang = 'id', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`products ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/products?mode=${mode}&lang=${lang}`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-testid=data-row], [data-testid=data-card]').first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name, { full = false } = {}) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(500);
  await page.mouse.move(1, 1);
  await page.screenshot({ path: file, fullPage: full });
  results.push(file);
  await page.close();
}

// addPage opens Tambah obat from the header (the top bar's button on phones).
async function addPage(width) {
  const page = await open(width);
  await page.getByRole('button', { name: 'Tambah obat' }).first().click();
  await page.getByTestId('form-page').waitFor();
  return page;
}

// fill types the mockup's medicine: Cetirizine, tablet / strip / box.
async function fill(page, { name = 'Cetirizine 10 mg', strip = '15000', box = '150000' } = {}) {
  if (name) await page.getByTestId('prod-name').fill(name);
  await page.getByTestId('prod-category').selectOption('otc-cough');
  await page.getByTestId('unit-name-0').fill('Tablet');
  await page.getByTestId('unit-price-0').fill('1500');
  await page.getByTestId('add-unit').click();
  await page.getByTestId('unit-name-1').fill('Strip');
  await page.getByTestId('unit-contains-1').fill('10');
  await page.getByTestId('unit-price-1').fill(strip);
  await page.getByTestId('add-unit').click();
  await page.getByTestId('unit-name-2').fill('Box');
  await page.getByTestId('unit-contains-2').fill('10');
  await page.getByTestId('unit-price-2').fill(box);
}

// The list, light and dark, and the phone's cards.
await shot(await open(1280), 'prod-list-1280-light-id');
await shot(await open(1280, { mode: 'dark' }), 'prod-list-1280-dark-id');
await shot(await open(390), 'prod-list-390-light-id');

// The list with Kategori: Obat keras on (the chip under the toolbar).
{
  const page = await open(1280);
  await page.getByTestId('filter-button').click();
  await page.getByTestId('filter-category').selectOption('rx');
  await page.getByTestId('filter-apply').click();
  await page.getByTestId('filter-chips').waitFor();
  await page.evaluate(() => scrollTo(0, 0));
  await shot(page, 'prod-list-filter-1280-light-id');
}

// The search finds a medicine by its barcode; Impor only shows a note.
{
  const page = await open(1280);
  await page.getByPlaceholder('Cari nama / SKU / barcode').fill('8991234500158');
  await page.locator('[data-testid=data-row]', { hasText: 'Amoxicillin 500 mg' }).waitFor();
  if ((await page.locator('[data-testid=data-row]').count()) !== 1) errors.push('products: barcode search shows more than one row');
  await page.getByTestId('page-action-import').click();
  await page.getByText('Impor obat dari file akan hadir di sini').waitFor();
  await page.close();
}

// The add page, filled in as the mockup (a fair strip price).
{
  const page = await addPage(1280);
  await fill(page, { box: '140000' });
  await page.getByTestId('unit-price-1').fill('12000');
  await page.getByTestId('prod-name').click();
  await page.evaluate(() => scrollTo(0, 0));
  await shot(page, 'prod-add-1280-light-id');
}

// Simpan with no name and a strip cheaper than ten tablets: the section list
// turns red with its counts and the page goes to Informasi.
{
  const page = await addPage(1280);
  await fill(page, { name: '', strip: '12000', box: '140000' });
  await page.getByTestId('form-page-save').click();
  await page.getByText('Lebih murah dari 10 × tablet: periksa lagi').waitFor();
  await page.getByText('Ketik nama obat.').waitFor();
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollTo(0, 0));
  await shot(page, 'prod-add-errors-1280-light-id');
}

// Simpan: the list shows the new medicine (search set to its name) with its SKU.
{
  const page = await addPage(1280);
  await fill(page);
  await page.getByTestId('form-page-save').click();
  await page.locator('[data-testid=data-row]', { hasText: 'CET-010' }).waitFor();
  await page.getByText('Cetirizine 10 mg ditambahkan').waitFor();
  await page.close();
}

// Simpan & tambah lagi: a toast, and the form starts empty again.
{
  const page = await addPage(1280);
  await fill(page);
  await page.getByTestId('form-page-save-and-new').click();
  await page.getByText('SKU CET-010. Isi obat berikutnya.').waitFor();
  await page.waitForTimeout(300);
  if ((await page.getByTestId('prod-name').inputValue()) !== '') errors.push('products: save and add another kept the name');
  await page.close();
}

// Batal with changes asks first; Keluar goes back to the list.
{
  const page = await addPage(1280);
  await page.getByTestId('prod-name').fill('Obat baru');
  await page.getByTestId('form-page-cancel').click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar' }).click();
  await page.locator('[data-testid=data-row]').first().waitFor();
  await page.close();
}

// Ubah from a row's "...": the same page, filled in.
{
  const page = await open(1280);
  await page.getByTestId('row-menu-AMX-500').click();
  await page.getByRole('menuitem', { name: 'Ubah' }).click();
  await page.getByTestId('form-page').waitFor();
  await page.waitForTimeout(300);
  await shot(page, 'prod-edit-1280-light-id');
}

// The phone's full-screen add form.
{
  const page = await addPage(390);
  await page.getByTestId('prod-name').fill('Cetirizine 10 mg');
  await page.getByTestId('prod-category').selectOption('otc-cough');
  await page.evaluate(() => document.activeElement?.blur());
  await shot(page, 'prod-add-390-light-id');
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
