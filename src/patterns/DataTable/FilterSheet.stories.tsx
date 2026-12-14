import { Button, HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { type Column, DataTable, icons, QuickFilter, StatusBadge, textMatch } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { makeRuns, type Run } from '../../../fixtures/runs';

// DataTable.FilterSheet: a phone list's one filter button next to the search
// box. Its sheet holds the app's sections (period, a filter), the Sort section
// built from the sortable columns and the "..." actions; the badge counts the
// filters on. From md on it renders nothing and the desktop toolbar shows.

const all = makeRuns(60);
const last = Math.max(...all.map((r) => r.started.getTime()));
type Period = 'all' | '12h' | '24h';
const periods: { value: Period; label: string; hours: number }[] = [
  { value: 'all', label: 'All time', hours: Infinity },
  { value: '12h', label: 'Last 12 hours', hours: 12 },
  { value: '24h', label: 'Last day', hours: 24 },
];
const quicks = ['all', 'passed', 'failed', 'running'] as const;
const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

const columns: Column<Run>[] = [
  { key: 'name', header: 'Name', value: (r) => r.id, card: 'title' },
  { key: 'status', header: 'Status', value: (r) => r.status, cell: (r) => <StatusBadge status={r.status} size="sm" />, card: 'badge' },
  { key: 'cost', header: 'Cost', numeric: true, value: (r) => r.cost, cell: (r) => rp(r.cost), card: 'value' },
  { key: 'started', header: 'Started', value: (r) => r.started, cell: (r) => r.started.toISOString().slice(0, 16).replace('T', ' ') },
];
const search = textMatch<Run>((r) => [r.id, r.status]);

interface DemoProps {
  onExport(): void;
  onColumns(): void;
}

function FilterSheetDemo({ onExport, onColumns }: DemoProps) {
  const [period, setPeriod] = useState<Period>('all');
  const [costly, setCostly] = useState(false);
  const [quick, setQuick] = useState<string>('all');
  const inRange = useMemo(() => {
    const hours = periods.find((p) => p.value === period)?.hours ?? Infinity;
    return all.filter((r) => last - r.started.getTime() < hours * 3600000 && (!costly || r.cost > 1000000));
  }, [period, costly]);
  const rows = useMemo(() => (quick === 'all' ? inRange : inRange.filter((r) => r.status === quick)), [inRange, quick]);
  const count = (period === 'all' ? 0 : 1) + (costly ? 1 : 0);
  return (
    <DataTable.Root<Run> rows={rows} columns={columns} rowKey={(r) => r.id} search={search} label="Runs" defaultSort={{ key: 'started', desc: true }}>
      <DataTable.Toolbar>
        <DataTable.Search />
        <DataTable.FilterSheet
          count={count}
          onReset={() => {
            setPeriod('all');
            setCostly(false);
          }}
          actions={[
            { value: 'columns', label: 'Columns', icon: <icons.settings aria-hidden />, onSelect: onColumns },
            { value: 'csv', label: 'Export CSV', icon: <icons.download aria-hidden />, onSelect: onExport },
          ]}
        >
          <DataTable.FilterSheetSection title="Period">
            <HStack gap="2" wrap="wrap">
              {periods.map((p) => (
                <Button
                  key={p.value}
                  size="sm"
                  minH="11"
                  variant={period === p.value ? 'subtle' : 'outline'}
                  colorPalette={period === p.value ? 'brand' : 'gray'}
                  aria-pressed={period === p.value}
                  onClick={() => setPeriod(p.value)}
                  data-testid={`period-${p.value}`}
                >
                  {p.label}
                </Button>
              ))}
            </HStack>
          </DataTable.FilterSheetSection>
          <DataTable.FilterSheetSection title="Cost">
            <Button
              size="sm"
              minH="11"
              alignSelf="flex-start"
              variant={costly ? 'subtle' : 'outline'}
              colorPalette={costly ? 'brand' : 'gray'}
              aria-pressed={costly}
              onClick={() => setCostly((v) => !v)}
              data-testid="filter-costly"
            >
              Above Rp 1.000.000
            </Button>
          </DataTable.FilterSheetSection>
        </DataTable.FilterSheet>
        {/* The desktop toolbar: hidden on phones, where the filter sheet holds it. */}
        <Button size="sm" variant="outline" hideBelow="md" data-testid="desktop-period">
          <icons.calendar aria-hidden />
          {periods.find((p) => p.value === period)?.label}
        </Button>
      </DataTable.Toolbar>
      <QuickFilter
        label="Status"
        value={quick}
        onValueChange={({ value }) => setQuick(value)}
        items={quicks.map((q) => ({
          value: q,
          label: q === 'all' ? 'All' : q[0].toUpperCase() + q.slice(1),
          count: q === 'all' ? inRange.length : inRange.filter((r) => r.status === q).length,
          tone: q === 'failed' ? 'action' : 'plain',
        }))}
      />
      <DataTable.Table />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}

const meta = {
  title: 'Patterns/DataTable/FilterSheet',
  component: FilterSheetDemo,
  args: { onExport: fn(), onColumns: fn() },
} satisfies Meta<typeof FilterSheetDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const phone = { viewport: { value: 'phone', isRotated: false } };
const costs = (root: HTMLElement) =>
  within(root)
    .getAllByTestId('card-value')
    .map((el) => Number(el.textContent?.replace(/\D/g, '')));

// Phones: search + one filter button on one line, the status button under
// them, and no sort menu above the cards (sorting lives in the sheet).
export const Phone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const button = c.getByTestId('filter-sheet-button');
    await expect(button).toHaveAccessibleName('Filter and sort');
    await expect(within(button).queryByTestId('count-badge')).toBeNull();
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    const searchBox = c.getByTestId('table-search').getBoundingClientRect();
    await expect(Math.abs(searchBox.top - button.getBoundingClientRect().top)).toBeLessThan(2);
    await expect(searchBox.width).toBeGreaterThan(250);
    await expect(c.getByTestId('desktop-period')).not.toBeVisible();
    await expect(c.queryByTestId('sort-menu')).toBeNull();
    await expect(c.getByTestId('quick-filter-button')).toHaveTextContent('All 60');
  },
};

