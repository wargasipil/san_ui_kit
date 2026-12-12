import { useDataTable } from '../context';
import { Actions } from './Actions';
import { DeleteAll } from './DeleteAll';
import { DeleteSelected } from './DeleteSelected';
import { Pagination } from './Pagination';
import { Search } from './Search';
import { SelectionInfo } from './SelectionInfo';
import { Table } from './Table';
import { Toolbar } from './Toolbar';

// StandardLayout is what Root renders without children: the toolbar (when
// there is anything to put in it), the table and the pagination.
export function StandardLayout() {
  const { searchable, canDeleteSelected, canDeleteAll } = useDataTable();
  return (
    <>
      {(searchable || canDeleteSelected || canDeleteAll) && (
        <Toolbar>
          <Search />
          <Actions>
            <SelectionInfo />
            <DeleteSelected />
            <DeleteAll />
          </Actions>
        </Toolbar>
      )}
      <Table />
      <Pagination />
    </>
  );
}
