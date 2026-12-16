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

## Icons: Lucide, flat, one icon per meaning

UI icons come from [Lucide](https://lucide.dev) (`lucide-react`) and are **flat**: Lucide's outline style at its one
stroke width (2), never filled, duotone, 3D or gradient, never from another icon set, never an emoji. Chakra ships no
icon set of its own, only `Icon`, which sizes and colours one.

The kit exports a meaning map, `icons` (`icons.run`, `icons.delete`, `icons.notification`, ...): one Lucide icon per
meaning, typed so a misspelt name fails the type check. The kit's own components take every icon from it, and apps
should too, so the same action shows the same icon in every app of the family. A meaning the map lacks may use any
Lucide icon at the same stroke width; a meaning two apps need goes into the map. The status meanings carry the names
of the kit's statuses, so `icons[status]` is the icon of a status. Sort marks are the same arrows everywhere (the
table headers and the phone's sort menu). `pending` is a dashed circle, so it does not look like `time` (a clock).

`SanIcon` draws a map icon (or any Lucide icon) through Chakra's `Icon` at the kit's sizes, which follow the text
sizes: `sm` 16 px, `md` 20 px, `lg` 24 px, `inherit` 1em; its colour is the text colour unless a token is given.
It is named `SanIcon`, not `Icon`, so it never shadows Chakra's `Icon` in an app's imports.

The map lives in its own bottom layer, `src/icons`, beside the theme, so components, patterns and layouts can all
use it. A unit test renders every entry (an outline svg at stroke width 2) and fails when a file imports another icon
library, when a kit component imports `lucide-react` directly, or when a file sets a stroke width.

App icons and logos are not UI icons: each app keeps its own and passes it to `AppShell`.

## Loading

The loading rules (guidelines section 6, "Loading") are built into the parts, so apps get them without thinking:

- **Skeletons, not spinners, for data.** Every part that shows data takes `loading` and draws a skeleton in its own
  shape (DataTable rows, or cards on phones; Stat; the notification lists; the Account page). A refresh the user starts
  shows the skeleton again, also over data already on screen; background updates swap data in place, so an app simply
  does not set `loading` for them. The skeleton is grey in the `border` token and pulses like Chakra's Skeleton, still
  when the user asks for less motion.
- **One timing for every loader.** `createLoadingTimer` is a plain state machine (no React, tested with fake timers);
  `useLoadingState` wraps it for the parts: no loader under 0.3 s, at least 0.4 s once shown (no flash), a "slow
  connection?" line after 10 s, and `timedOut` after 30 s, when the part stops its skeleton and leaves the area empty.
  `withTimeout` ends the request itself at the same 30 s.
- **Busy buttons lock, then spin.** A busy button is disabled at once (the guard is set before the action is called,
  so a double click runs it once) and shows only a spinner after 0.3 s, keeping its width (Chakra's Button `loading`).
  While the spinner hides the text, the button's accessible name is the action ("Saving"); before that the visible
  text is the name, so the label always matches what is shown. `SanForm` locks its fields with one native
  `<fieldset disabled>`, so every Chakra field and button inside follows without wiring.
- **Errors are toasts with a way back.** `notify.loadError` / `notify.failed` show the message, a short code taken from
  the error (`code`, HTTP `status`, `NETWORK_ERROR`) with the time, and "Try again". A failed load's toast stays until
  the user acts; others stay 8 s. Validation answers stay next to their field. `ConfirmDialog` and `SanForm` unlock and
  toast on a rejection; `JobDialog` closes and toasts.
- **Toasts above the bottom bar.** The toaster's bottom offset is a CSS variable; on phones the `sanToast` recipe raises
  it while AppShell's bottom bar shows (`body:has([data-san-bottom-bar]...)`), so no JavaScript links the two.

The loading layer, `src/loading`, sits at the bottom beside the theme and the icons, so components (Stat,
BusyButton) can use the timing and the skeleton without importing another component.

## Languages

English is the default, Indonesian the second language. The kit's components translate their own texts; apps add
theirs with `defineMessages(en, id)`, which fails type checking when the two sides have different keys. A missing
text falls back to English, then to the key, so a gap is visible but never breaks a page.

## Lists people manage

`DataTable` builds in what such lists always end up needing: sort on every column (numbers largest first, empty
values last), a search box, pages of about 40 rows, selection with select-all on the page, and bulk deletes that ask
first and call back once with every key, so an app sends one request instead of one per row.

## The standard layout (desktop and phones)

Every app shares one frame, `AppShell`, so people find things in the same place in every tool.

- **Desktop** (from Chakra's `md`, 768 px): a sidebar on the left plus a thin top bar (app icon and name, search,
  notification bell, theme and language switches, account menu). The sidebar collapses to icons and the choice is
  remembered; from `md` to `lg` it starts collapsed, from `lg` it starts full.
- **Phones** (below `md`): a bottom bar with exactly three items. Left is the current page (its icon and label; Home
  on the home page; a tap there scrolls to the top), the middle (a soft brand button: the page's main action is the
  screen's one solid button) opens a bottom drawer with every menu item and a search box, and the right (the person
  icon and "Account") opens the Account page. Three fixed items keep the bar the same in every app, whatever the size
  of its menu.
- **The phone's top bar** holds the app icon (a back arrow on child pages) with the notification bell right next to
  it, then on the right the search, the page's main action and a "..." menu, all in brand indigo. It shows no page
  title: the bottom bar already names the page, and a child page's title is the first heading inside the page.
- **The person** shows as the Lucide person icon in a soft brand circle (`Avatar`), never as initials.
- **One menu tree per app**, defined once, drives the sidebar and the drawer. It is nested two levels deep
  (parent > page), and only one parent is open at a time, in both places: the current page's parent opens by itself,
  tapping a parent only opens or closes it, and while searching the rule pauses so matches from every parent show,
  each with its parent above it. Groups keep their headings. The search filters the labels the app passes, so it
  works in the current language.
- **The bottom bar hides** on form pages that show their own Save/Cancel bar and while the on-screen keyboard is
  open, and respects the iPhone safe area (`env(safe-area-inset-bottom)`).
- **Content width**: lists and tables use the full width; detail pages are centred at about 960 px, forms and
  settings at about 720 px (`AppShell.Page width`).
- **Tables on phones**: DataTable becomes a card list below `md`. Each column says how it shows on a card (title,
  meta, badge, hidden); the search stays on top, sorting moves into a small menu, and selection keeps its checkboxes
  with the bulk actions in a bar.
- **Spacing**: comfortable on desktop, a bit tighter on phones; touch targets at least 44 px on phones.
- **Notifications** are kit parts fed by the app (items, unread count, `onMarkRead`, `onMarkAllRead`, `onOpen`; the
  kit fetches nothing). The bell shows the unread count as a red number badge (hidden at 0, "99+" above 99) and its
  label carries the count. On desktop it opens a panel with the newest few, "Mark all as read" and "See all
  notifications"; on phones it opens the Notifications page: tabs All / Unread, items grouped by Today, Yesterday
  and dates, each with its status icon in a tinted circle, unread ones tinted with a brand dot.
- **Account**: on desktop the person icon opens a short menu (profile, Account, Notifications, Theme and Language
  with their values, Sign out in red); the Account page holds the profile card, Appearance (theme as a full-width
  Light / Dark / System control, language ID / EN), a switch per notification type, the app's rows and Sign out
  after a confirm.

## Sign-in pages

Login, register, forgot password and "Complete your account" share one frame, `AuthLayout`, and the sign-in parts.

- **No app shell.** A person who is not signed in has no menu, bell or account. On desktop and tablet the content sits
  in a centred card of about 400 px on the page background (chosen over a split page with a brand panel: one shape on
  every size, nothing to fill); on phones the same content fills the width with the footer at the bottom of the
  screen. The language and theme switches sit at the top right, the back arrow at the top left.
- **One solid button** per page (Sign in, Register, Send code, Continue, Save password). Google's button sits under
  it after an "or" divider, so the app's own sign-in stays the main way.
- **Answers on the form, failures in a toast.** Wrong credentials, a wrong code or tries left before a lock are
  answers: a `FormAlert` above the fields, the field marked with its message, the focus moved to the first invalid
  field (else the alert). A request that fails (network, server) unlocks the form and shows the error toast with "Try
  again", as the Loading rules say. While a request runs the form is locked and its button shows only a spinner.
- **Passwords**: an eye button whose label says what it will do; for a new password a four-segment strength bar (red,
  orange, green) and a live checklist of the app's rules (default: 8 characters, a number, a capital letter). The
  strength is a hint; the rules (and the server) decide.
- **Codes**: one box per digit, the number keyboard, `autocomplete="one-time-code"` so phones offer the code from the
  message, paste fills every box, anything but a digit is dropped; a resend countdown under it.
- **Google sign-in** uses Google Identity Services and Google's own button (its colours, logo and wording in the
  current language; outline in light mode, filled black in dark mode). It is the one third-party brand mark the kit
  draws and the one exception to flat icons, because Google's brand rules require it. It is optional: without a
  client ID nothing renders and Google's script is never loaded; it is the only resource the kit loads from another
  site. Where the script is blocked (some in-app browsers), the button and divider hide and email and password keep
  working. The kit does no backend work: the app's server verifies the ID token (signature, audience, issuer,
  expiry). A Google account the app does not know finishes on "Complete your account": the verified email locked, the
  name editable, the terms, no password.
