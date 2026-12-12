// The file size rule of docs/guidelines.md ("Code structure"): a source file
// above WARN_LINES lines is a warning to split it, above FAIL_LINES lines the
// check fails. Tests, stories and data files (the i18n dictionaries) do not
// count. An exception is an entry in etc/file-size-allow.json with a reason
// and an end date (YYYY-MM-DD); after that date the entry no longer helps.
//
// check-components.mjs runs this as part of `npm run check:components`;
// scripts/file-size.test.ts tests the pure part (sizeProblems).

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const WARN_LINES = 250;
export const FAIL_LINES = 400;

// The folders holding the kit's own source.
export const SOURCE_DIRS = ['src', 'docs/src', 'scripts', '.storybook'];

// Data files: long by nature, no logic to split.
export const DATA_FILES = new Set(['src/i18n/en.ts', 'src/i18n/id.ts', 'docs/src/messages.ts', 'docs/src/demoMessages.ts']);

export const ALLOW_FILE = 'etc/file-size-allow.json';

// countsAsSource says whether a path (relative, with /) is held to the rule.
export function countsAsSource(path) {
  if (!/\.(ts|tsx|mts|mjs|js|jsx)$/.test(path)) return false;
  if (/\.(test|stories)\.[mc]?[jt]sx?$/.test(path)) return false;
  if (/\.d\.ts$/.test(path)) return false;
  return !DATA_FILES.has(path);
}

// lineCount counts lines the way an editor shows them (a final newline does
// not start another line).
export function lineCount(text) {
  if (text === '') return 0;
  const lines = text.split(/\r?\n/);
  return lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
}

// parseAllowList validates the allow-list: an array of { file, reason, until }.
// It returns the entries and the problems of malformed ones.
export function parseAllowList(json) {
  const problems = [];
  const entries = [];
  if (!Array.isArray(json)) return { entries, problems: [`${ALLOW_FILE} must be a JSON array`] };
  for (const [i, e] of json.entries()) {
    const where = `${ALLOW_FILE} entry ${i + 1}`;
    if (!e || typeof e.file !== 'string' || e.file === '') problems.push(`${where}: missing "file"`);
    else if (typeof e.reason !== 'string' || e.reason.trim() === '') problems.push(`${where} (${e.file}): missing "reason"`);
    else if (typeof e.until !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.until)) {
      problems.push(`${where} (${e.file}): "until" must be a date YYYY-MM-DD`);
    } else entries.push({ file: e.file, reason: e.reason, until: e.until });
  }
  return { entries, problems };
}

// sizeProblems applies the rule to files ({ path, lines }) with the allow-list
// entries on the day `today` (YYYY-MM-DD). failures make the check fail;
// warnings are printed only.
export function sizeProblems(files, entries, today) {
  const failures = [];
  const warnings = [];
  const allowed = new Map(entries.map((e) => [e.file, e]));
  const seen = new Set();
  for (const { path, lines } of files) {
    if (!countsAsSource(path)) continue;
    seen.add(path);
    const entry = allowed.get(path);
    const active = entry && entry.until >= today;
    if (lines > FAIL_LINES) {
      if (active) warnings.push(`${path}: ${lines} lines, allowed until ${entry.until} (${entry.reason})`);
      else if (entry) failures.push(`${path}: ${lines} lines (over ${FAIL_LINES}); its allow-list entry ended ${entry.until}`);
      else failures.push(`${path}: ${lines} lines (over ${FAIL_LINES}): split it (docs/guidelines.md, Code structure)`);
    } else if (lines > WARN_LINES) {
      warnings.push(`${path}: ${lines} lines (over ${WARN_LINES}): consider splitting it`);
    } else if (entry) {
      warnings.push(`${path}: ${lines} lines, no longer needs its allow-list entry: remove it`);
    }
  }
  for (const e of entries) {
    if (!seen.has(e.file)) warnings.push(`${ALLOW_FILE}: ${e.file} does not exist: remove the entry`);
  }
  return { failures, warnings };
}

// sourceFiles lists every file under the source folders of root.
export function sourceFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === 'dist' || name.startsWith('storybook-static')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else {
        const path = relative(root, full).split('\\').join('/');
        out.push({ path, lines: lineCount(readFileSync(full, 'utf8')) });
      }
    }
  };
  for (const d of SOURCE_DIRS) if (existsSync(join(root, d))) walk(join(root, d));
  return out;
}

// checkFileSizes runs the rule on the kit at root.
export function checkFileSizes(root, today = new Date().toISOString().slice(0, 10)) {
  const allowPath = join(root, ALLOW_FILE);
  const { entries, problems } = existsSync(allowPath)
    ? parseAllowList(JSON.parse(readFileSync(allowPath, 'utf8')))
    : { entries: [], problems: [] };
  const { failures, warnings } = sizeProblems(sourceFiles(root), entries, today);
  return { failures: [...problems, ...failures], warnings };
}
