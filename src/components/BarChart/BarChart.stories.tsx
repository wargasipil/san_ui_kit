import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart, type BarChartPoint } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';

const money = (v: number) => (v >= 1e6 ? `${Math.round(v / 1e5) / 10}M` : `${Math.round(v / 1e3)}k`);

const week: BarChartPoint[] = [
  { label: 'Tue', value: 3_900_000, compare: 3_600_000 },
  { label: 'Wed', value: 4_300_000, compare: 3_800_000 },
  { label: 'Thu', value: 3_800_000, compare: 3_900_000 },
  { label: 'Fri', value: 4_500_000, compare: 4_000_000 },
  { label: 'Sat', value: 5_000_000, compare: 4_200_000 },
  { label: 'Sun', value: 4_300_000, compare: 4_100_000 },
  { label: 'Mon', value: 4_812_000, compare: 4_296_000 },
];

const fortnight: BarChartPoint[] = Array.from({ length: 14 }, (_, i) => {
  const value = 3_600_000 + ((i * 7) % 5) * 300_000 + i * 40_000;
  return { label: `${i + 1} Dec`, value, line: Math.round(value * 0.25) };
});

const hours: BarChartPoint[] = ['09', '10', '11', '12', '13', '14', '15'].map((label, i) => ({
  label,
  value: [210_000, 340_000, 300_000, 420_000, 510_000, 400_000, 520_000][i],
  compare: [260_000, 300_000, 320_000, 350_000, 380_000, 380_000, 420_000][i],
}));

const meta = {
  title: 'Components/BarChart',
  component: BarChart,
  args: { data: week, label: 'Revenue, last 7 days', highlight: 6, format: money },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

// A week with last week dashed and today solid: one picture for screen
// readers plus a hidden table of the numbers.
export const Week: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('img', { name: 'Revenue, last 7 days' })).toBeVisible();
    await expect(c.getAllByTestId('bar-chart-bar')).toHaveLength(7);
    await expect(c.getAllByTestId('bar-chart-bar')[6]).toHaveAttribute('data-highlight');
    await expect(c.getByTestId('bar-chart-compare')).toBeInTheDocument();
    const table = c.getByRole('table');
    await expect(table).toHaveTextContent('Mon');
    await expect(table).toHaveTextContent('4.8M');
  },
};

// 14 days with a profit line, the y axis and a legend.
export const FortnightWithLine: Story = {
  args: {
    data: fortnight,
    label: 'Revenue and profit, 14 days',
    highlight: 13,
    axis: true,
    legend: { bar: 'Revenue', line: 'Profit' },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('bar-chart-line')).toBeInTheDocument();
    await expect(c.getByTestId('bar-chart-legend')).toHaveTextContent('RevenueProfit');
    await expect(c.getByRole('columnheader', { name: 'Profit' })).toBeInTheDocument();
  },
};

// Sales per hour of a shift.
export const Hourly: Story = {
  args: { data: hours, label: 'My sales per hour', highlight: 6, legend: { bar: 'Today', compare: 'Last week' } },
};

// On a phone-wide box the 14 x labels thin out so they never overlap.
export const Narrow: Story = {
  args: { data: fortnight, label: 'Revenue, 14 days', highlight: 13, axis: true },
  decorators: [(Story) => <div style={{ width: 300 }}>{Story()}</div>],
  play: async ({ canvasElement }) => {
    const labels = within(canvasElement).getAllByTestId('bar-chart-label');
    await expect(labels.length).toBeLessThan(14);
    await expect(labels[labels.length - 1]).toHaveTextContent('14 Dec');
  },
};

// Loading shows skeleton bars (after the kit's 300 ms delay).
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByTestId('loading-area', {}, { timeout: 2000 })).toBeVisible();
  },
};

// No data: the plot keeps its height and says so.
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('bar-chart-empty')).toHaveTextContent('No data yet');
  },
};
