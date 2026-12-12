---
'@wargasipil/san-ui-kit': minor
---

Docs: an Examples menu of whole app pages, a Guidelines page, and demo texts in both languages.

- **Examples** (new group in the docs navigation): a list page (DataTable with search, sort, pages, selection, bulk
  delete and the empty and no-match states), a detail page (back link, status badge, Stat tiles, sections, delete
  with `confirm()`), a settings form (grouped fields, validation messages, save with a toast, an unsaved-changes
  guard), a dashboard (Stat tiles, a chart in the chart colours, recent activity), an empty first run (EmptyState
  guiding the first action) and a sign-in page (AuthLayout, no app shell). Each runs live in a frame with a Desktop
  (1280 px) / Mobile (390 px) switch, follows the site's theme and language, and shows all its files, copyable, as
  the template an app page starts from. They use only the kit's public API, Chakra UI, React and Lucide.
- **Guidelines** page, right after the introduction: `docs/guidelines.md` rendered from the file itself, with links
  to its sections. Linked from the README and CONTRIBUTING.md.
- Demo texts of the stories and the docs examples now go through the i18n (`fixtures/storyMessages.ts`,
  `docs/src/demoMessages.ts`, each example page's `messages.ts`), so the Indonesian stories and pages no longer mix
  in English (for example the loading story's error toast). A docs test fails on an English text written in an
  example's code.
- No change to the library's API or looks.
