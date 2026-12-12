// Screenshots of the date and time pickers (docs examples), with Playwright.
//
//   npm run docs:dev -- --host 127.0.0.1 --port 6108     (or docs:build + docs:preview)
//   node tests/screenshots/picker-shots.mjs <out dir> [base url]
//
// Each picker open at 390 px (bottom sheet) and 1280 px (popup), typing with
// its result line and with an error, in light mode (Indonesian) and dark mode
// (English). Every shot fails the run on a page error.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'shots';
const base = process.argv[3] ?? 'http://127.0.0.1:6108/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = [];

async function open(example, { width, mode, lang }) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 800 } });
  page.on('pageerror', (e) => errors.push(`${example} ${width} ${mode}: ${e.message}`));
  await page.goto(`${base}#/frame/${example}?mode=${mode}&lang=${lang}`);
  await page.locator('input[role=combobox]').first().waitFor();
  return page;
}

async function shot(page, name) {
  const file = join(out, `picker-${name}.png`);
  await page.waitForTimeout(450);
  await page.screenshot({ path: file });
  results.push(file);
  await page.close();
}

const pickers = [
  ['date', 'date-picker-basic', 'date-picker'],
  ['time', 'time-picker-basic', 'time-picker'],
  ['datetime', 'date-time-picker-basic', 'date-time-picker'],
  ['range', 'date-range-picker-basic', 'date-range-picker'],
];

for (const [mode, lang] of [
  ['light', 'id'],
  ['dark', 'en'],
]) {
  for (const width of [390, 1280]) {
    for (const [name, example, id] of pickers) {
      const page = await open(example, { width, mode, lang });
      await page.getByTestId(`${id}-open`).click();
      await page.getByTestId(width < 600 ? `${id}-sheet` : `${id}-popup`).waitFor();
      await shot(page, `${name}-${width}-${mode}`);
    }
    // Typing: the result line, then an error that says why (next year's June: the example blocks past days).
    const year = String((new Date().getFullYear() + 1) % 100).padStart(2, '0');
    for (const [suffix, text] of [
      ['typing', `30/6/${year}`],
      ['typing-error', `31/6/${year}`],
    ]) {
      const page = await open('date-picker-basic', { width, mode, lang });
      await page.locator('input[role=combobox]').first().pressSequentially(text);
      await page.getByTestId('picker-line').filter({ hasText: /\S/ }).waitFor();
      await shot(page, `${suffix}-${width}-${mode}`);
    }
  }
}

await browser.close();
for (const r of results) console.log(r);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${results.length} shots, 0 page errors`);