- **Texts** of these pages are kit texts in both languages (`auth.*`, `password.*`, `google.*`, …), so every app
  says "Masuk" / "Lupa kata sandi?" the same way; the welcome line with the app's name is the app's own.

## Dates and times

Four pickers share one field, one calendar and one pair of time columns (`src/dates`, a bottom layer like
`src/loading`, so each picker component can use them without importing another component).

- **Built on Chakra's DatePicker** (Ark UI) in inline mode for the calendar grid: it brings the grid role, the day
  labels, the arrow keys and range selection (a last day before the first is swapped). The kit adds the looks (Monday
  first, red Sundays and holidays, today outlined, blocked days faded and crossed out, range ends solid and the days
  between tinted), its own month and day names (fixed English and Indonesian words, not the browser's Intl data, so
  every browser says "Jum, 18 Des 2026"), and the user's own time zone for "today". The hour and minute columns are
  the kit's own listboxes.
- **Popup on desktop, bottom sheet on phones** (below `md`). The popup does not trap focus: a click in the field keeps
  the text focused so typing goes on, while the calendar button or the Down arrow move the focus into the calendar.
  In the popup a single day applies at once; the sheet and the range picker wait for Choose / Apply, so a tap on a
  small screen is never final.
- **Typing is part of every field**, day first (`30/6/26`, `181226`, `18/12 2010`, `1/12-13/12`), with a live result
  line and errors that say why. The display forms read back too, so an untouched field always parses. The parser is
  pure and unit-tested (`src/dates/parse.ts`).
