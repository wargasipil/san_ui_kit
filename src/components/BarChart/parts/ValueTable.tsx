import { chakra } from '@chakra-ui/react';
import type { ChartPoint } from '../scale';

export interface ValueTableProps {
  data: readonly ChartPoint[];
  caption: string;
  headings: { slot: string; value: string; compare?: string; line?: string };
  format(value: number): string;
}

// ValueTable is the chart's numbers for screen readers: a visually hidden
// table, one row per point (label, value, and compare / line when the chart
// has them), formatted like the axis. It sits in a visually hidden block:
// a table ignores the 1 px size of srOnly, so on its own it would still
// stretch the page's scroll area.
export function BarChartValueTable({ data, caption, headings, format }: ValueTableProps) {
  const cell = (v: number | undefined) => (v === undefined || !Number.isFinite(v) ? '' : format(v));
  return (
    <chakra.div srOnly>
      <chakra.table data-testid="bar-chart-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{headings.slot}</th>
            <th scope="col">{headings.value}</th>
            {headings.compare !== undefined && <th scope="col">{headings.compare}</th>}
            {headings.line !== undefined && <th scope="col">{headings.line}</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((p, i) => (
            <tr key={`${p.label}-${i}`}>
              <th scope="row">{p.label}</th>
              <td>{cell(p.value)}</td>
              {headings.compare !== undefined && <td>{cell(p.compare)}</td>}
              {headings.line !== undefined && <td>{cell(p.line)}</td>}
            </tr>
          ))}
        </tbody>
      </chakra.table>
    </chakra.div>
  );
}
