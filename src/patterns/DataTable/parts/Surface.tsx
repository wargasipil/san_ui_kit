import type { ReactNode } from 'react';
import { DataTableSurfaceContext } from '../context';
import type { DataTableSurfaceKind } from '../types';

export interface DataTableSurfaceProps {
  // value is the surface the DataTables inside take when they set none.
  value: DataTableSurfaceKind;
  children?: ReactNode;
}

// DataTableSurface sets the default surface of the DataTables inside it. A
// white box that already holds a table (DetailPage.Panel, an app's own card or
// dialog) sets 'plain', so the table does not draw a second card in it.
export function DataTableSurface({ value, children }: DataTableSurfaceProps) {
  return <DataTableSurfaceContext.Provider value={value}>{children}</DataTableSurfaceContext.Provider>;
}
