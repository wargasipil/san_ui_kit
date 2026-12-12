---
'@wargasipil/san-ui-kit': minor
---

Add the icon standard: `icons`, a map of one flat Lucide icon per meaning, and `SanIcon`.

- `icons` maps each meaning to its Lucide icon (`icons.run`, `icons.delete`, `icons.notification`, `icons.passed`,
  …), typed so a misspelt name fails the type check. `iconGroups` and `iconNames` list the names; `IconName`,
  `IconGroup` and `LucideIcon` are the types.
- `SanIcon` draws a map icon (`name`) or any Lucide icon (`icon`) through Chakra's `Icon` at the kit's sizes (`sm`
  16 px, `md` 20 px, `lg` 24 px, `inherit` 1em), in the text colour unless a token is given, hidden from screen
  readers unless it has a `label`. Its looks are the new `sanIcon` recipe.
- Every kit component now takes its icons from the map. Visible changes: the table's sort marks are arrows (as in the
  phone's sort menu) instead of chevrons, and the `pending` status icon is a dashed circle instead of a clock.
- `DataTable` is split into one file per part (`DataTable/parts/`); its public API is unchanged.
- A new Icons page in the docs (the flat style rule, the searchable map, using icons outside the map, proposing a new
  entry) and a Foundations/Icons story.
