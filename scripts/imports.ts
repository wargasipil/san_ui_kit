// Import parsing and the layer rule, shared by the unit tests
// (src/architecture.test.ts, src/theme/theme.test.ts).
//
// The layers of the kit: theme, i18n, icons, loading and dates -> components -> patterns ->
// layouts, and a lower layer never imports a higher one. Components use only
// the theme and the icons (no other component); patterns combine components; layouts
// arrange pages. Files directly in src/ (index.ts, system.ts, recipes.ts,
// SanProvider.tsx) sit above every layer.

const ranks: Record<string, number> = {
  theme: 0,
  i18n: 0,
  icons: 0,
  loading: 0,
  dates: 0,
  components: 1,
  patterns: 2,
  layouts: 3,
};
const TOP = 4;

// layerOf gives the rank of a path relative to src/ ("components/Stat/Stat.tsx",
// or a layer folder itself, "icons", imported through its index.ts).
export function layerOf(rel: string): number {
  const parts = rel.split(/[\\/]/);
  return parts.length === 1 && !(parts[0] in ranks) ? TOP : (ranks[parts[0]] ?? TOP);
}

// folderOf is the component folder of a path ("components/Stat").
function folderOf(rel: string): string {
  return rel.split(/[\\/]/).slice(0, 2).join('/');
}

// checkImport says why an import from one file to another breaks the rule,
// or null when it is allowed. Both paths are relative to src/.
export function checkImport(from: string, to: string): string | null {
  const a = layerOf(from);
  const b = layerOf(to);
  if (b > a) return `${from} imports ${to}: a lower layer must not import a higher one`;
  if (b === a && a === ranks.components && folderOf(from) !== folderOf(to)) {
    return `${from} imports ${to}: a component uses only the theme, not another component`;
  }
  return null;
}

const importRe = /(?:^|\n)\s*(?:import|export)\s(?:[^'";]*?\sfrom\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

// importsOf lists the module specifiers a source file imports or re-exports.
export function importsOf(source: string): string[] {
  return [...source.matchAll(importRe)].map((m) => m[1] ?? m[2]);
}