// The sheet: the app's sections, Sort and More, then Reset and Done. A
// filter applies at once and the badge counts it; sorting from the sheet
// re-sorts the cards; an action closes the sheet and runs.
export const PhoneSheet: Story = {
  globals: phone,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const button = c.getByTestId('filter-sheet-button');
    await userEvent.click(button);
    const sheet = await body().findByTestId('filter-sheet');
    await waitFor(() => expect(sheet).toBeVisible());
    const s = within(sheet);
    await expect(s.getByRole('heading', { name: 'Filter & sort' })).toBeVisible();
    await expect(s.getAllByRole('group').map((g) => g.firstChild?.textContent)).toEqual([
      'Period',
      'Cost',
      'Sort',
      'More',
    ]);

    // Filters apply live; the badge counts them.
    await userEvent.click(s.getByTestId('period-12h'));
    await userEvent.click(s.getByTestId('filter-costly'));
    await expect(button).toHaveAccessibleName('Filter and sort, 2 filters on');
    await expect(within(button).getByTestId('count-badge')).toHaveAttribute('data-count', '2');

    // Sort: the rows are the sortable columns, the current one checked.
    const sortRows = within(s.getByRole('radiogroup', { name: 'Sort by' })).getAllByRole('radio');
    await expect(sortRows.map((r) => r.textContent)).toEqual(['Name', 'Status', 'Cost', 'Started']);
    await expect(s.getByTestId('sheet-sort-started')).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(s.getByTestId('sheet-sort-cost'));
    await expect(s.getByTestId('sheet-sort-cost')).toHaveAttribute('aria-checked', 'true');
    await expect(s.getByTestId('sheet-order-desc')).toHaveAttribute('aria-checked', 'true');
    let shown = costs(canvasElement);
    await expect(shown[0]).toBeGreaterThanOrEqual(shown[shown.length - 1]);
    await userEvent.click(s.getByTestId('sheet-order-asc'));
    shown = costs(canvasElement);
    await expect(shown[0]).toBeLessThanOrEqual(shown[1]);
    await expect(shown[0]).toBeLessThanOrEqual(shown[shown.length - 1]);

    // Reset clears the filters; Done closes the sheet and focus returns.
    await userEvent.click(s.getByTestId('filter-sheet-reset'));
    await expect(button).toHaveAccessibleName('Filter and sort');
    await userEvent.click(s.getByTestId('filter-sheet-done'));
    await waitFor(() => expect(body().queryByTestId('filter-sheet')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());

    // An action closes the sheet and runs.
    await userEvent.click(button);
    await userEvent.click(await body().findByTestId('sheet-action-csv'));
    await expect(args.onExport).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(body().queryByTestId('filter-sheet')).toBeNull());
  },
};

// Desktop keeps its toolbar and the chip row: no filter button, no status button.
export const Desktop: Story = {
  globals: { viewport: { value: 'desktop', isRotated: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('filter-sheet-button')).toBeNull();
    await expect(c.queryByTestId('quick-filter-button')).toBeNull();
    await expect(c.getByRole('radiogroup', { name: 'Status' })).toBeVisible();
    await expect(c.getByTestId('quick-all')).toHaveAttribute('aria-checked', 'true');
    await expect(c.getByTestId('desktop-period')).toBeVisible();
  },
};
