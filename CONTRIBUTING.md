# Contributing

Thanks for helping. This kit is small on purpose: a theme plus the few components every tool frontend ends up
building. Before adding a component, check that Chakra UI does not already have it; a theme change is usually
enough.

## Setup

Needs Node 24.

```sh
npm install
npx playwright install chromium   # once, for the Storybook browser tests
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit` over the library, the stories, the scripts and the docs site. |
| `npm test` | Unit tests in Node (`src/**/*.test.ts`, `docs/src/**/*.test.ts`), including the layer rule. |
| `npm run build` | Library build into `dist/` (one ES module per source file, plus `.d.ts`), both entries. |
| `npm run check:components` | The per-component checklist below; fails on any gap. |
| `npm run exports:check` | Fails when the public API differs from `etc/exports.txt`. |
| `npm run exports:update` | Rewrites `etc/exports.txt` after an intended API change. |
| `npm run changeset` | Adds a changeset (see below). |
| `npm run storybook` | Storybook on http://127.0.0.1:6006. |
| `npm run test:storybook` | Every story as a browser test with its accessibility check, in light and dark mode. |
| `npm run build-storybook` | Static Storybook into `storybook-static/`. |
| `npm run docs:dev` | Docs site on http://127.0.0.1:6100. |
| `npm run docs:build` | Static docs site into `docs/dist/`. |
| `npm run docs:preview` | Serves `docs/dist` on http://127.0.0.1:6107. |

CI runs all of the checks (and, on pull requests, `changeset status`); run them before a pull request.

## How the source is laid out

The source is in layers. Each layer imports only from the ones before it; `src/architecture.test.ts` fails on an
import that goes the other way.

| Layer | Folder | Holds | May import |
| --- | --- | --- | --- |
| Theme | `src/theme` | Tokens, colours, colour mode, contrast, the recipe hooks. | nothing of the kit |
| i18n | `src/i18n` | The English and Indonesian texts, `useT`, `useTexts`. | nothing of the kit |
| Icons | `src/icons` | The icon map (`icons`) and `SanIcon`. | theme |
| Loading | `src/loading` | Loader timing (`useLoadingState`), busy actions, `SanSkeleton`, `LoadingArea`. | theme, i18n |
| Dates | `src/dates` | Typing and showing dates, the standard values, the pickers' shared parts (calendar, time columns, field, popup and sheet). | theme, i18n, icons |
| Components | `src/components` | Single building blocks (StatusBadge, Stat, the pickers, …). | theme, i18n, icons, loading, dates |
| Patterns | `src/patterns` | Pieces that combine components (DataTable, ConfirmDialog, PageHeader). | components and below |
| Layouts | `src/layouts` | Page frames (AppShell). | patterns and below |

A component never imports another component; if it needs one, it is a pattern. Icons come from the map
(`import { icons } from '../../icons'`), never from `lucide-react` directly: a unit test (`src/icons/icons.test.ts`)
fails otherwise. A meaning the map lacks is added to `src/icons/icons.ts` first (see the Icons page of the docs).
A part that shows data takes `loading` and draws its skeleton through `useLoadingState` and `SanSkeleton` (see the
Loading page). The files directly in `src/`
(`index.ts`, `system.ts`, `recipes.ts`, `SanProvider.tsx`) sit above every layer. `src/theme/index.ts` is the
`@wargasipil/san-ui-kit/theme` entry and imports no package at all (`src/theme/theme.test.ts`).

## API rules

- **Parts for multi-part components** (`AppShell.Root`, `AppShell.TopBar`, …), built with Chakra's
  `createSlotRecipeContext`; simple components are one tag (`StatusBadge`, `Stat`, `CodeBlock`).
- **Prop names** follow Chakra: `size` (`sm` / `md` / `lg`), `variant`, `colorPalette`, `disabled`, `loading`.
- **Style props and `ref`** pass through to the root element (`ref` is a plain prop, React 19).
- **Controlled values** are `value` / `defaultValue` / `onValueChange`; other states follow the same pattern
  (`open` / `defaultOpen` / `onOpenChange`, `page` / `defaultPage` / `onPageChange`). Callbacks get a details object
  (`{ value }`), as in Chakra.
- **Texts**: every visible or spoken text (including `aria-label`s) comes from the kit's dictionaries. The component
  declares a `<name>Texts` map (text name to kit key) and reads it with `useTexts(map, translations)`; its
  `translations` prop overrides any of them.
- **Looks only in recipes**: every style lives in `<Name>.recipe.ts` (`defineRecipe` / `defineSlotRecipe`) and is
  registered in `src/recipes.ts` under a key that starts with `san`. The component reads it by key
  (`useSlotStyles`, `useRecipeStyles`, `createSlotRecipeContext({ key })`), so an app can restyle it through its own
  system. Component code holds behaviour and structure; layout-only props (`display`, `textAlign`, a width from a prop)
  are fine. Use the kit's tokens (`ink`, `ink.muted`, `surface`, `border`, `brand.*`), never raw colours.

## Adding a component

1. Pick the layer by the rule above and create `src/<layer>/<Name>/` with:
   - `<Name>.tsx`: the component (and its parts);
   - `<Name>.recipe.ts`: its recipe;
   - `<Name>.stories.tsx`: its stories;
   - `<Name>.test.ts`: unit tests, when it has logic that needs no React (put that logic in a plain `.ts` file);
   - `index.ts`: what the folder exports (named exports only).
