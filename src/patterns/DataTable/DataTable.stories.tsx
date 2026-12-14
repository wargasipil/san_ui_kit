import { Table } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  DataTable,
  DataTableSurface,
  EmptyState,
  type SortValue,
  StatusBadge,
  useSort,
  useT,
} from '@wargasipil/san-ui-kit';
import { useCallback, useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { duration, makeRuns, type Run, runName } from '../../../fixtures/runs';
import { CardRolesDemo } from '../../../fixtures/CardRolesDemo';
import { CategoryTree } from '../../../fixtures/CategoryTree';
import { type RunKey, RunsTable, useRunColumns, useRunSearch } from '../../../fixtures/RunsTable';
import type { StoryKey } from '../../../fixtures/storyMessages';
import { Tx } from '../../../fixtures/storyText';

const meta = {
  title: 'Patterns/DataTable',
  component: RunsTable,
  args: { initialRows: makeRuns(95), selectable: true },
} satisfies Meta<typeof RunsTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const firstCells = (root: HTMLElement, col: number) =>
  [...root.querySelectorAll('[data-testid="data-row"]')].map((tr) => tr.children[col]?.textContent ?? '');

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('data-row')).toHaveLength(40);
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–40 of 95');
  },
};

// Sorting: a numeric column starts largest first, a second click flips it,
// and a new sort goes back to page 1.
export const Sorting: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: /^page 2$/ }));
    await expect(c.getByTestId('table-range')).toHaveTextContent('41–80 of 95');
    await userEvent.click(c.getByRole('button', { name: 'Cost' }));
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–40 of 95');
    const header = c.getByRole('button', { name: 'Cost' }).closest('th')!;
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    const costs = firstCells(canvasElement, 4).map((s) => Number(s.replace(/[^0-9]/g, '')));
    await expect(costs[0]).toBeGreaterThanOrEqual(costs[1]);
    await userEvent.click(c.getByRole('button', { name: 'Cost' }));
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(c.getByRole('button', { name: 'Name' }));
    await expect(c.getByRole('button', { name: 'Name' }).closest('th')).toHaveAttribute('aria-sort', 'ascending');
  },
};

export const WithSelection: Story = {
  args: { defaultSelection: ['run-0095', 'run-0094', 'run-0092'] },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('selected-count')).toHaveTextContent('3 selected');
    await expect(c.getByTestId('delete-selected')).toHaveTextContent('Delete selected (3)');
  },
};

// SelectPageAndDelete: select-all on the page, Delete selected, confirm.
export const SelectPageAndDelete: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText('Select all on this page'));
    await expect(c.getByTestId('delete-selected')).toHaveTextContent('Delete selected (40)');
    await userEvent.click(c.getByTestId('delete-selected'));
    const dialog = await body().findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Delete 40 rows?');
    await userEvent.click(body().getByTestId('confirm-button'));
    await waitFor(() => expect(c.getByTestId('table-range')).toHaveTextContent('1–40 of 55'));
    await expect(c.getByTestId('delete-selected')).toHaveTextContent('Delete selected (0)');
  },
};

export const DeleteAllAsksFirst: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('delete-all'));
    await expect(await body().findByRole('alertdialog')).toHaveTextContent('All 95 rows will be deleted');
    await userEvent.click(body().getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull());
    await expect(c.getByTestId('table-range')).toHaveTextContent('of 95');
  },
};

export const Search: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByTestId('table-search'), 'backup');
    await waitFor(() => expect(c.getByTestId('table-range')).toHaveTextContent('1–9 of 9'));
  },
};

export const NoMatch: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByTestId('table-search'), 'zebra');
    await expect(await c.findByText('Nothing matches “zebra”')).toBeVisible();
  },
};

export const Empty: Story = {
  args: { initialRows: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('empty-state')).toBeVisible();
  },
};

