import { Actions } from './parts/Actions';
import { DeleteAll } from './parts/DeleteAll';
import { DeleteSelected } from './parts/DeleteSelected';
import { FilterSheet } from './parts/FilterSheet';
import { FilterSheetSection } from './parts/FilterSheetSection';
import { Pagination } from './parts/Pagination';
import { Root } from './parts/Root';
import { Search } from './parts/Search';
import { SelectionInfo } from './parts/SelectionInfo';
import { SortMenu } from './parts/SortMenu';
import { Table } from './parts/Table';
import { Toolbar } from './parts/Toolbar';

// DataTable is a table for lists people manage: click-to-sort on every
// column, ~40 rows a page, a search box, optional row selection with bulk
// delete (both deletes ask first), skeleton rows while it loads and empty
// states. It is built
// from parts; DataTable.Root alone renders the standard layout:
//
//   <DataTable.Root rows={rows} columns={columns} rowKey={(r) => r.id} search={textMatch(...)}>
//     <DataTable.Toolbar>
//       <DataTable.Search />
//       <DataTable.Actions>
//         <DataTable.SelectionInfo />
//         <DataTable.DeleteSelected />
//         <DataTable.DeleteAll />
//         <Button>New run</Button>
//       </DataTable.Actions>
//     </DataTable.Toolbar>
//     <DataTable.Table />
//     <DataTable.Pagination />
//   </DataTable.Root>
//
// Below `md` (phones) the table becomes a list of cards: each column's `card`
// says where it shows (title, meta line, badge, hidden), sorting moves into a
// small menu, and selected rows get their bulk actions in a bar at the bottom.
//
// Phone toolbar: the search box and ONE filter button (DataTable.FilterSheet,
// right after DataTable.Search) that opens a bottom sheet with the app's
// sections (DataTable.FilterSheetSection: period, filters), the sort and the
// "..." actions; its badge counts the filters on. The app hides its desktop
// toolbar controls (period, Filter, "...", removable filter chips) below md
// with Chakra's `hideBelow="md"`; FilterSheet itself renders nothing from md
// on. While it shows, the cards draw no sort menu of their own.
//
//   <DataTable.Toolbar>
//     <DataTable.Search />
//     <DataTable.FilterSheet count={on} onReset={clear} actions={[{ value: 'csv', label: 'Export CSV' }]}>
//       <DataTable.FilterSheetSection title="Period">…</DataTable.FilterSheetSection>
//     </DataTable.FilterSheet>
//     <PeriodMenu hideBelow="md" />
//   </DataTable.Toolbar>
//
// On a page the Root is one white card (the surface colour, a thin border)
// around the toolbar, the chips, the table and the pagination, on the grey
// page; the table inside stays open, its first column in line with the
// toolbar. Inside a white box (DetailPage.Panel, or DataTableSurface 'plain')
// it draws no card. Phones keep the row cards on the page.
//
// Each part is its own file in parts/; the state lives in useTableState.ts
// (the tree's side in useTreeState.ts), the pure logic in logic.ts and
// tree.ts, the texts in texts.ts. Its looks are the
// `sanDataTable` slot recipe.

export { useDataTable } from './context';
export {
  type DataTableFilterSheetAction,
  type DataTableFilterSheetProps,
} from './parts/FilterSheet';
export { type DataTableFilterSheetSectionProps } from './parts/FilterSheetSection';
export { DataTableSurface, type DataTableSurfaceProps } from './parts/Surface';
export {
  dataTableTexts,
  type DataTableFilterSheetTranslations,
  type DataTableTranslations,
  filterSheetTexts,
} from './texts';
export type {
  Column,
  DataTableGroups,
  DataTableOwnProps,
  DataTablePartProps,
  DataTableRootProps,
  DataTableSearchProps,
  DataTableSurfaceKind,
  DataTableTableProps,
  DataTableTree,
  DataTableView,
} from './types';

export const DataTable = {
  Root,
  Toolbar,
  Search,
  Actions,
  SelectionInfo,
  DeleteSelected,
  DeleteAll,
  Table,
  SortMenu,
  FilterSheet,
  FilterSheetSection,
  Pagination,
};
