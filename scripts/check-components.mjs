#!/usr/bin/env node
// The per-component checklist, enforced in CI (`npm run check:components`).
// It fails (exit 1) when any component folder under src/components,
// src/patterns or src/layouts misses one of:
//
//   1. files      <Name>.tsx, <Name>.recipe.ts, <Name>.stories.tsx and index.ts
//   2. recipe     <Name>.recipe.ts exports a recipe that src/recipes.ts registers
//   3. export     src/index.ts re-exports the folder, and every name its index.ts
//                 exports is in etc/exports.txt
//   4. story      <Name>.stories.tsx has at least one story
//   5. docs       docs/src/pages/<name-in-kebab-case>.mdx exists and shows a live
//                 <Example> that imports the component from the package
//   6. texts      every kit text key the component uses (in any file of its
//                 folder, parts/ included) is in both src/i18n/en.ts and
//                 src/i18n/id.ts, and a component with texts takes a
//                 `translations` prop to override them
//
// It also applies the file size rule (scripts/file-size.mjs): a source file
// above 250 lines is a warning, above 400 lines a failure, unless
// etc/file-size-allow.json lists it with a reason and an end date.
//
// CONTRIBUTING.md and docs/design.md describe the same list.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportNames } from './exports.mjs';
import { checkFileSizes } from './file-size.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const layers = ['components', 'patterns', 'layouts'];

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// The kit's text keys, read from the dictionaries ('key': 'text', lines).
function dictKeys(file) {
  return new Set([...read(file).matchAll(/^\s*'([\w.]+)':/gm)].map((m) => m[1]));
}

