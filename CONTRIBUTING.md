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
| `npm run typecheck` | `tsc --noEmit` over the library, the stories and the docs site. |
| `npm test` | Unit tests in Node (`src/**/*.test.ts`, `docs/src/**/*.test.ts`). |
| `npm run build` | Library build into `dist/` (one ES module per source file, plus `.d.ts`). |
| `npm run storybook` | Storybook on http://127.0.0.1:6006. |
| `npm run test:storybook` | Every story as a browser test with its accessibility check, in light and dark mode. |
| `npm run build-storybook` | Static Storybook into `storybook-static/`. |
| `npm run docs:dev` | Docs site on http://127.0.0.1:6100. |
| `npm run docs:build` | Static docs site into `docs/dist/`. |
| `npm run docs:preview` | Serves `docs/dist` on http://127.0.0.1:6107. |

CI runs typecheck, unit tests, build, Storybook tests, Storybook build and docs build; run them before a pull
request.

## Adding a component

Each component comes with five things. A pull request missing one of them is not done yet.

1. **Source**: `src/components/<Name>.tsx`, exported (with its props type) from `src/index.ts`. Use the kit's tokens
   (`ink`, `ink.muted`, `surface`, `border`, `brand.*`), never raw colours, so it works in both modes. Use Chakra
   components underneath.
2. **Texts in English and Indonesian**: every visible or spoken text (including `aria-label`s) comes from `useT()`.
   Add the keys to `src/i18n/en.ts` and `src/i18n/id.ts`; a unit test fails when the two differ.
3. **Story**: `stories/<Name>.stories.tsx` with every state worth seeing (empty, loading, error, long text, narrow
   screen). Add a `play` function for behaviour. Every story runs as a test with an accessibility check in light and
   dark mode, so `npm run test:storybook` must stay green.
4. **Docs page**: `docs/src/pages/<slug>.mdx`, added to the list in `docs/src/routes.ts` with its nav title in both
   languages in `docs/src/messages.ts`. Show it with live examples: each is a file in `docs/src/examples/`
   (`<slug>-<what>.tsx`, default export a component, importing the kit as `@wargasipil/san-ui-kit`) and is placed
   on the page with `<Example name="<slug>-<what>" />`. A unit test fails for a page without a file, a file without
   a page, or an example that no page shows. End the page with a props table.
5. **Tests**: put logic that needs no React (sorting, formatting, state rules) in a plain `.ts` file with unit tests
   next to it; test behaviour in the story's `play` function.

Then add a line under **Unreleased** in `CHANGELOG.md`.

## Style

- TypeScript, strict. Single quotes, two-space indent, lines up to about 120 columns, LF line endings. There is no
  formatter config; match the surrounding code.
- Comments explain why, in plain English.
- Design decisions (colours, contrast, behaviour) go in `docs/design.md`.
- Servers and tests listen on 127.0.0.1 only.
