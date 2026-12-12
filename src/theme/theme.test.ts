/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { importsOf } from '../../scripts/imports';
import * as theme from './index';

// The `@wargasipil/san-ui-kit/theme` entry must stay free of React, Chakra
// and every other package, so code outside React (canvas charts, servers,
// build scripts) can use the colours without loading a UI framework.

const entry = fileURLToPath(new URL('./index.ts', import.meta.url));
const themeDir = dirname(entry);

function resolveFile(from: string, spec: string): string {
  const base = resolve(dirname(from), spec);
  for (const p of [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) if (existsSync(p)) return p;
  throw new Error(`cannot resolve ${spec} from ${from}`);
}

function graph(start: string): { files: Set<string>; packages: Set<string> } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const todo = [start];
  while (todo.length) {
    const file = todo.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    for (const spec of importsOf(readFileSync(file, 'utf8'))) {
      if (spec.startsWith('.')) todo.push(resolveFile(file, spec));
      else packages.add(spec);
    }
  }
  return { files, packages };
}

describe('the /theme entry', () => {
  const { files, packages } = graph(entry);

  it('imports no package at all (no React, no Chakra)', () => {
    expect([...packages]).toEqual([]);
  });

  it('stays inside src/theme', () => {
    for (const f of files) expect(f.startsWith(themeDir), f).toBe(true);
  });

  it('exports the colours and the colour mode helpers', () => {
    expect(theme.brand[600]).toBe('#4f46e5');
    expect(theme.chartColors('dark')).toHaveLength(8);
    expect(theme.colorModeScript()).toContain('localStorage');
    expect(theme.contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });
});
