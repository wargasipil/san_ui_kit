/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkImport, importsOf } from '../scripts/imports';

// The layer rule of the kit (see scripts/imports.ts): theme and i18n ->
// components -> patterns -> layouts, and a lower layer never imports a
// higher one. Tests and stories are not library code and are skipped.

const srcDir = fileURLToPath(new URL('.', import.meta.url));

function libraryFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...libraryFiles(p));
    else if (/\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe('checkImport', () => {
  it.each([
    ['components/Stat/Stat.tsx', 'theme/recipe.ts', null],
    ['components/Stat/Stat.tsx', 'i18n/context.tsx', null],
    ['patterns/DataTable/DataTable.tsx', 'components/EmptyState/index.ts', null],
    ['patterns/DataTable/DataTable.tsx', 'patterns/ConfirmDialog/index.ts', null],
    ['layouts/AppShell/AppShell.tsx', 'patterns/PageHeader/index.ts', null],
    ['SanProvider.tsx', 'layouts/AppShell/index.ts', null],
    ['components/Stat/Stat.tsx', 'components/Stat/Stat.recipe.ts', null],
    ['components/Avatar/Avatar.tsx', 'icons', null],
    ['icons/SanIcon.tsx', 'theme/recipe.ts', null],
    ['components/DatePicker/DatePicker.tsx', 'dates/parts/Calendar.tsx', null],
    ['dates/parts/Calendar.tsx', 'i18n/context.tsx', null],
  ])('%s -> %s is allowed', (from, to, want) => {
    expect(checkImport(from, to)).toBe(want);
  });

  it.each([
    ['theme/colors.ts', 'components/Stat/Stat.tsx'],
    ['theme/config.ts', 'system.ts'],
    ['components/Stat/Stat.tsx', 'patterns/DataTable/index.ts'],
    ['components/Stat/Stat.tsx', 'components/StatusBadge/index.ts'],
    ['patterns/PageHeader/PageHeader.tsx', 'layouts/AppShell/index.ts'],
    ['i18n/context.tsx', 'SanProvider.tsx'],
    ['icons/icons.ts', 'components/Avatar/index.ts'],
    ['dates/parts/Calendar.tsx', 'components/DatePicker/index.ts'],
  ])('%s -> %s is refused', (from, to) => {
    expect(checkImport(from, to)).not.toBeNull();
  });

  it('reads every import form', () => {
    const src = [
      "import { a } from './a';",
      "import type { B } from '../b';",
      "export { c } from './c';",
      "export * from './d';",
      "import './side-effect';",
      "const e = import('./e');",
      "import {\n  f,\n  g,\n} from './fg';",
    ].join('\n');
    expect(importsOf(src)).toEqual(['./a', '../b', './c', './d', './side-effect', './e', './fg']);
  });
});

describe('the layers of src/', () => {
  const files = libraryFiles(srcDir);

  it('finds the library files', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it('no file imports a higher layer or another component', () => {
    const problems: string[] = [];
    for (const file of files) {
      const from = relative(srcDir, file).replace(/\\/g, '/');
      for (const spec of importsOf(readFileSync(file, 'utf8'))) {
        if (spec === '@wargasipil/san-ui-kit' || spec.startsWith('@wargasipil/san-ui-kit/')) {
          problems.push(`${from} imports the package itself (${spec}); use a relative path`);
          continue;
        }
        if (!spec.startsWith('.')) continue;
        const to = relative(srcDir, resolve(dirname(file), spec)).replace(/\\/g, '/');
        if (to.startsWith('..')) {
          problems.push(`${from} imports ${spec}, outside src/`);
          continue;
        }
        const why = checkImport(from, to);
        if (why) problems.push(why);
      }
    }
    expect(problems).toEqual([]);
  });
});
