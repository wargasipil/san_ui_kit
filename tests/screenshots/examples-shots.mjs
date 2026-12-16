// Screenshots of the app page examples (the docs' Examples menu), with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/examples-shots.mjs <out dir> [base url]
//
// Each page is shot alone (its #/frame/ route) at 1280 and 390 px, plus a few
// states (a search with no match, the validation messages, the unsaved-changes
// guard, the delete confirm) and the docs pages themselves. Every shot fails
// the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];
const names = ['runs-list', 'run-detail', 'settings-form', 'dashboard', 'first-run', 'sign-in'];

async function open(hash, { width, height }) {
  const page = await browser.newPage({ viewport: { width, height: height ?? (width < 600 ? 844 : 800) } });
  page.on('pageerror', (e) => errors.push(`${hash} ${width}: ${e.message}`));
  await page.goto(`${base}${hash}`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(900); // the list's fake request (700 ms) and the skeleton's minimum time
  return page;
}

const frame = (name, width, { mode = 'light', lang = 'en' } = {}) =>
  open(`#/frame/${name}?mode=${mode}&lang=${lang}`, { width });

async function shot(page, name, { fullPage = false } = {}) {
  const file = join(out, `examples-${name}.png`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: file, fullPage });
  results.push(file);
  await page.close();
}

// Every page at desktop and phone width, light mode (desktop in English, phone in Indonesian).
for (const name of names) {
  await shot(await frame(name, 1280), `${name}-1280-light`);
  await shot(await frame(name, 390, { lang: 'id' }), `${name}-390-light-id`);
}

// The list page in dark mode.
await shot(await frame('runs-list', 1280, { mode: 'dark' }), 'runs-list-1280-dark');
await shot(await frame('runs-list', 390, { mode: 'dark', lang: 'id' }), 'runs-list-390-dark-id');

// The list: a search that matches nothing.
{
  const page = await frame('runs-list', 1280);
  await page.getByTestId('table-search').fill('zzz');
  await page.getByText('Nothing matches').waitFor();
  await shot(page, 'runs-list-no-match-1280-light');
}

// The detail page: the delete confirm.
{
  const page = await frame('run-detail', 1280);
  await page.getByRole('button', { name: /more/i }).first().click();
  await page.getByRole('menuitem', { name: 'Delete run' }).click();
  await page.getByRole('alertdialog').waitFor();
  await shot(page, 'run-detail-confirm-1280-light');
}

// The settings form: validation messages after Save, then the unsaved-changes guard.
{
  const page = await frame('settings-form', 390, { lang: 'id' });
  await page.getByLabel('Nama tower').fill('');
  await page.getByLabel('Alamat server').fill('http://example.com');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.getByRole('alert').first().waitFor();
  await shot(page, 'settings-form-errors-390-light-id');
}
{
  const page = await frame('settings-form', 1280);
  await page.getByLabel('Tower name').fill('Tower at home');
  await page.getByText('Home', { exact: true }).first().click();
  await page.getByRole('alertdialog').waitFor();
  await shot(page, 'settings-form-leave-guard-1280-light');
}

// The docs pages: an Examples page (preview toggle and files) and the Guidelines.
{
  const page = await open('#/examples/san-tower/runs/list', { width: 1280, height: 1500 });
  await page.getByTestId('frame-san-tower/runs/list-desktop').waitFor();
  await page.waitForTimeout(1200);
  await shot(page, 'docs-page-desktop-1280-light');
}
{
  const page = await open('#/examples/san-tower/runs/list', { width: 1280, height: 1700 });
  await page.getByTestId('view-phone').click();
  await page.getByTestId('frame-san-tower/runs/list-phone').waitFor();
  await page.waitForTimeout(1500);
  await shot(page, 'docs-page-phone-1280-light');
}
{
  const page = await open('#/guidelines', { width: 1280, height: 1100 });
  await page.getByRole('navigation', { name: 'Sections' }).waitFor();
  await shot(page, 'docs-guidelines-1280-light');
}
{
  const page = await open('#/guidelines#5-layout', { width: 1280, height: 900 });
  await page.waitForTimeout(500);
  await shot(page, 'docs-guidelines-section-link-1280-light');
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(`page errors:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`${results.length} shots, 0 page errors`);
