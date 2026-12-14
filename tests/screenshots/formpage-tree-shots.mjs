// Screenshots of DataTable's tree rows and FormPage (their docs examples), with Playwright.
//
//   npm run docs:dev                                  (serves the docs on 127.0.0.1:6100)
//   node tests/screenshots/formpage-tree-shots.mjs <out dir> [base url]
//
// Each example alone (its #/frame/ route) in Indonesian: the category tree at
// 1280 and 390 px; the "Add medicine" form page at 1280 px (light, after Save
// with its error, dark) and at 390 px (full screen). Every shot fails the run
// on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6100/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(example, width, { mode = 'light', lang = 'id', ready } = {}) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 } });
  page.on('pageerror', (e) => errors.push(`${example} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${example}?mode=${mode}&lang=${lang}`);
  await page.waitForLoadState('networkidle');
  await page.locator(ready).first().waitFor();
  await page.waitForTimeout(500);
  return page;
}

async function shot(page, name) {
  const file = join(out, `k1-${name}.png`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: file });
  results.push(file);
  await page.close();
}

const tree = '[data-testid=data-row], [data-testid=data-card]';
const form = '[data-testid=form-page-section]';

// The category tree: groups open, sub-categories under them.
await shot(await open('data-table-tree', 1280, { ready: tree }), 'tree-1280-light');
{
  const page = await open('data-table-tree', 390, { ready: tree });
  // Close one group, so both chevron states show.
  await page.getByRole('button', { name: 'Tutup Alat kesehatan' }).click();
  await shot(page, 'tree-390-light');
}

// The form page: as it opens, after Save (the strip price is too low), and dark.
await shot(await open('form-page-basic', 1280, { ready: form }), 'formpage-1280-light');
{
  const page = await open('form-page-basic', 1280, { ready: form });
  await page.getByTestId('form-page-save').click();
  await page.getByText('Lebih murah dari 10 × tablet: periksa lagi').waitFor();
  await page.waitForTimeout(800);
  await shot(page, 'formpage-errors-1280-light');
}
await shot(await open('form-page-basic', 1280, { mode: 'dark', ready: form }), 'formpage-1280-dark');
await shot(await open('form-page-basic', 390, { ready: form }), 'formpage-390-light');

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