export const CustomEmpty: Story = {
  args: {
    initialRows: [],
    empty: (
      <EmptyState.Root>
        <EmptyState.Indicator />
        <EmptyState.Title>
          <Tx k="story.runs.noRuns" />
        </EmptyState.Title>
        <EmptyState.Description>
          <Tx k="story.runs.noRunsHint" />
        </EmptyState.Description>
      </EmptyState.Root>
    ),
  },
};

// Loading shows skeleton rows (after 300 ms) in the columns' places; the
// toolbar stays usable. Screen readers hear "Loading…".
export const Loading: Story = {
  args: { initialRows: [], loading: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getAllByTestId('skeleton-row').length).toBeGreaterThan(0));
    await expect(c.getByRole('status')).toHaveTextContent('Loading…');
    await expect(c.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  },
};

// A refresh the user starts goes back to the skeleton, also over rows already shown.
export const LoadingWithRows: Story = {
  args: { initialRows: makeRuns(12), loading: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getAllByTestId('skeleton-row').length).toBeGreaterThan(0));
    await expect(c.queryAllByTestId('data-row')).toHaveLength(0);
  },
};

// A load under 300 ms never shows a loader: the old rows stay until the new ones come.
export const QuickLoad: Story = {
  args: { initialRows: makeRuns(12), loading: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryAllByTestId('skeleton-row')).toHaveLength(0);
    await expect(c.getAllByTestId('data-row').length).toBeGreaterThan(0);
  },
};

export const OnePage: Story = {
  args: { initialRows: makeRuns(8), selectable: false, deletable: false },
};

export const LongText: Story = {
  args: {
    initialRows: makeRuns(6).map((r, i) => ({ ...r, long: i % 2 === 1 })),
  },
};

// StandardLayout: DataTable.Root without children renders the toolbar, the
// table and the pagination by itself.
function StandardTable() {
  const { t } = useT<StoryKey>();
  return (
    <DataTable.Root<Run, RunKey>
      rows={makeRuns(30)}
      columns={useRunColumns()}
      rowKey={(r) => r.id}
      search={useRunSearch()}
      pageSize={10}
      label={t('story.runs')}
    />
  );
}

export const StandardLayout: Story = {
  render: () => <StandardTable />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('data-row')).toHaveLength(10);
    await expect(c.getByTestId('table-search')).toBeVisible();
  },
};

// Controlled: the app owns the selection and the page.
function ControlledTable() {
  const { t } = useT<StoryKey>();
  const [selection, setSelection] = useState<(string | number)[]>(['run-0001']);
  const [page, setPage] = useState(1);
  return (
    <DataTable.Root<Run, RunKey>
      rows={makeRuns(30)}
      columns={useRunColumns()}
      rowKey={(r) => r.id}
      pageSize={10}
      selectable
      selection={selection}
      onSelectionChange={(d) => setSelection(d.selection)}
      page={page}
      onPageChange={(d) => setPage(d.page)}
      label={t('story.runs')}
    >
      <DataTable.Toolbar>
        <span data-testid="controlled-state">{t('story.runs.controlledState', { page, n: selection.length })}</span>
      </DataTable.Toolbar>
      <DataTable.Table />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}

export const Controlled: Story = {
  render: () => <ControlledTable />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('controlled-state')).toHaveTextContent('page 1, 1 selected');
    await userEvent.click(c.getByRole('button', { name: /^page 2$/ }));
    await expect(c.getByTestId('controlled-state')).toHaveTextContent('page 2, 1 selected');
    await userEvent.click(c.getByText('Select all on this page'));
    await expect(c.getByTestId('controlled-state')).toHaveTextContent('page 2, 11 selected');
  },
};