2. Register the recipe in `src/recipes.ts` under `san<Name>`.
3. Re-export the folder from `src/index.ts` and run `npm run exports:update`.
4. Add its texts to `src/i18n/en.ts` and `src/i18n/id.ts`.
5. Write the docs page `docs/src/pages/<name-in-kebab-case>.mdx`, list it in `docs/src/routes.ts` with its nav title in
   both languages in `docs/src/messages.ts`, and show it with live examples: each is a file in `docs/src/snippets/`
   (`<slug>-<what>.tsx`, default export a component, importing the kit as `@wargasipil/san-ui-kit`) placed on the
   page with `<Example name="<slug>-<what>" />`. End the page with its parts or props, texts and recipe slots.
6. Add a changeset: `npm run changeset`.

## The component checklist

`npm run check:components` (run in CI) fails unless every folder in `src/components`, `src/patterns` and
`src/layouts` has:

- [ ] `<Name>.tsx`, `<Name>.recipe.ts`, `<Name>.stories.tsx` and `index.ts`;
- [ ] its recipe registered in the kit's system (`src/recipes.ts`);
- [ ] a re-export from `src/index.ts`, with every name of its `index.ts` listed in `etc/exports.txt`;
- [ ] at least one story;
- [ ] a docs page with a live example that imports it from the package;
- [ ] every kit text key it uses in both `en` and `id`, and a `translations` prop when it has texts.

It also checks file sizes (docs/guidelines.md, "Code structure"): a source file above 250 lines is a warning, above
400 lines a failure. Tests, stories and the dictionaries do not count. An exception needs an entry in
`etc/file-size-allow.json` with the file, a reason and an end date (`until`, YYYY-MM-DD); after that date it fails
again.

The rest is checked elsewhere: the layer rule and the recipe keys by unit tests (`src/architecture.test.ts`,
`src/system.test.ts`), every story's accessibility in light and dark mode by `npm run test:storybook`, and the
changeset by CI on pull requests.

## Versions and changesets

The package follows [Semantic Versioning](https://semver.org); what `src/index.ts` and `src/theme/index.ts` export is
the public API, and nothing else is. While the version is 0.x, a breaking change is a minor bump; 1.0.0 marks the
first stable API. Remove a public export only after one version that marks it deprecated.

Every pull request that changes the package adds a changeset (`npm run changeset`): the bump and a summary for the
people who use the kit. `CHANGELOG.md` is written from the changesets at release time (`npx changeset version`).
Publishing is a manual step; no workflow publishes.

## Style

- TypeScript, strict. Single quotes, two-space indent, lines up to about 120 columns, LF line endings. There is no
  formatter config; match the surrounding code.
- Comments explain why, in plain English.
- Design decisions (colours, contrast, behaviour, structure) go in `docs/design.md`.
- Every change follows [docs/guidelines.md](docs/guidelines.md), the rules for the kit and the apps built on it. The
  docs site shows the same file as its Guidelines page; a change to a rule is a change to that file (with a changeset).
- Demo texts in stories and docs examples go through the i18n like an app's: stories read theirs from
  `fixtures/storyMessages.ts`, docs examples from `docs/src/demoMessages.ts`, and each app page example from its own
  `messages.ts`, so the Indonesian pages show no English. The docs tests fail on an English text written in an
  example's code.

## App page examples (the Examples menu)

Each example is a whole page of an example app, built only from the kit's public API, Chakra UI, React and Lucide, as
an app would build it. It lives in `docs/src/examples/<app>/<context>/<page>/` (guidelines section 9, "App page
examples"):

```
docs/src/examples/
  apotek-sehat/                 an app
    shared/                     its app frame, menu, links and data used by several of its pages
    selling/                    a context (the parent in the app's menu)
      orders/                   a page
        OrdersPage.tsx          the one page component (default export)
        messages.ts             its texts, English and Indonesian
        useOrders.ts, ...       its logic and data
        parts/                  its parts, one component per file
  san-tower/
  shared/                       code used by several apps (only when there is some)
```

- The folder names are kebab-case. A page name drops a word the app or the context already says (`reports/dashboard`,
  not `reports/shop-dashboard`). A page imports its own folder, its app's `shared/` and `examples/shared/`, never
  another page's folder.
- Its texts (`messages.ts`, and each app's `shared/messages.ts`) are picked up by the docs site's provider by file name.
- To add a page: create its folder, add the page to `exampleApps` in `docs/src/routes.ts` (a new context or app goes
  there too, with its menu text in both languages in `docs/src/messages.ts`: `examples.app.<app>`,
  `examples.context.<context>`, `page.examples/<app>/<context>/<page>`, and a context's icon in
  `docs/src/exampleMenu.tsx`), and write `docs/src/pages/examples/<app>/<context>/<page>.mdx` ending with
  `<AppExample name="<app>/<context>/<page>" />`.
- The page shows at `#/examples/<app>/<context>/<page>`: live in a frame at 1280 or 390 px (`#/frame/<app>/<context>/<page>`),
  then every file it uses, with paths below `docs/src/examples`. Links between pages of one app go through that app's
  `shared/links.ts`. When a page moves, keep its old address working with a redirect in `docs/src/routes.ts`.
- If a page needs a piece the kit does not export, add it to the kit first instead of building it inside the example.

`docs/src/appTemplates.test.ts` checks that every page is listed and in its folder, renders in both languages, imports
only what an app has and writes no English text in its code; `docs/src/site.test.ts` checks the links between docs
pages and that every old address still leads to its page; `tests/screenshots/examples-shots.mjs` takes their
screenshots.
- Servers and tests listen on 127.0.0.1 only.