// The names an index.ts exports (export { a, type B } from '...').
function indexExports(text) {
  const names = [];
  for (const m of text.matchAll(/export\s*\{([^}]*)\}\s*from/g)) {
    for (const part of m[1].split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .pop()
        ?.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

// folderFiles lists the files of a component folder, sub-folders (parts/)
// included, relative to it.
function folderFiles(dir, prefix = '') {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (statSync(join(dir, name)).isDirectory()) out.push(...folderFiles(join(dir, name), `${prefix}${name}/`));
    else out.push(`${prefix}${name}`);
  }
  return out;
}

export function checkComponents() {
  const problems = [];
  const en = dictKeys('src/i18n/en.ts');
  const id = dictKeys('src/i18n/id.ts');
  const namespaces = new Set([...en].map((k) => k.split('.')[0]));
  const registry = read('src/recipes.ts');
  const rootIndex = read('src/index.ts');
  const exported = exportNames(read('etc/exports.txt')).get('@wargasipil/san-ui-kit') ?? new Set();
  const examples = join(root, 'docs', 'src', 'examples');
  const folders = [];

  for (const layer of layers) {
    const dir = join(root, 'src', layer);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (statSync(join(dir, name)).isDirectory()) folders.push({ layer, name });
    }
  }

  for (const { layer, name } of folders) {
    const rel = `src/${layer}/${name}`;
    const fail = (what) => problems.push(`${rel}: ${what}`);
    const has = (f) => existsSync(join(root, rel, f));

    // 1. files
    for (const f of [`${name}.tsx`, `${name}.recipe.ts`, `${name}.stories.tsx`, 'index.ts']) {
      if (!has(f)) fail(`missing ${f}`);
    }

    // 2. recipe registered in the system
    if (has(`${name}.recipe.ts`)) {
      const recipeNames = [
        ...read(`${rel}/${name}.recipe.ts`).matchAll(/export const (\w+)\s*=\s*define(?:Slot)?Recipe\(/g),
      ].map((m) => m[1]);
      if (recipeNames.length === 0) fail(`${name}.recipe.ts exports no defineRecipe / defineSlotRecipe`);
      const importPath = `./${layer}/${name}/${name}.recipe`;
      for (const r of recipeNames) {
        const imported = new RegExp(`import \\{[^}]*\\b${r}\\b[^}]*\\} from '${importPath.replace(/[.]/g, '\\.')}'`);
        const registered = new RegExp(`\\bsan\\w+:\\s*${r}\\b`);
        if (!imported.test(registry) || !registered.test(registry)) {
          fail(`recipe ${r} is not registered in src/recipes.ts (import it from '${importPath}', add it under san*)`);
        }
      }
    }

    // 3. exported from the root and listed in etc/exports.txt
    if (!new RegExp(`export (\\*|\\{[^}]*\\}) from '\\./${layer}/${name}'`).test(rootIndex)) {
      fail(`src/index.ts does not re-export './${layer}/${name}'`);
    }
    if (has('index.ts')) {
      const names = indexExports(read(`${rel}/index.ts`));
      if (names.length === 0) fail('index.ts exports nothing');
      for (const n of names) {
        if (!exported.has(n)) fail(`${n} is not in etc/exports.txt (run npm run exports:update)`);
      }
    }

    // 4. at least one story
    if (has(`${name}.stories.tsx`)) {
      const stories = read(`${rel}/${name}.stories.tsx`);
      if (!/export default\s+meta/.test(stories) || !/export const \w+\s*:\s*Story\b/.test(stories)) {
        fail(`${name}.stories.tsx has no story (export default meta and at least one export const X: Story)`);
      }
    }

    // 5. a docs page with a live example of it
    const page = `docs/src/pages/${kebab(name)}.mdx`;
    if (!existsSync(join(root, page))) {
      fail(`missing docs page ${page}`);
    } else {
      const shown = [...read(page).matchAll(/<Example name="([\w-]+)"/g)].map((m) => m[1]);
      const exportedNames = has('index.ts') ? indexExports(read(`${rel}/index.ts`)) : [name];
      const live = shown.some((ex) => {
        const file = join(examples, `${ex}.tsx`);
        if (!existsSync(file)) return false;
        const src = readFileSync(file, 'utf8');
        const kitImport = /import\s*\{([^}]*)\}\s*from\s*'@wargasipil\/san-ui-kit'/.exec(src);
        return kitImport !== null && exportedNames.some((n) => new RegExp(`\\b${n}\\b`).test(kitImport[1]));
      });
      if (!live) fail(`${page} shows no <Example> that imports ${name} from '@wargasipil/san-ui-kit'`);
    }

    // 6. texts in both languages, overridable with `translations`
    let usesTexts = false;
    const files = folderFiles(join(root, rel)).filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f));
    for (const f of files) {
      const src = read(`${rel}/${f}`);
      for (const m of src.matchAll(/'([a-z][\w]*)\.([\w.]+)'/g)) {
        const key = `${m[1]}.${m[2]}`;
        if (!namespaces.has(m[1])) continue;
        usesTexts = true;
        if (!en.has(key)) fail(`${f} uses text key ${key}, missing in src/i18n/en.ts`);
        if (!id.has(key)) fail(`${f} uses text key ${key}, missing in src/i18n/id.ts`);
      }
    }
    if (usesTexts && !files.some((f) => /\btranslations\??:/.test(read(`${rel}/${f}`)))) {
      fail(`${name} uses kit texts but has no translations prop to override them`);
    }
  }

  return { folders, problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { folders, problems: componentProblems } = checkComponents();
  const sizes = checkFileSizes(root);
  for (const w of sizes.warnings) console.warn(`  warn  ${w}`);
  const problems = [...componentProblems, ...sizes.failures];
  if (problems.length > 0) {
    console.error(`check:components: ${problems.length} problem(s) in ${folders.length} component folders`);
    for (const p of problems) console.error(`  - ${p}`);
    console.error('See "Adding a component" in CONTRIBUTING.md.');
    process.exit(1);
  }
  console.log(`check:components: ${folders.length} component folders pass the checklist; file sizes ok`);
  for (const f of folders) console.log(`  ok  src/${f.layer}/${f.name}`);
}