// CustomTable: useSort and SortHeader on a plain Chakra table.
function SortedTable() {
  const { t } = useT<StoryKey>();
  const value = useCallback(
    (r: Run, key: 'name' | 'status' | 'duration'): SortValue => {
      if (key === 'duration') return r.durationMs;
      if (key === 'name') return runName(r, t);
      return r[key];
    },
    [t],
  );
  const descFirst = useCallback((key: string) => key === 'duration', []);
  const { sorted, header } = useSort(makeRuns(6), { key: 'name', desc: false }, value, descFirst);
  return (
    <Table.Root size="sm">
      <Table.Header>
        <Table.Row>
          {header('name', t('story.runs.colName'))}
          {header('status', t('story.runs.colStatus'))}
          {header('duration', t('story.runs.colDuration'), { end: true })}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {sorted.map((r) => (
          <Table.Row key={r.id} data-testid="custom-row">
            <Table.Cell>{runName(r, t)}</Table.Cell>
            <Table.Cell>
              <StatusBadge status={r.status} size="sm" />
            </Table.Cell>
            <Table.Cell textAlign="end">{duration(r.durationMs)}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

export const CustomTable: Story = {
  render: () => <SortedTable />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Duration' }));
    await expect(c.getByRole('button', { name: 'Duration' }).closest('th')).toHaveAttribute('aria-sort', 'descending');
  },
};

// The card: on a page the table is one white card (a border, the surface
// colour, ~14 px padding) around the toolbar, the table and the pagination; the
// table reaches the card's sides and its first column lines up with the search.
const desktop = { viewport: { value: 'desktop', isRotated: false } };

export const CardOnPage: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const root = c.getByTestId('data-table');
    await expect(root).toHaveAttribute('data-surface', 'card');
    await expect(root).toHaveAttribute('data-view', 'table');
    const style = getComputedStyle(root);
    await expect(style.borderTopWidth).toBe('1px');
    await expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(Number.parseFloat(style.paddingLeft)).toBeGreaterThanOrEqual(12);
    const search = c.getByTestId('table-search').getBoundingClientRect();
    const firstHead = root.querySelector('thead th:first-of-type > *') ?? root.querySelector('thead th:first-of-type');
    const head = (firstHead as HTMLElement).getBoundingClientRect();
    await expect(Math.abs(head.left - search.left)).toBeLessThanOrEqual(1);
    const card = root.getBoundingClientRect();
    const scroll = (root.querySelector('table') as HTMLElement).parentElement!.getBoundingClientRect();
    await expect(Math.abs(scroll.left - (card.left + 1))).toBeLessThanOrEqual(1);
    await expect(Math.abs(scroll.right - (card.right - 1))).toBeLessThanOrEqual(1);
  },
};

// Inside a white box (DataTableSurface 'plain', or surface="plain") the table
// draws no card of its own.
function PlainTables() {
  const { t } = useT<StoryKey>();
  const columns = useRunColumns();
  const rows = makeRuns(3);
  return (
    <>
      <DataTableSurface value="plain">
        <DataTable.Root<Run, RunKey> rows={rows} columns={columns} rowKey={(r) => r.id} label={t('story.runs')} />
      </DataTableSurface>
      <DataTable.Root<Run, RunKey>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        label={t('story.runs')}
        surface="plain"
      >
        {/* One pagination per page: two would be landmarks with the same name. */}
        <DataTable.Table />
      </DataTable.Root>
    </>
  );
}

export const PlainInsideBox: Story = {
  globals: desktop,
  render: () => <PlainTables />,
  play: async ({ canvasElement }) => {
    const tables = within(canvasElement).getAllByTestId('data-table');
    await expect(tables).toHaveLength(2);
    for (const root of tables) {
      await expect(root).toHaveAttribute('data-surface', 'plain');
      const style = getComputedStyle(root);
      await expect(style.borderTopWidth).toBe('0px');
      await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await expect(style.paddingLeft).toBe('0px');
    }
  },
};

// Phones: a card per row. The status is a badge at the card's end, the other
// columns a meta line; sorting is a menu; selection keeps its checkboxes and
// the bulk actions move into a bar.
const phone = { viewport: { value: 'phone', isRotated: false } };

export const PhoneCards: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('data-table')).toHaveAttribute('data-view', 'cards');
    // The row cards sit on the page: no card around them.
    await expect(getComputedStyle(c.getByTestId('data-table')).borderTopWidth).toBe('0px');
    await expect(c.getAllByTestId('data-card')).toHaveLength(40);
    await expect(c.queryByTestId('data-row')).toBeNull();
    const first = c.getAllByTestId('data-card')[0];
    await expect(within(first).getByText('Duration')).toBeVisible();
    await expect(first.querySelector('[data-status]')).not.toBeNull();
    await expect(c.getByTestId('table-search')).toBeVisible();
  },
};

