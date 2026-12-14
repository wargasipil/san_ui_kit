import { SettingsPageCard } from './parts/Card';
import { SettingsPageRoot } from './parts/Root';
import { SettingsPageRow } from './parts/Row';
import { SettingsPageUnsavedBar } from './parts/UnsavedBar';

// SettingsPage is an app's settings, built from parts:
//
//   <AppShell.Page bottomBar={changes === 0}>
//     <PageHeader.Root>…title, description…</PageHeader.Root>
//     <SettingsPage.Root sections={groups} value={section} onValueChange={({ value }) => go(value)}>
//       <SettingsPage.Card title="Shop" description="Shown on receipts">
//         <SettingsPage.Row label="App name" help="Above the menu" htmlFor="name"><Input id="name" … /></SettingsPage.Row>
//       </SettingsPage.Card>
//       <SettingsPage.Card tone="danger" title="Restore from backup">…</SettingsPage.Card>
//       <SettingsPage.UnsavedBar count={changes} onDiscard={reset} onSave={save} />
//     </SettingsPage.Root>
//   </AppShell.Page>
//
// From `md` on: the grouped section menu on the left, the open section's
// cards on the right, the dark unsaved bar at their end, stuck to the
// bottom. On phones: the list of sections with their current values while
// none is open (value null), else the section full screen under a back row,
// labels above the controls, and the unsaved bar as the page's bottom bar.
// Saving is per page: countChanges counts the changed settings, and
// useUnsavedGuard asks before a switch of section or page would lose them.
// Card and Row also build a one-column page of cards without Root (a
// profile). Each part is its own file in parts/; the logic lives in
// sections.ts and useUnsavedGuard.ts. Its looks are the `sanSettingsPage`
// slot recipe.

export { settingsPageTexts } from './texts';

export const SettingsPage = {
  Root: SettingsPageRoot,
  Card: SettingsPageCard,
  Row: SettingsPageRow,
  UnsavedBar: SettingsPageUnsavedBar,
};
