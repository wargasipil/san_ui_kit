---
'@wargasipil/san-ui-kit': minor
---

Restructure the kit into layers, parts and recipes. This changes the API of most components (the kit is 0.x, so this
is a minor bump).

**Layers.** The source is now `src/theme` -> `src/components` -> `src/patterns` -> `src/layouts`, one folder per
component (`X.tsx`, `X.recipe.ts`, `X.stories.tsx`, `index.ts`). A lower layer never imports a higher one; a unit
test enforces it.

**Parts.** Multi-part components are built from parts, like Chakra's own:

- `AppShell` parts replace the `AppShell` props (`appName`, `icon`, `nav`, `activeId`, `onNavigate`, `headerRight`,
  `showThemeSwitch`, `showLanguageSwitch`, `sidebarFooter`); see the standard layout entry for its parts. `NavItem`
  is gone; the menu is a tree passed to `AppShell.Root`.
- `PageHeader.Root`, `.Back`, `.Title`, `.Description`, `.Actions` replace the `PageHeader` props.
- `EmptyState.Root`, `.Indicator`, `.Title`, `.Description`, `.Actions` replace the `EmptyState` props.
- `DataTable.Root` (the standard layout when it has no children), `.Toolbar`, `.Search`, `.Loading`, `.Actions`,
  `.SelectionInfo`, `.DeleteSelected`, `.DeleteAll`, `.Table`, `.Pagination` replace `DataTable`; `useDataTable()`
  gives custom parts the table's state. `initialSort` is now `defaultSort` (with `sort` / `onSortChange`),
  `defaultSelected` / `onSelectionChange(keys)` are now `defaultSelection` / `selection` /
  `onSelectionChange({ selection })`, the page and the search text can be controlled too, `toolbar` and `empty` moved
  to parts.

**Prop rules.** `size` is `sm` / `md` / `lg` everywhere, Chakra style props and `ref` pass through to the root,
controlled values are `value` / `defaultValue` / `onValueChange` (details objects, as in Chakra). `ConfirmDialog`
takes `open` / `defaultOpen` / `onOpenChange({ open })` and `description` instead of `message`. `ThemeSwitch` and
`LanguageSwitch` take `value` / `onValueChange` to be controlled. Every component with built-in texts takes a
`translations` prop; the new kit text `confirm.close` names the dialog's close button.

**Recipes.** Every component's looks are a recipe registered in the kit's system under a `san*` key (`slotRecipes`,
`recipes`); an app restyles a component by registering a recipe under the same key. New exports: `slotRecipes`,
`recipes`, `tokensConfig`, `useSlotStyles`, `useRecipeStyles`, `useTexts`, the `*Texts` maps and `*Translations`
types.

**Entries.** New entry `@wargasipil/san-ui-kit/theme` with the colours, contrast helpers and colour mode functions,
without React or Chakra.

**Tooling.** Changesets (CI checks a pull request has one), an export list in `etc/exports.txt` checked by
`npm run exports:check`, and the per-component checklist `npm run check:components`, both run in CI.
