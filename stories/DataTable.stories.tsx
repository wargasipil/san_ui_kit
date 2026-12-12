import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { EmptyState } from '../src';
import { makeRuns } from './data';
import { RunsTable } from './runsTable';

const meta = {
  title: 'Components/DataTable',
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
  args: { defaultSelected: ['run-0095', 'run-0094', 'run-0092'] },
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
    empty: <EmptyState title="No runs yet" description="Runs appear here when a workflow starts." />,
  },
};

export const Loading: Story = {
  args: { initialRows: [], loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Loading…');
  },
};

export const LoadingWithRows: Story = {
  args: { initialRows: makeRuns(12), loading: true },
};

export const OnePage: Story = {
  args: { initialRows: makeRuns(8), selectable: false, onDeleteAll: undefined, onDeleteSelected: undefined },
};

export const LongText: Story = {
  args: {
    initialRows: makeRuns(6).map((r, i) => ({
      ...r,
      name: i % 2 ? `${r.name} with a much longer description that keeps going to test how the cell wraps` : r.name,
    })),
  },
};
