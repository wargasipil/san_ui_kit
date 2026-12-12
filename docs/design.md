# Design decisions

Why the kit looks and works the way it does. Each section names the decision, the reason, and what it rules out.
The values themselves live in `src/theme/colors.ts`; the [docs site](../README.md#docs) shows them rendered.

## Built on Chakra UI v3

The kit is a Chakra UI v3 system (`createSystem(defaultConfig, config)`) plus a few components on top. Apps keep
using Chakra's own components, which pick up the theme without any change. Chakra, Emotion and React are peer
dependencies, so an app has exactly one copy of each.

Apps that do not use Chakra (plain CSS, Tailwind) can only adopt the kit by moving to Chakra; the kit does not ship a
separate CSS-variables build.

## Brand colour: indigo

`brand` is indigo (`#4f46e5` in light mode, `#818cf8` as foreground in dark mode), a full 50 … 950 scale plus the
semantic slots Chakra's `colorPalette` reads (`solid`, `contrast`, `fg`, `muted`, `subtle`, `emphasized`,
`focusRing`). Chakra v3 has no indigo palette, so the kit defines it.

Indigo was chosen because it collides with none of the status colours:

- blue is Chakra's default accent and also means "running" and "info";
- green and teal read as "passed";
- orange reads as "warning";
- red means "failed".

A brand-coloured button therefore never looks like a status.

## Dark-mode solid: `#5f60ef`

The obvious dark-mode fill, indigo 500 (`#6366f1`), gives white text a contrast of 4.47:1, just under the 4.5:1
that WCAG AA asks for normal text. Indigo 400 (`#818cf8`) is far lower. The kit nudges the fill a little towards
indigo 600: `#5f60ef` gives 4.77:1 and still looks like the same colour. A unit test checks that white on
`brand.solid` reaches 4.5:1 in both modes; light mode (`#4f46e5`) is 6.29:1.

## Neutrals: zinc

Chakra's `gray` is replaced by zinc, a cool gray with a faint blue cast that sits well next to indigo. Because the
palette keeps the name `gray`, every Chakra neutral follows: `bg`, `fg`, `border`, gray buttons, inputs.

Page tokens on top of it:

| Token | Light | Dark |
| --- | --- | --- |
| `page` | zinc 50 | zinc 950 |
| `surface` | white | zinc 900 |
| `ink` | zinc 900 | zinc 50 |
| `ink.muted` | zinc 600 | zinc 400 |
| `border` | zinc 200 | zinc 800 |

## Status colours

Statuses use Chakra's own palettes, so they match any other Chakra component that shows a state:

| Status | Palette |
| --- | --- |
| passed | green |
| failed | red |
| running | blue (with a pulsing dot) |
| warning | orange |
| pending, skipped | gray (with a mid-gray dot) |
| info | blue |

Gray statuses get a mid-gray dot because gray's solid colour is near black or near white, which reads as a strong
state instead of a quiet one. The pulse stops when the user asks for reduced motion.

## Chart colours

Eight series colours, `chart.1` … `chart.8`, each a light/dark pair. They come from an existing set that was checked
so every pair of series stays distinguishable, with two swaps:

- `chart.1` became the brand indigo, so the first series of every chart carries the brand;
- `chart.7` was an indigo and became a teal (`#0f8a83` / `#2bb3a9`), since two indigos would be hard to tell apart.

`chartColors(mode)` returns them as hex strings for canvas libraries that cannot read CSS variables.

## Light and dark

Every colour that differs between modes is a semantic token with a `base` and a `_dark` value; components never
branch on the mode for colours. The mode is a `light`/`dark` class plus `color-scheme` on `<html>`, which is what
Chakra's `_dark` condition reads. Users pick light, dark or "system"; the choice is kept in `localStorage`, and
`colorModeScript()` applies it before the first paint so a dark page never flashes white.

Dark values follow one rule of thumb: foregrounds use the palette's lighter 400 shade, solid fills a darker one
(600, or the adjusted `#5f60ef` for the brand) so white text on them keeps its contrast.

## Typography: the system font

Body and headings use `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; code uses
`ui-monospace, "Cascadia Mono", Consolas, monospace`. Reasons:

- no font files to download, so text shows at once, offline, and inside browser extensions;
- it looks native on each platform;
- nothing to license or self-host.

Tables and counters turn on tabular figures so digits line up. Chakra's type scale is kept as it is.

## Icons stay in each app

The kit does not ship or recolour app icons and logos. Each app keeps its own icon and passes it to `AppShell`. The
components use [lucide](https://lucide.dev) icons internally; apps can use any icon set.

## Languages

English is the default, Indonesian the second language. The kit's components translate their own texts; apps add
theirs with `defineMessages(en, id)`, which fails type checking when the two sides have different keys. A missing
text falls back to English, then to the key, so a gap is visible but never breaks a page.

## Lists people manage

`DataTable` builds in what such lists always end up needing: sort on every column (numbers largest first, empty
values last), a search box, pages of about 40 rows, selection with select-all on the page, and bulk deletes that ask
first and call back once with every key, so an app sends one request instead of one per row.

## Docs: a docs site and Storybook

Two kinds of documentation, as Chakra itself has:

- the docs site (`docs/`): a Vite + React app with MDX pages and Shiki highlighting; each example is a real `.tsx`
  file rendered live next to its source, so the code shown is the code that ran;
- Storybook (`stories/`): every state of every component, with controls, and each story run as a browser test with
  an accessibility check in light and dark mode.

The docs site imports the kit from `src/` under the package name, so examples show the import an app would write.
