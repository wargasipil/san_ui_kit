# San UI Kit

One theme and brand for a family of tool web frontends, built on [Chakra UI v3](https://chakra-ui.com) and React 19.
Package name: `@wargasipil/san-ui-kit`.

> **Beta, work in progress.** The API can still change (the version stays 0.x until it is called stable), and the
> package is not published to npm yet. Apps use it from this folder until then.

## What is in it

- **Theme** (`system`, `config`): a Chakra system with the indigo `brand` palette (`colorPalette="brand"` works on
  every Chakra component), zinc neutrals as `gray`, page tokens (`page`, `surface`, `ink`, `ink.muted`, `border`),
  chart colours `chart.1` … `chart.8`, light and dark values for all of them, the system font, and the recipe of every
  kit component.
- **`@wargasipil/san-ui-kit/theme`**: the colours, contrast helpers and colour mode functions without React or Chakra,
  for canvas charts, servers and build scripts.
- **SanProvider**: Chakra plus colour mode (light, dark, system; kept in `localStorage`), language (English and
  Indonesian), the toaster for `notify()` and the host for `confirm()`.
- **Icons**: `icons`, the meaning map (one flat Lucide icon per meaning: `icons.run`, `icons.delete`, …), and
  `SanIcon` to size and colour one through Chakra's `Icon`.
- **Loading**: the loading rules built in: skeletons (`loading` on the parts that show data, `SanSkeleton` and
  `LoadingArea` for app pages), `useLoadingState` (no loader under 0.3 s, at least 0.4 s once shown, a slow line
  after 10 s, failed after 30 s), `withTimeout`, `useBusyAction` and `useFormBusy`.
- **Components** (use only the theme and the icons): `StatusBadge`, `EmptyState`, `CodeBlock`, `Stat`, `ThemeSwitch`,
  `LanguageSwitch`, `Avatar`, `BackButton`, `SearchInput`, `MoneyInput` (an amount with "Rp", grouped as you type;
  `formatMoney` shows amounts the same way), `CountBadge`, `BusyButton`, `notify` / `toast`
  (`notify.loadError` / `notify.failed`: error toasts with "Try again", the code and the time), and the sign-in
  parts `FormAlert`, `PasswordInput` (show/hide, strength bar, rule checklist), `CodeInput` (one box per digit),
  `ResendCode`, `StepBar` and `TermsCheckbox`, and the date and time pickers `DatePicker`, `TimePicker`,
  `DateTimePicker` and `DateRangePicker` (a popup on desktop, a bottom sheet on phones, typing day first), and the
  detail page parts `WarningBar` (what needs action, most urgent first), `SummaryTiles` (2 to 4 answer tiles, with
  a sparkline) and `FactList` (label and value rows).
- **Dates**: the helpers behind the pickers: `formatDate` ("Fri, 18 Dec 2026"), `formatRange`, `parseDateText`
  (day-first typing) and the standard values an app sends to its server (`isoDate`, `isoDateTime`).
- **Patterns** (combine components): `PageHeader`, `ConfirmDialog` + `confirm()`, `DataTable` (cards on phones,
  group heading rows, tree rows; `useSort` / `SortHeader` for custom tables), notifications (`NotificationBell`, `NotificationPanel`,
  `NotificationsPage`), the account (`AccountMenu`, `AccountPage`), `SanForm` (locks itself while it submits),
  `FormDialog` (a small form in a dialog, full screen on phones), `FormPage` (a big form on its own page: sections
  listed on the left with their errors, a save bar stuck to the bottom) and `JobDialog` (the blocking window of a long
  job), `GoogleSignIn` (Google's own button, optional per app) and
  `GoogleNewcomer` ("Complete your account" for a new Google account), and the financial statements: `Statement`
  (balance sheet, profit and loss, cash flow, changes in equity: brackets for negatives, foldable groups, the change
  column, the balance check, a paper copy to print as PDF, Excel rows with formulas) and `StatementHeader` (the
  period as a day, week, month or year, compare, Final, Download PDF).
- **Layouts** (arrange pages): `AppShell`, the standard desktop and phone layout: a sidebar that collapses to icons
  and a thin top bar on desktop; a three-item bottom bar (current page, menu, account) and a menu drawer with search
  on phones; one menu tree for both. `AuthLayout`, the frame of the sign-in pages (login, register, forgot
  password): a centred card on desktop, full width on phones, no app shell. `DetailPage`, the page of one thing: a
  header across the top, grouped vertical tabs in the rail style (scrolling chips on phones), a one-line header while
  scrolling and a warning bar on every tab.
- **i18n**: `useT`, `defineMessages` (typed English and Indonesian texts).

Multi-part components are built from parts, like Chakra's own (`AppShell.Root`, `AppShell.TopBar`, …); every
component's looks are a recipe an app can replace through its own system; every text has a `translations` override.

## Docs

Online: **[docs](https://wargasipil.github.io/san_ui_kit/)** and **[Storybook](https://wargasipil.github.io/san_ui_kit/storybook/)**, published from `main` by `.github/workflows/pages.yml`.

- **Docs site** (`docs/`): getting started, colours and tokens, typography, i18n, theming, and one page per component
  with live examples next to their source. Run it with `npm run docs:dev` and open http://127.0.0.1:6100.
- **Guidelines and rules**: [docs/guidelines.md](docs/guidelines.md), what every app built on the kit follows (also the
  Guidelines page of the docs site, rendered from the same file).
- **Examples**: whole app pages built only from the kit's public API (a list, a detail page, a product detail, financial
  statements, a settings form, a dashboard, an empty first run, a sign-in page), live at desktop and phone width with all their files, as templates
  to start an app page from. They are the Examples menu of the docs site, grouped by app and context; the files are in
  `docs/src/examples/<app>/<context>/<page>/`.
- **Storybook** (stories next to each component): every state of every component, with controls, a light/dark and
  en/id toolbar and an accessibility check. Run it with `npm run storybook` and open http://127.0.0.1:6006.
- **Design decisions**: [docs/design.md](docs/design.md).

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
import { AppShell, icons, type MenuTree, notify, PageHeader, SanProvider } from '@wargasipil/san-ui-kit';
import { SaveIcon } from 'lucide-react';
import { createRoot } from 'react-dom/client';

// One menu tree for the desktop sidebar and the phone's menu drawer.
const menu: MenuTree = [
  { value: 'home', label: 'Home', icon: <icons.home />, href: '/' },
  { value: 'settings', label: 'Settings', icon: <icons.settings />, href: '/settings' },
];

createRoot(document.getElementById('root')!).render(
  <SanProvider>
    <AppShell.Root menu={menu} defaultValue="home">
      <AppShell.TopBar brand={<AppShell.Brand icon={<img src="/icon.svg" alt="" />}>My tool</AppShell.Brand>} />
      <AppShell.Sidebar />
      <AppShell.Main>
        <AppShell.Page>
          <PageHeader.Root>
            <PageHeader.Title>Home</PageHeader.Title>
            <PageHeader.Actions>
              <AppShell.PageActions
                main={{ value: 'save', label: 'Save', icon: <SaveIcon />, onSelect: () => notify('Saved', 'success') }}
              />
            </PageHeader.Actions>
          </PageHeader.Root>
        </AppShell.Page>
      </AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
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

npm run typecheck          # tsc --noEmit (library, stories, scripts, docs)
npm test                   # unit tests: table logic, colour contrast, i18n keys, layers, recipes, /theme entry, docs pages
npm run build              # library build into dist/ (.js + .d.ts), entries index and theme/index
npm run check:components   # the per-component checklist (fails on a gap)
npm run exports:check      # the public API matches etc/exports.txt (exports:update rewrites it)
npm run changeset          # describe a change for the changelog

npm run storybook          # Storybook on http://127.0.0.1:6006
npm run test:storybook     # every story as a browser test with its accessibility check, light and dark
npm run build-storybook    # static Storybook into storybook-static/

npm run docs:dev           # docs site on http://127.0.0.1:6100
npm run docs:build         # static docs site into docs/dist/
npm run docs:preview       # serves docs/dist on http://127.0.0.1:6107
```

The Storybook link in the docs site points at http://127.0.0.1:6006; set `VITE_STORYBOOK_URL` when building the docs
to point it at a hosted Storybook.

CI (`.github/workflows/ci.yml`) runs the typecheck, the unit tests, the export check, the component checklist, the
library build, the Storybook tests, the Storybook build and the docs build on every push and pull request, and on
pull requests also `changeset status`, which fails a change without a changeset. Pages
(`.github/workflows/pages.yml`) publishes the docs with Storybook under `storybook/` to GitHub Pages on every push to
`main`. No workflow publishes to npm.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the layers, the API rules and adding a component, and
[CHANGELOG.md](CHANGELOG.md) for what changed.

## Layout

| Path | What |
| --- | --- |
| `src/theme/` | Tokens, colours, colour mode, contrast, recipe hooks; `index.ts` is the `/theme` entry. |
| `src/i18n/` | The English and Indonesian texts and the translate hooks. |
| `src/icons/` | The icon map (`icons.ts`) and `SanIcon`. |
| `src/loading/` | The loader timing, busy actions, `SanSkeleton`, `LoadingArea`, `withTimeout`. |
| `src/components/<Name>/` | Components: `<Name>.tsx`, `<Name>.recipe.ts`, `<Name>.stories.tsx`, `index.ts`. |
| `src/patterns/<Name>/` | Patterns, laid out the same way. |
| `src/layouts/<Name>/` | Layouts, laid out the same way. |
| `src/recipes.ts`, `src/system.ts` | Every recipe under its `san*` key, and the Chakra system built from them. |
| `src/index.ts` | The public API of the root entry. |
| `etc/exports.txt` | Every public export, checked in CI. |
| `scripts/` | The component checklist, the export guard and the import parser the layer test uses. |
| `fixtures/` | Sample data shared by the stories (and a stand-in for Google's sign-in script). |
| `tests/screenshots/` | Screenshot scripts (sign-in pages, pickers, the app page examples) and a stand-in for Google's script. |
| `.storybook/` | Storybook config: the SanProvider decorator and the theme and language toolbar. |
| `.changeset/` | Pending changesets and their config. |
| `docs/` | The docs site (`src/pages/**/*.mdx`, the small examples in `src/snippets/*.tsx`, the app page examples in `src/examples/<app>/<context>/<page>/`), [guidelines.md](docs/guidelines.md) and [design.md](docs/design.md). |

## License

[MIT](LICENSE)