export const PhoneSortMenu: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('sort-menu')).toHaveTextContent('Sort: Started');
    await userEvent.click(c.getByTestId('sort-menu'));
    await userEvent.click(await body().findByTestId('sort-option-cost'));
    await waitFor(() => expect(c.getByTestId('sort-menu')).toHaveTextContent('Sort: Cost'));
    await expect(c.getByTestId('sort-menu')).toHaveAccessibleName(/^Sort: Cost\s*, descending$/);
  },
};

export const PhoneSelection: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('bulk-bar')).toBeNull();
    const boxes = c.getAllByTestId('card-checkbox');
    await userEvent.click(boxes[0]);
    await userEvent.click(boxes[1]);
    await expect(c.getByTestId('bulk-bar')).toBeVisible();
    await expect(c.getByTestId('selected-count')).toHaveTextContent('2 selected');
    await userEvent.click(c.getByTestId('delete-selected'));
    await body().findByRole('alertdialog');
    await userEvent.click(body().getByTestId('confirm-button'));
    await waitFor(() => expect(c.queryByTestId('bulk-bar')).toBeNull());
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–40 of 93');
  },
};

// groups puts the rows under heading rows (here by status, failed first): the
// sort works inside each group, and each heading shows its group's count.
const threeKinds = makeRuns(30).filter((r) => ['failed', 'running', 'passed'].includes(r.status));
const byStatus = {
  of: (r: Run) => r.status,
  order: ['failed', 'running', 'passed'],
  label: (status: string, rows: readonly Run[]) => (
    <>
      <StatusBadge status={status as Run['status']} size="sm" /> ({rows.length})
    </>
  ),
};

export const Grouped: Story = {
  args: { initialRows: threeKinds, groups: byStatus, selectable: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const headings = () => c.getAllByTestId('data-group').map((g) => g.textContent ?? '');
    await expect(headings()[0]).toMatch(/^Failed \(\d+\)$/);
    const statuses = () =>
      [...canvasElement.querySelectorAll('[data-testid="data-row"] [data-status]')].map((b) => b.getAttribute('data-status'));
    const before = statuses();
    await expect(before).toEqual([...before].sort((a, b) => byStatus.order.indexOf(a!) - byStatus.order.indexOf(b!)));
    await userEvent.click(c.getByRole('button', { name: 'Cost' }));
    await expect(statuses()).toEqual(before.slice().sort((a, b) => byStatus.order.indexOf(a!) - byStatus.order.indexOf(b!)));
    const costs = firstCells(canvasElement, 3).map((s) => Number(s.replace(/[^0-9]/g, '')));
    await expect(costs[0]).toBeGreaterThanOrEqual(costs[1]);
  },
};

export const PhoneGrouped: Story = {
  args: { initialRows: threeKinds, groups: byStatus, selectable: false },
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const groups = c.getAllByTestId('data-group');
    await expect(groups[0]).toHaveTextContent(/^Failed \(\d+\)$/);
    await expect(groups[0].tagName).toBe('LI');
  },
};

