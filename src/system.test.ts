/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { recipes, slotRecipes } from './recipes';
import { system } from './system';

// Every recipe key a component reads must be registered in the kit's system,
// and every registered recipe must be read by some component; otherwise a
// component would render unstyled, or an app would restyle a key nothing uses.

const srcDir = fileURLToPath(new URL('.', import.meta.url));

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...sources(p));
    else if (/\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

// The ways a component reads a recipe by key.
const keyRe = /(?:useSlotStyles|useRecipeStyles)(?:<[^>]*>)?\(\s*'([^']+)'|createSlotRecipeContext\(\{\s*key:\s*'([^']+)'/g;

const used = new Map<string, string[]>();
for (const file of sources(srcDir)) {
  for (const m of readFileSync(file, 'utf8').matchAll(keyRe)) {
    const key = m[1] ?? m[2];
    used.set(key, [...(used.get(key) ?? []), relative(srcDir, file).replace(/\\/g, '/')]);
  }
}

describe('recipes in the system', () => {
  const registered = [...Object.keys(slotRecipes), ...Object.keys(recipes)];

  it('every key starts with san, so no Chakra recipe is replaced', () => {
    for (const key of registered) expect(key, key).toMatch(/^san[A-Z]/);
  });

  it('every registered recipe is in the system', () => {
    for (const key of Object.keys(slotRecipes)) expect(system.isSlotRecipe(key), key).toBe(true);
    for (const key of Object.keys(recipes)) expect(system.isRecipe(key), key).toBe(true);
  });

  it('every key a component reads is registered', () => {
    expect(used.size).toBeGreaterThan(5);
    for (const [key, files] of used) expect(registered, `${key} (read in ${files.join(', ')})`).toContain(key);
  });

  it('every registered recipe is read by a component', () => {
    for (const key of registered) expect(used.has(key), key).toBe(true);
  });

  it('a slot recipe gives styles for its slots', () => {
    const styles = system.getSlotRecipeFn('sanStatusBadge')({ quiet: true } as never);
    expect(styles.dot).toMatchObject({ '@layer recipes': { background: 'var(--chakra-colors-gray-500)' } });
  });
});
