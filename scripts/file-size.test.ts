/// <reference types="node" />
import { describe, expect, it } from 'vitest';
// @ts-expect-error: a plain .mjs script without type declarations
import { countsAsSource, FAIL_LINES, lineCount, parseAllowList, sizeProblems, WARN_LINES } from './file-size.mjs';

const today = '2026-12-13';
const file = (path: string, lines: number) => ({ path, lines });

describe('file size rule', () => {
  it('counts lines like an editor', () => {
    expect(lineCount('')).toBe(0);
    expect(lineCount('a')).toBe(1);
    expect(lineCount('a\n')).toBe(1);
    expect(lineCount('a\r\nb\r\n')).toBe(2);
    expect(lineCount('a\n\nb')).toBe(3);
  });

  it('skips tests, stories, declarations and data files', () => {
    expect(countsAsSource('src/layouts/AppShell/parts/TopBar.tsx')).toBe(true);
    expect(countsAsSource('scripts/check-components.mjs')).toBe(true);
    expect(countsAsSource('src/layouts/AppShell/AppShell.test.ts')).toBe(false);
    expect(countsAsSource('src/layouts/AppShell/AppShell.stories.tsx')).toBe(false);
    expect(countsAsSource('src/i18n/en.ts')).toBe(false);
    expect(countsAsSource('src/i18n/id.ts')).toBe(false);
    expect(countsAsSource('docs/src/env.d.ts')).toBe(false);
    expect(countsAsSource('docs/src/site.css')).toBe(false);
  });

  it('warns above the warning line and fails above the failing line', () => {
    const { failures, warnings } = sizeProblems(
      [file('src/a.tsx', WARN_LINES), file('src/b.tsx', WARN_LINES + 1), file('src/c.tsx', FAIL_LINES + 1)],
      [],
      today,
    );
    expect(warnings).toEqual([expect.stringContaining('src/b.tsx: 251 lines')]);
    expect(failures).toEqual([expect.stringContaining('src/c.tsx: 401 lines')]);
  });

  it('ignores big tests and stories', () => {
    const { failures, warnings } = sizeProblems([file('src/x.stories.tsx', 900), file('src/x.test.ts', 900)], [], today);
    expect(failures).toEqual([]);
    expect(warnings).toEqual([]);
  });

  it('lets an allow-listed file pass until its end date', () => {
    const entry = { file: 'src/big.tsx', reason: 'split later', until: '2026-12-31' };
    const files = [file('src/big.tsx', 875)];
    const before = sizeProblems(files, [entry], today);
    expect(before.failures).toEqual([]);
    expect(before.warnings).toEqual([expect.stringContaining('allowed until 2026-12-31 (split later)')]);
    expect(sizeProblems(files, [entry], '2026-12-31').failures).toEqual([]);
    const after = sizeProblems(files, [entry], '2027-01-01');
    expect(after.failures).toEqual([expect.stringContaining('its allow-list entry ended 2026-12-31')]);
  });

  it('asks to remove entries that are no longer needed', () => {
    const entries = [
      { file: 'src/small.tsx', reason: 'r', until: '2027-01-01' },
      { file: 'src/gone.tsx', reason: 'r', until: '2027-01-01' },
    ];
    const { failures, warnings } = sizeProblems([file('src/small.tsx', 100)], entries, today);
    expect(failures).toEqual([]);
    expect(warnings).toEqual([
      expect.stringContaining('src/small.tsx: 100 lines, no longer needs'),
      expect.stringContaining('src/gone.tsx does not exist'),
    ]);
  });

  it('needs a reason and an end date per entry', () => {
    expect(parseAllowList({}).problems).toEqual([expect.stringContaining('must be a JSON array')]);
    const { entries, problems } = parseAllowList([
      { file: 'src/a.tsx', reason: 'ok', until: '2027-01-01' },
      { file: 'src/b.tsx', until: '2027-01-01' },
      { file: 'src/c.tsx', reason: 'r', until: 'soon' },
      { reason: 'r', until: '2027-01-01' },
    ]);
    expect(entries.map((e: { file: string }) => e.file)).toEqual(['src/a.tsx']);
    expect(problems).toEqual([
      expect.stringContaining('(src/b.tsx): missing "reason"'),
      expect.stringContaining('(src/c.tsx): "until" must be a date'),
      expect.stringContaining('entry 4: missing "file"'),
    ]);
  });
});
