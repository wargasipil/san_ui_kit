// Screenshots of the Warehouses example and of the detail pages' white tab cards, with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/warehouses-shots.mjs <out dir> [base url] [review dir]
//
// In Indonesian: at 1280 px the list, the detail page on Stock per medicine
// (light and dark) and the Move stock dialog filled as in the mockup; at
// 390 px the detail page; the Product detail and a supplier's page, to see
// the tab card on other examples. With a review dir, it also shots every
// example with a detail page on two tabs. Every shot fails the run on a page
// error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
const review = process.argv[4];
mkdirSync(out, { recursive: true });
if (review) mkdirSync(review, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(frame, width, { mode = 'light', params = '', height } = {}) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${frame} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${frame}?mode=${mode}&lang=id${params}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(700);
  return page;
}

async function shot(page, dir, name) {
  const file = join(dir, `${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file });
  results.push(file);
  await page.close();
}

// The list.
{
  const page = await open('warehouses', 1280);
  await page.locator('[data-testid=data-row]').first().waitFor();
  await shot(page, out, 'wh-list-1280-light-id');
}

// The detail page on Stock per medicine, light and dark.
for (const mode of ['light', 'dark']) {
  const page = await open('warehouses', 1280, { mode, params: '&id=depan&tab=stock' });
  await page.getByTestId('panel-stock').waitFor();
  await shot(page, out, `wh-detail-1280-${mode}-id`);
}

// The Move stock dialog as in the mockup: from the reserve room to the shop, two lines.
{
  const page = await open('warehouses', 1280);
  await page.getByTestId('move-belakang').click();
  await page.getByTestId('transfer-dialog').waitFor();
  const search = page.getByTestId('line-search');
  await search.fill('Amoxicillin');
  await page.getByTestId('line-results').getByRole('button').first().click();
  await search.fill('OMP-020');
  await search.press('Enter');
  await page.getByTestId('qty-AMX-500').fill('30');
  await page.getByTestId('qty-OMP-020').fill('10');
  await shot(page, out, 'wh-transfer-1280-light-id');
}

// Phone: the detail page.
{
  const page = await open('warehouses', 390, { params: '&id=depan' });
  await page.getByTestId('detail-page').waitFor();
  await shot(page, out, 'wh-detail-390-light-id');
}

// The tab card on other examples.
{
  const page = await open('product-detail', 1280);
  await page.getByTestId('detail-page').waitFor();
  await shot(page, out, 'panel-product-1280-light-id');
}
{
  const page = await open('suppliers', 1280, { params: '&code=PEM-001' });
  await page.getByTestId('detail-page').waitFor();
  await shot(page, out, 'panel-supplier-1280-light-id');
}

// Review: every example with a detail page, on its first two tabs and its last one.
if (review) {
  const pages = [
    ['product-detail', ''],
    ['manufacturers', '&code=PAB-001'],
    ['suppliers', '&code=PEM-001'],
    ['customers', ''],
    ['users', ''],
    ['categories', ''],
    ['cash-bank', '&account=ops'],
    ['cash-bank', '&account=drawer'],
    ['warehouses', '&id=depan'],
  ];
  for (const [frame, params] of pages) {
    let page = await open(frame, 1280, { params });
    if (!(await page.getByTestId('detail-page').count())) {
      await page.locator('[data-testid=data-row]').first().click();
      await page.getByTestId('detail-page').waitFor();
    }
    const tabs = await page.locator('[data-testid=detail-rail] [data-testid^=tab-]:not([data-testid^="tab-count-"])').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-testid')),
    );
    const tag = `${frame}${params.replace(/[^a-z0-9]+/gi, '-')}`;
    await shot(page, review, `${tag}-0`);
    for (const t of tabs.slice(1)) {
      page = await open(frame, 1280, { params });
      if (!(await page.getByTestId('detail-page').count())) {
        await page.locator('[data-testid=data-row]').first().click();
        await page.getByTestId('detail-page').waitFor();
      }
      await page.getByTestId(t).click();
      await shot(page, review, `${tag}-${t}`);
    }
  }
  for (const tab of ['summary', 'batches', 'moves']) {
    const page = await open('warehouses', 1280, { mode: 'dark', params: `&id=depan&tab=${tab}` });
    await shot(page, review, `wh-dark-${tab}`);
  }
  for (const [name, params] of [['wh-list-390', ''], ['wh-moves-390', '&id=depan&tab=moves']]) {
    const page = await open('warehouses', 390, { params });
    await shot(page, review, name);
  }
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
