// Screenshots of the Shop settings and My profile examples, with Playwright.
//
//   node tests/screenshots/k4-settings-shots.mjs <out dir> [base url] [only]
//
// Against a docs server (dev or preview; default http://127.0.0.1:6100/), in
// Indonesian. Shop settings: General at 1280 px (light, dark, and with one
// change so the unsaved bar shows), Backups with the danger card and its
// type-to-confirm question, and at 390 px the list of sections and General
// open. My profile: 1280 px light and dark, the Change password dialog, and
// 390 px. `only` ('settings' or 'profile') takes one example. Every shot
// fails the run on a page error.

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
  await page.waitForTimeout(700);
  return page;
}

async function shot(page, name, { fullPage = true } = {}) {
  const file = join(out, `${name}.png`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: file, fullPage });
  results.push(file);
  await page.close();
}

if (only !== 'profile') {
  for (const mode of ['light', 'dark']) {
    const page = await open('shop-settings', 1280, { mode, params: '&section=general' });
    await page.getByTestId('settings-page').waitFor();
    await shot(page, `k4-set-general-1280-${mode}-id`);
  }
  {
    const page = await open('shop-settings', 1280, { params: '&section=general' });
    await page.getByTestId('sset-low').fill('15');
    await page.getByTestId('settings-unsaved-bar').waitFor();
    await shot(page, 'k4-set-general-dirty-1280-light-id');
  }
  {
    const page = await open('shop-settings', 1280, { params: '&section=backups' });
    await page.getByTestId('sset-restore').waitFor();
    await shot(page, 'k4-set-backups-1280-light-id');
  }
  {
    const page = await open('shop-settings', 1280, { params: '&section=backups' });
    await page.getByTestId('sset-restore').click();
    await page.getByTestId('confirm-type-input').fill('Apotek');
    await shot(page, 'k4-set-restore-confirm-1280-light-id', { fullPage: false });
  }
  {
    const page = await open('shop-settings', 390);
    await page.getByTestId('settings-list').waitFor();
    await shot(page, 'k4-set-list-390-light-id', { fullPage: false });
  }
  {
    const page = await open('shop-settings', 390, { params: '&section=general' });
    await page.getByTestId('settings-back-row').waitFor();
    await page.getByTestId('sset-low').fill('15');
    await page.getByTestId('settings-unsaved-bar').waitFor();
    await shot(page, 'k4-set-general-390-light-id', { fullPage: false });
  }
}

if (only !== 'settings') {
  for (const mode of ['light', 'dark']) {
    const page = await open('profile', 1280, { mode });
    await page.getByTestId('prof-account').waitFor();
    await shot(page, `k4-profile-1280-${mode}-id`);
  }
  {
    const page = await open('profile', 1280);
    await page.getByTestId('prof-password').click();
    await page.getByTestId('prof-current').fill('rahasia-lama');
    await page.getByTestId('prof-new').fill('sehat2026');
    await shot(page, 'k4-profile-password-1280-light-id', { fullPage: false });
  }
  {
    const page = await open('profile', 390, { height: 1200 });
    await page.getByTestId('prof-account').waitFor();
    await shot(page, 'k4-profile-390-light-id', { fullPage: false });
  }
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
