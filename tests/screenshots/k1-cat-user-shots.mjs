// Screenshots of the Categories and Users examples (the docs' Examples menu), with Playwright.
//
//   npm run docs:dev        (or docs:build && docs:preview, served on 127.0.0.1)
//   node tests/screenshots/k1-cat-user-shots.mjs <out dir> [base url]
//
// Each page alone (its #/frame/ route) in Indonesian. Categories: at 1280 px
// the tree list (light and dark), a sub-category's summary, and the add
// dialog with a new sub-category under Obat bebas; at 390 px the tree cards.
// Users: at 1280 px the list, a cashier's Role & access and Password &
// sessions tabs and the add dialog; at 390 px the cards and the access tab;
// plus the add, refuse-taken-email and deactivate flows.
// Every shot fails the run on a page error.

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

// Categories: the tree, light and dark (the first two groups open), and the cards.
await shot(await open('categories', 1280), 'cat-list-1280-light-id');
await shot(await open('categories', 1280, { mode: 'dark' }), 'cat-list-1280-dark-id');
await shot(await open('categories', 390), 'cat-list-390-light-id');

// Categories: a row click opens a sub-category of Obat keras (amber "Perlu resep").
{
  const page = await open('categories', 1280);
  await page.getByText('Antibiotik').first().click();
  await page.getByTestId('panel-summary').waitFor();
  await shot(page, 'cat-detail-1280-light-id');
}

// Categories: Tambah kategori from the header, as a sub-category of Obat bebas.
{
  const page = await open('categories', 1280);
  await page.getByRole('button', { name: 'Tambah kategori' }).first().click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Obat mata');
  await page.getByTestId('category-parent').selectOption('otc');
  await page.locator('[data-testid=form-dialog] input[name=note]').fill('Tetes dan salep mata');
  await page.waitForTimeout(300);
  await shot(page, 'cat-add-1280-light-id');
}
// Add sub-category from a group's "...": the dialog starts with the group
// chosen; saving opens the new page, and the tree shows it under its group.
{
  const page = await open('categories', 1280);
  await page.getByTestId('row-menu-otc').click();
  await page.getByRole('menuitem', { name: 'Tambah sub-kategori' }).click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Obat mata');
  await page.getByTestId('form-dialog-save').click();
  await page.getByTestId('form-dialog').waitFor({ state: 'detached' });
  await page.getByText('Sub-kategori dari Obat bebas').waitFor();
  await page.getByRole('link', { name: 'Kategori' }).first().click();
  await page.locator('[data-testid=data-row]', { hasText: 'Obat mata' }).waitFor();
  await page.close();
}

// Categories: Arsipkan on a category with medicines is refused.
{
  const page = await open('categories', 1280);
  await page.getByTestId('row-menu-otc-pain').click();
  await page.getByRole('menuitem', { name: 'Arsipkan' }).click();
  await page.getByText('Pindahkan dulu 38 obat').waitFor();
  await page.close();
}

// Users: the list (the owner online, one inactive account), light, and the cards.
await shot(await open('users', 1280), 'user-list-1280-light-id');
await shot(await open('users', 390), 'user-list-390-light-id', { full: true });

// Users: a cashier's Role & access tab (the Kasir column tinted) and
// Password & sessions; on a phone the access tab lists her own rights.
await shot(await open('users', 1280, { params: '&id=U-02&tab=access' }), 'user-access-1280-light-id');
await shot(await open('users', 1280, { params: '&id=U-02&tab=sessions' }), 'user-sessions-1280-light-id');
await shot(await open('users', 390, { params: '&id=U-02&tab=access' }), 'user-access-390-light-id', { full: true });

// Users: Tambah pengguna from the header, filled in (invitation on).
{
  const page = await open('users', 1280);
  await page.getByRole('button', { name: 'Tambah pengguna' }).first().click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Nadia Puspita');
  await page.locator('[data-testid=form-dialog] input[name=email]').fill('nadia@apoteksehat.example');
  await page.getByTestId('user-role').selectOption('pharmacist');
  await page.waitForTimeout(300);
  await shot(page, 'user-add-1280-light-id');
}
// Saving opens the new user's page; a taken email is refused first.
{
  const page = await open('users', 1280);
  await page.getByRole('button', { name: 'Tambah pengguna' }).first().click();
  await page.getByTestId('form-dialog').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=name]').fill('Nadia Puspita');
  await page.locator('[data-testid=form-dialog] input[name=email]').fill('TIKA@apoteksehat.example');
  await page.getByTestId('form-dialog-save').click();
  await page.getByText('Email ini sudah dipakai akun lain.').waitFor();
  await page.locator('[data-testid=form-dialog] input[name=email]').fill('nadia@apoteksehat.example');
  await page.getByTestId('form-dialog-save').click();
  await page.getByTestId('form-dialog').waitFor({ state: 'detached' });
  await page.getByText('Kasir · Cabang Melati · nadia@apoteksehat.example').waitFor();
  await page.close();
}
// The owner's row has no Nonaktifkan; a cashier is deactivated after the
// confirm, and the menu then offers Aktifkan.
{
  const page = await open('users', 1280);
  await page.getByTestId('row-menu-U-01').click();
  await page.getByRole('menuitem', { name: 'Atur ulang kata sandi' }).waitFor();
  if ((await page.getByRole('menuitem', { name: 'Nonaktifkan' }).count()) !== 0) errors.push('users: the owner can be deactivated');
  await page.keyboard.press('Escape');
  await page.getByTestId('row-menu-U-03').click();
  await page.getByRole('menuitem', { name: 'Nonaktifkan' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Nonaktifkan' }).click();
  await page.getByText('Galih Saputro dinonaktifkan').waitFor();
  await page.getByTestId('row-menu-U-03').click();
  await page.getByRole('menuitem', { name: 'Aktifkan' }).waitFor();
  await page.close();
}

await browser.close();
for (const f of results) console.log(f);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
