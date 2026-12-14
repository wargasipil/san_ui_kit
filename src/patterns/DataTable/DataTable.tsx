import { Actions } from './parts/Actions';
import { DeleteAll } from './parts/DeleteAll';
import { DeleteSelected } from './parts/DeleteSelected';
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
// Each part is its own file in parts/; the state lives in useTableState.ts
// (the tree's side in useTreeState.ts), the pure logic in logic.ts and
// tree.ts, the texts in texts.ts. Its looks are the
// `sanDataTable` slot recipe.

export { useDataTable } from './context';
export { dataTableTexts, type DataTableTranslations } from './texts';
export type {
  Column,
  DataTableGroups,
  DataTableOwnProps,
  DataTablePartProps,
  DataTableRootProps,
  DataTableSearchProps,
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
  Pagination,
};
