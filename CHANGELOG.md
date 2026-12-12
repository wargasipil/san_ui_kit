# Changelog

All notable changes to this package are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

First version, not published to npm yet (beta).

### Added

Theme and provider:

- Chakra UI v3 system (`system`, `config`): indigo `brand` palette with semantic slots for `colorPalette="brand"`,
  zinc neutrals replacing `gray`, page tokens `page`, `surface`, `ink`, `ink.muted`, `border`, chart colours
  `chart.1` … `chart.8`, light and dark values, the system font.
- Dark-mode `brand.solid` of `#5f60ef`, so white text on it passes WCAG AA (4.77:1).
- Raw colour data for non-Chakra code: `brand`, `gray`, `surfaces`, `brandSemantic`, `chart`, `chartColors(mode)`,
  `statusPalette`, `fonts`; contrast helpers `contrastRatio`, `luminance`, `parseHex`.
- `SanProvider`: Chakra, colour mode (light, dark, system, kept in `localStorage`, controlled or not), language
  (English, Indonesian), the toaster and the confirm host.
- Colour mode helpers: `useColorMode`, `useColorModeValue`, `colorModeScript` (no flash before the first paint),
  `initColorMode`, `applyColorMode`, `resolveColorMode`.
- i18n: `useT` (`t`, `n` with `_one` plurals), `defineMessages` (type-checked en/id pairs), `mergeMessages`,
  `translate`, `kitMessages`.

Components:

- `AppShell`: header, sidebar navigation (a drawer on narrow screens), theme and language switches.
- `ThemeSwitch`, `LanguageSwitch`.
- `notify()` and `toast` (Chakra's toaster).
- `StatusBadge`: passed, failed, running (pulsing), warning, pending, skipped, info.
- `EmptyState`, `PageHeader`, `CodeBlock` (copy button), `Stat` (trend with good/bad direction).
- `ConfirmDialog` and the promise form `confirm()`, with async confirm that stays open on errors.
- `DataTable`: sort on every column, search, pages of about 40 rows, selection with select-all on the page, bulk
  delete and delete all (both ask first, one callback each), loading and empty states.
- `useSort` and `SortHeader` for custom tables; the pure table helpers (`sortRows`, `filterRows`, `paginate`, …).

Documentation and tooling:

- Storybook with every component state, a light/dark and en/id toolbar, the accessibility addon, and every story run
  as a Vitest browser test in light and dark mode.
- Docs site in `docs/` (Vite + React + MDX + Shiki): getting started, colours and tokens, typography, i18n and a page
  per component, each example rendered live next to its source; the site itself uses the kit.
- `docs/design.md` with the design decisions.
- Unit tests for the table logic, colour contrast, i18n dictionaries and the docs pages.
- CI on GitHub Actions: typecheck, unit tests, library build, Storybook tests, Storybook build, docs build.
- README, CONTRIBUTING, MIT license.
