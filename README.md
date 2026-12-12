# San UI Kit

One theme and brand for a family of tool web frontends, built on [Chakra UI v3](https://chakra-ui.com) and React 19.
Package name: `@wargasipil/san-ui-kit`.

> **Beta, work in progress.** The API can still change, and the package is not published to npm yet. Apps use it
> from this folder until it is called stable.

## What is in it

- **Theme** (`system`): a Chakra system with the indigo `brand` palette (`colorPalette="brand"` works on every
  Chakra component), zinc neutrals as `gray`, page tokens (`page`, `surface`, `ink`, `ink.muted`, `border`), chart
  colours `chart.1` … `chart.8`, light and dark values for all of them, and the system font.
- **SanProvider**: Chakra plus colour mode (light, dark, system; kept in `localStorage`), language (English and
  Indonesian), the toaster for `notify()` and the host for `confirm()`.
- **Components**: `AppShell`, `ThemeSwitch`, `LanguageSwitch`, `notify` / `toast`, `StatusBadge`, `EmptyState`,
  `ConfirmDialog` + `confirm()`, `PageHeader`, `CodeBlock`, `Stat`, `DataTable` (+ `useSort` / `SortHeader` for
  custom tables).
- **i18n**: `useT`, `defineMessages` (typed English and Indonesian texts).

## Docs

Online: **[docs](https://wargasipil.github.io/san_ui_kit/)** and **[Storybook](https://wargasipil.github.io/san_ui_kit/storybook/)**, published from `main` by `.github/workflows/pages.yml`.

- **Docs site** (`docs/`): getting started, colours and tokens, typography, i18n, and one page per component with
  live examples next to their source. Run it with `npm run docs:dev` and open http://127.0.0.1:6100.
- **Storybook** (`stories/`): every state of every component, with controls, a light/dark and en/id toolbar and an
  accessibility check. Run it with `npm run storybook` and open http://127.0.0.1:6006.
- **Design decisions**: [docs/design.md](docs/design.md).

Neither site is hosted yet.

## Install

Until the first npm release, install the kit from its folder, together with its peer dependencies:

```sh
npm install ../path/to/san_ui_kit @chakra-ui/react @emotion/react react react-dom
```

Build the kit once inside its folder (`npm install && npm run build`, which writes `dist/`), and again after pulling
changes. After the npm release:

```sh
npm install @wargasipil/san-ui-kit @chakra-ui/react @emotion/react
```

Peer dependencies: `@chakra-ui/react` ^3, `@emotion/react` ^11, `react` ^19, `react-dom` ^19.

## Quick start

```tsx
import { Button } from '@chakra-ui/react';
import { AppShell, notify, PageHeader, SanProvider } from '@wargasipil/san-ui-kit';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <SanProvider>
    <AppShell appName="My tool" icon={<img src="/icon.svg" alt="" />} nav={[{ id: 'home', label: 'Home' }]} activeId="home">
      <PageHeader
        title="Home"
        actions={
          <Button colorPalette="brand" onClick={() => notify('Saved', 'success')}>
            Save
          </Button>
        }
      />
    </AppShell>
  </SanProvider>,
);
```

To avoid a white flash before a dark page loads, put the output of `colorModeScript()` in a `<script>` in the
`<head>` of `index.html` (the docs site's Getting started page shows a small Vite plugin that does it).

## Development

Needs Node 24. Every server listens on 127.0.0.1 only.

```sh
npm install
npx playwright install chromium   # once, for the browser tests

npm run typecheck          # tsc --noEmit (library, stories, docs)
npm test                   # unit tests: sorting, paging, selection, colour contrast, i18n keys, docs pages
npm run build              # library build into dist/ (.js + .d.ts)

npm run storybook          # Storybook on http://127.0.0.1:6006
npm run test:storybook     # every story as a browser test with its accessibility check, light and dark
npm run build-storybook    # static Storybook into storybook-static/

npm run docs:dev           # docs site on http://127.0.0.1:6100
npm run docs:build         # static docs site into docs/dist/
npm run docs:preview       # serves docs/dist on http://127.0.0.1:6107
```

The Storybook link in the docs site points at http://127.0.0.1:6006; set `VITE_STORYBOOK_URL` when building the docs
to point it at a hosted Storybook.

CI (`.github/workflows/ci.yml`) runs the typecheck, the unit tests, the library build, the Storybook tests, the
Storybook build and the docs build on every push and pull request. Pages (`.github/workflows/pages.yml`) publishes
the docs with Storybook under `storybook/` to GitHub Pages on every push to `main`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for adding a component, and [CHANGELOG.md](CHANGELOG.md) for what changed.

## Layout

| Path | What |
| --- | --- |
| `src/` | The library: `theme/`, `i18n/`, `components/`, `SanProvider.tsx`, `index.ts` (the public API). |
| `stories/` | Storybook stories (also run as browser tests). |
| `.storybook/` | Storybook config: the SanProvider decorator and the theme and language toolbar. |
| `docs/` | The docs site (`src/pages/*.mdx`, `src/examples/*.tsx`) and [design.md](docs/design.md). |

## License

[MIT](LICENSE)
