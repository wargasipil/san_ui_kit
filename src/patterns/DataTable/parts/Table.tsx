import { useDataTable } from '../context';
import type { DataTableTableProps } from '../types';
import { Cards } from './Cards';
import { Grid } from './Grid';

// Table is the table itself: the grid from `md` on, the cards on phones.
export function Table(props: DataTableTableProps) {
  const { view } = useDataTable();
  return view === 'cards' ? <Cards {...props} /> : <Grid {...props} />;
}