- **Standard values out**: a day is Chakra's `DateValue` plus its ISO day (`2026-12-18`, no time zone); a date with a
  time is a JS `Date` plus an ISO string with the user's offset (`2026-12-18T20:00:00+07:00`); a time alone is
  `"20:10"`. An app sends the ISO strings to its server unchanged.

## Code structure

One component per file; a component with parts keeps its folder and puts each part in its own file (`parts/`); a
piece used in two places becomes its own component in the lowest layer that fits (`Avatar`, `BackButton`,
`SearchInput`, `CountBadge` in `components/`). Logic lives in `.ts` modules, looks in recipes (a long slot recipe may
join style objects from a `styles/` folder), texts in the dictionaries. `npm run check:components` warns about a
source file above 250 lines and fails above 400 (tests, stories and the dictionaries excepted); an exception is an
entry in `etc/file-size-allow.json` with a reason and an end date, after which it fails again.

## Docs: a docs site and Storybook

Two kinds of documentation, as Chakra itself has:

- the docs site (`docs/`): a Vite + React app with MDX pages and Shiki highlighting; each example is a real `.tsx`
  file rendered live next to its source, so the code shown is the code that ran;
- Storybook (stories next to each component, `src/<layer>/<Name>/<Name>.stories.tsx`): every state of every
  component, with controls, and each story run as a browser test with an accessibility check in light and dark mode.

The docs site imports the kit from `src/` under the package name, so examples show the import an app would write.

Besides one page per part, the docs site has:

- a **Guidelines** page, right after the introduction, rendered from `docs/guidelines.md` itself (one source for the
  repository and the site), with links to its sections (`#/guidelines#5-layout`);