// The card roles 'value' and 'action' (phones): the cost ends the title
// line, the badge sits under it, and a failed run's "Run again" fills a row
// under its card; pressing it does not open the row.
export const PhoneValueAndAction: Story = {
  globals: phone,
  render: () => <CardRolesDemo rows={makeRuns(6)} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const cards = c.getAllByTestId('data-card');
    await expect(cards).toHaveLength(6);
    for (const card of cards) await expect(within(card).getByTestId('card-value')).toHaveTextContent(/\d/);
    const failed = cards.filter((card) => card.querySelector('[data-status="failed"]'));
    await expect(c.queryAllByTestId('card-action')).toHaveLength(failed.length);
    const action = c.queryAllByTestId('card-action')[0];
    if (action) {
      await expect(action.getBoundingClientRect().width).toBeGreaterThan(cards[0].getBoundingClientRect().width * 0.8);
      await userEvent.click(within(action).getByRole('button'));
      await expect(await body().findByText(/Run again|Jalankan lagi|Proses lagi/)).toBeVisible();
    }
  },
};

// view="cards" shows cards at any width; view="table" keeps the table on phones.
export const CardsOnDesktop: Story = {
  args: { view: 'cards', initialRows: makeRuns(6) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByTestId('data-card')).toHaveLength(6);
  },
};

// Phones load with skeleton cards in the cards' frame.
export const PhoneLoading: Story = {
  args: { initialRows: [], loading: true },
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getAllByTestId('skeleton-card')).toHaveLength(4));
    await expect(c.getByTestId('table-search')).toBeVisible();
  },
};

// tree nests rows under their parent (categories and sub-categories): a
// chevron folds a parent open or closed, siblings sort within their parent,
// search keeps a match's ancestors (all open), and a page counts top-level rows.
const treeNames = (root: HTMLElement) =>
  [...root.querySelectorAll('[data-testid="data-row"]')].map((tr) => tr.children[0]?.textContent ?? '');

export const Tree: Story = {
  render: () => <CategoryTree />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('data-row')).toHaveLength(14);
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–4 of 4');
    const otc = c.getByRole('button', { name: 'Collapse Over the counter' });
    await expect(otc).toHaveAttribute('aria-expanded', 'true');
    await expect(c.getAllByTestId('data-row')[1]).toHaveAttribute('data-depth', '1');
    await userEvent.click(otc);
    await expect(c.getAllByTestId('data-row')).toHaveLength(11);
    await expect(c.getByRole('button', { name: 'Expand Over the counter' })).toHaveAttribute('aria-expanded', 'false');
    // Sorting by name keeps children under their parent, sorted among themselves.
    await userEvent.click(c.getByRole('button', { name: 'Category' }));
    const names = treeNames(canvasElement);
    await expect(names[0]).toBe('Cosmetics & care');
    await expect(names[2]).toBe('Medical devices');
    await expect(names.slice(3, 5)).toEqual(['Bandages & plasters', 'Thermometers']);
  },
};

export const TreeSearch: Story = {
  render: () => <CategoryTree tree={{ parentOf: (r) => r.parent, defaultExpanded: 'none' }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('data-row')).toHaveLength(4);
    await userEvent.type(c.getByTestId('table-search'), 'oral');
    const found = ['Prescription medicines', 'Antibiotics', 'Oral antibiotics'];
    await waitFor(() => expect(treeNames(canvasElement)).toEqual(found));
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–1 of 1');
  },
};

export const TreePages: Story = {
  render: () => <CategoryTree pageSize={2} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('table-range')).toHaveTextContent('1–2 of 4');
    await userEvent.click(c.getByRole('button', { name: /^last page/ }));
    const last = ['Medical devices', 'Thermometers', 'Bandages & plasters', 'Cosmetics & care', 'Skin care'];
    await expect(treeNames(canvasElement)).toEqual(last);
  },
};

export const PhoneTree: Story = {
  render: () => <CategoryTree />,
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const cards = c.getAllByTestId('data-card');
    await expect(cards).toHaveLength(14);
    await expect(cards[1]).toHaveAttribute('data-depth', '1');
    await userEvent.click(c.getByRole('button', { name: 'Collapse Prescription medicines' }));
    await expect(c.getAllByTestId('data-card')).toHaveLength(10);
  },
};
