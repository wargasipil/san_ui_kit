/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { importsOf } from '../../scripts/imports';
import { iconGroups, type IconName, iconNames, icons } from './icons';

// The icon standard: every meaning in the map is a flat Lucide icon at one
// stroke width, the map and its groups agree, and the kit uses no other icon
// set (its own components take their icons from the map).

const srcDir = fileURLToPath(new URL('..', import.meta.url));
const docsDir = fileURLToPath(new URL('../../docs/src', import.meta.url));

function files(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p));
    else if (/\.(tsx?|mdx)$/.test(name)) out.push(p);
  }
  return out;
}

describe('the icon map', () => {
  it('covers the standard meanings', () => {
    const wanted: IconName[] = [
      'home', 'menu', 'search', 'add', 'edit', 'delete', 'close', 'back', 'more', 'settings', 'account',
      'signOut', 'notification', 'themeLight', 'themeDark', 'themeSystem', 'language', 'run', 'stop',
      'refresh', 'retry', 'passed', 'failed', 'warning', 'info', 'running', 'pending', 'filter', 'filters',
      'sortAsc', 'sortDesc', 'download', 'upload', 'copy', 'link', 'openExternal', 'calendar', 'time', 'user', 'users',
      'browser', 'workflow', 'topic', 'connection', 'folder', 'file', 'chart',
    ];
    for (const name of wanted) expect(icons[name], name).toBeDefined();
  });

  it('lists every name in exactly one group', () => {
    expect([...iconNames].sort()).toEqual(Object.keys(icons).sort());
    expect(new Set(iconNames).size).toBe(iconNames.length);
    expect(Object.values(iconGroups).flat().length).toBe(Object.keys(icons).length);
  });

  it.each(iconNames)('%s renders a flat Lucide outline icon at stroke width 2', (name) => {
    const svg = renderToStaticMarkup(createElement(icons[name]));
    expect(svg).toMatch(/^<svg[^>]*\bclass="lucide lucide-/);
    expect(svg).toContain('fill="none"');
    expect(svg).toContain('stroke="currentColor"');
    expect(svg).toContain('stroke-width="2"');
    expect(svg).not.toMatch(/<(linearGradient|radialGradient|image)\b/);
  });

  it('gives different meanings different icons, except the person (account and user)', () => {
    const byIcon = new Map<unknown, IconName[]>();
    for (const name of iconNames) byIcon.set(icons[name], [...(byIcon.get(icons[name]) ?? []), name]);
    const shared = [...byIcon.values()].filter((names) => names.length > 1);
    expect(shared).toEqual([['account', 'user']]);
  });

  it('fails the type check on a misspelt name', () => {
    // @ts-expect-error: 'dellete' is not a meaning in the map.
    expect(icons.dellete).toBeUndefined();
  });
});

describe('no other icon set', () => {
  // Package names of other icon sets; any import of them is refused.
  const others = /^(react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons\/|phosphor-react|@radix-ui\/react-icons|@mui\/icons|@fortawesome\/|react-feather|feather-icons|iconoir|@iconify\/|@chakra-ui\/icons|lucide$|lucide-static|@ant-design\/icons|remixicon|boxicons|material-icons|@material-symbols\/)/;

  it('src/ and the docs import no icon library but lucide-react', () => {
    const problems: string[] = [];
    for (const file of [...files(srcDir), ...files(docsDir)]) {
      for (const spec of importsOf(readFileSync(file, 'utf8'))) {
        if (others.test(spec)) problems.push(`${relative(srcDir, file)} imports ${spec}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('the kit\'s own components take their icons from the map, not from lucide-react', () => {
    const problems: string[] = [];
    for (const file of files(srcDir)) {
      const rel = relative(srcDir, file).replace(/\\/g, '/');
      if (rel.startsWith('icons/') || /\.(test|stories)\.tsx?$/.test(rel)) continue;
      if (importsOf(readFileSync(file, 'utf8')).includes('lucide-react')) problems.push(rel);
    }
    expect(problems).toEqual([]);
  });

  it('no icon in src/ changes the stroke width', () => {
    // Charts are not icons: the sparkline's and the bar chart's lines set their own width.
    const charts = new Set(['components/SummaryTiles/parts/Sparkline.tsx', 'components/BarChart/parts/Plot.tsx']);
    const problems: string[] = [];
    for (const file of files(srcDir)) {
      const rel = relative(srcDir, file).replace(/\\/g, '/');
      if (rel === 'icons/icons.test.ts' || charts.has(rel)) continue;
      const text = readFileSync(file, 'utf8');
      if (/\b(strokeWidth|absoluteStrokeWidth)\b/.test(text)) problems.push(`${rel}: sets a stroke width`);
    }
    expect(problems).toEqual([]);
  });
});
