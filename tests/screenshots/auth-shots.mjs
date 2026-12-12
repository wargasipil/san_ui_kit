// Screenshots of the sign-in pages (docs examples), with Playwright.
//
//   npm run docs:build && npm run docs:preview      (serves docs/dist on 127.0.0.1:6107)
//   node tests/screenshots/auth-shots.mjs <out dir> [base url]
//
// Google's script is routed to tests/screenshots/gsi-stub.js (or blocked, for
// the pages without Google), so nothing calls Google. Every shot fails the
// run on a page error.

import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6107/';
const stub = readFileSync(fileURLToPath(new URL('./gsi-stub.js', import.meta.url)), 'utf8');
const GSI = 'https://accounts.google.com/gsi/client';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(example, { width, mode = 'light', lang = 'id', google = 'stub' }) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 } });
  page.on('pageerror', (e) => errors.push(`${example} ${width} ${mode}: ${e.message}`));
  await page.route(GSI, (route) =>
    google === 'stub' ? route.fulfill({ contentType: 'text/javascript', body: stub }) : route.abort('blockedbyclient'),
  );
  await page.goto(`${base}#/frame/${example}?mode=${mode}&lang=${lang}`);
  await page.getByTestId('auth-layout').waitFor();
  if (google === 'stub' && (await page.getByTestId('google-sign-in').count()) > 0) {
    await page.getByTestId('google-button').locator('button').waitFor();
  }
  if (google === 'blocked') await page.waitForFunction(() => !document.querySelector('[data-testid=google-sign-in]'));
  return page;
}

async function shot(page, name) {
  const file = join(out, `auth-${name}.png`);
  await page.waitForTimeout(250);
  await page.screenshot({ path: file, fullPage: true });
  results.push(file);
  await page.close();
}

for (const width of [390, 1280]) {
  // Login without Google (no client ID, or Google's script blocked).
  await shot(await open('auth-login', { width, google: 'blocked' }), `login-${width}-light`);

  // Login with a wrong password: the alert, the marked field, the focus on it.
  {
    const page = await open('auth-login', { width, google: 'blocked' });
    await page.getByLabel('Kata sandi', { exact: true }).fill('salah123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.getByRole('alert').waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('name') === 'password');
    await shot(page, `login-error-${width}-light`);
  }

  // Login with Google's button (the stub) under the main button.
  await shot(await open('auth-login', { width }), `login-google-${width}-light`);
  await shot(await open('auth-login', { width, mode: 'dark' }), `login-google-${width}-dark`);

  // Complete your account (Google newcomer).
  await shot(await open('auth-google-newcomer', { width }), `google-newcomer-${width}-light`);

  // Register with a password being typed (fair, two of three rules) and the terms ticked.
  {
    const page = await open('auth-register', { width });
    await page.getByLabel('Nama', { exact: true }).fill('Santoso Heri');
    await page.getByLabel('Email', { exact: true }).fill('san@getresolved.id');
    await page.getByLabel('Kata sandi', { exact: true }).fill('kopipagi1');
    await page.getByRole('checkbox').check({ force: true });
    await shot(page, `register-${width}-light`);
  }

  // Forgot password: the three steps.
  {
    const page = await open('auth-forgot-password', { width });
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(out, `auth-forgot-1-${width}-light.png`), fullPage: true });
    results.push(join(out, `auth-forgot-1-${width}-light.png`));
    await page.getByRole('button', { name: 'Kirim kode' }).click();
    await page.getByRole('heading', { name: 'Cek email kamu' }).waitFor();
    await page.getByLabel('Angka 1 dari 6').click();
    await page.keyboard.type('482');
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(out, `auth-forgot-2-${width}-light.png`), fullPage: true });
    results.push(join(out, `auth-forgot-2-${width}-light.png`));
    await page.keyboard.type('915');
    await page.getByRole('button', { name: 'Lanjut' }).click();
    await page.getByRole('heading', { name: 'Kata sandi baru' }).waitFor();
    await page.getByLabel('Kata sandi baru', { exact: true }).fill('Kopi-Pagi-26');
    await page.getByLabel('Ulangi kata sandi', { exact: true }).fill('Kopi-Pagi-26');
    await shot(page, `forgot-3-${width}-light`);
  }
}

// English and dark, once each on a phone.
await shot(await open('auth-register', { width: 390, mode: 'dark', lang: 'en' }), 'register-390-dark-en');
await shot(await open('auth-forgot-password', { width: 390, lang: 'en' }), 'forgot-1-390-light-en');

await browser.close();
console.log(results.join('\n'));
if (errors.length) {
  console.error('page errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`${results.length} shots, 0 page errors`);