- an **Examples** menu of whole app pages (list, detail, settings form, dashboard, empty first run, sign-in), each a
  folder of real files at `docs/src/examples/<app>/<context>/<page>/` built only from the kit's public API and Chakra
  UI. The menu groups them by example app (a heading) and context (a parent with its pages), because the kit's menu
  has two levels; the address follows the folder (`#/examples/<app>/<context>/<page>`) and the old addresses
  (`#/example-<name>`, `#/frame/<name>`) redirect. Small examples of one part are single files in `docs/src/snippets/`. A page runs
  in an iframe at 1280 or 390 px (a narrow box alone would not change the breakpoints), follows the site's colour
  mode and language, and shows every file it uses, so it can be copied as the start of an app page. Where a page
  needs a piece the kit lacks, the piece goes into the kit, not into the example.
- Every demo text goes through the i18n, like an app's: the Indonesian pages show no English. Stories read their texts
  from `fixtures/storyMessages.ts`, the small examples from `docs/src/demoMessages.ts`, each app page from its own
  `messages.ts`; texts that read the same in both languages (names, code) are the only exceptions.

## Layers

The source is split by what a piece may depend on: `src/theme` (tokens, colours, colour mode, contrast), `src/i18n`
`src/icons` (the icon map), `src/loading` (loader timing, busy actions, skeletons) and `src/dates` (typing, showing
and choosing dates: the pickers' shared parts) at the bottom, then `src/components`, `src/patterns` and `src/layouts`. Components use only the theme, patterns
combine components, layouts arrange pages (every layer may use the icon map and the loading layer); a lower layer never imports a higher one, and a unit test parses every
import under `src/` to keep it so. Each component has one folder with its code, recipe, stories, tests and index.

Why: the kit is meant to sit under every frontend of a family of tools, so a change to a small piece must never pull
in a large one, and a reader must find everything about a component in one place.

The Chakra system (`src/system.ts`) sits above all layers because it collects every component's recipe; the theme
layer holds the tokens it starts from (`tokensConfig`).

## Parts

Components with several regions are built from parts, as Chakra v3's own components are: `AppShell.Root`,
`AppShell.TopBar`, `AppShell.Sidebar`, `AppShell.Main`, `AppShell.Page`, `AppShell.BottomBar`, and the same for
`PageHeader`, `EmptyState` and `DataTable`. Single-region components (`StatusBadge`, `Stat`, `CodeBlock`) stay one tag.
Parts let an app leave a region out, add its own content between regions, or style one region, without the component
growing a prop for each case. `DataTable.Root` without children still renders the standard layout, since most tables
need exactly that.

Props follow Chakra's names (`size` as `sm` / `md` / `lg`, `variant`, `colorPalette`, `disabled`, `loading`), style
props and `ref` pass through to the root, and controlled state is `value` / `defaultValue` / `onValueChange` (or the
same pattern for a named state, such as `open` or `page`), with a details object in each callback.

## Looks in recipes

Every style of a kit component is in its recipe (`<Name>.recipe.ts`, `defineRecipe` / `defineSlotRecipe`), registered
in the kit's system under a key starting with `san` (so it never replaces one of Chakra's recipes). The component
reads its recipe from the system by key and holds only behaviour and structure. An app restyles a component by
registering a recipe under the same key in its own system (built on the kit's `config`); the component's code does
not change. Unit tests check that every key a component reads is registered and every registered recipe is used.

## Texts

Every visible or spoken text of a component comes from the kit's English and Indonesian dictionaries through a
per-component map of text names to keys, and a `translations` prop overrides any of them. An app can also reword a
kit text for the whole app by giving `SanProvider` a message with the same key.

## Public API and versions

What `@wargasipil/san-ui-kit` and `@wargasipil/san-ui-kit/theme` export is public; nothing else is. The `/theme`
entry has no React or Chakra import, for code that only needs the colours. `etc/exports.txt` lists every export with
its kind; CI fails when the API differs from it, so any API change shows in review, and `npm run exports:update`
records an intended one.

Versions follow semver through [Changesets](https://github.com/changesets/changesets): every change carries a
changeset, and CI fails a pull request without one. The version stays 0.x while the API settles (a breaking change is
a minor bump then); 1.0.0 marks it stable. A public export is deprecated for one version before it is removed.
Nothing publishes automatically.

## The component checklist

Each component folder must have its code, recipe, stories and index; its recipe registered in the system; its exports
in `src/index.ts` and in the export list; at least one story; a docs page with a live example; and every text key it
uses in both languages, with a `translations` prop. `npm run check:components` checks this in CI and fails on any gap
rather than warning, because a gap that only warns tends to stay.
