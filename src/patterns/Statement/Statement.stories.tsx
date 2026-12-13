import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { StatementDemo } from '../../../fixtures/StatementDemo';
import { compareLine } from './format';
import { Statement } from './Statement';

const meta = {
  title: 'Patterns/Statement',
  component: StatementDemo,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof StatementDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };
const body = within(document.body);

// The profit and loss: centred heading, brackets for costs, the change
// column green up and red down, subtotals and the double-underlined total.
export const ProfitAndLoss: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Profit and loss');
    await expect(c.getByTestId('statement-period')).toHaveTextContent('For the year ended 31 December 2026 · in Rupiah');
    const table = c.getByTestId('statement-table');
    await expect(table).toHaveTextContent('(12,300,000)');
    await expect(table).toHaveTextContent('92,383,000');
    const net = c.getByTestId('statement-total');
    await expect(net).toHaveTextContent('Net profit');
    await expect(within(net).getByTestId('statement-change')).toHaveAttribute('data-direction', 'up');
    const wages = c.getByRole('rowheader', { name: 'Wages' }).closest('tr')!;
    await expect(within(wages as HTMLElement).getByTestId('statement-change')).toHaveAttribute('data-direction', 'down');
    await expect(c.queryByTestId('statement-final')).toBeNull();
  },
};

// A group folds: its accounts go and its heading shows the group's sum.
export const FoldGroup: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const fold = c.getByTestId('statement-fold-expenses');
    await expect(fold).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(fold);
    await expect(fold).toHaveAttribute('aria-expanded', 'false');
    await expect(c.queryByRole('rowheader', { name: 'Wages' })).toBeNull();
    await expect(c.getByTestId('statement-group-expenses')).toHaveTextContent('(157,600,000)');
    await userEvent.click(fold);
    await expect(c.getByRole('rowheader', { name: 'Wages' })).toBeVisible();
  },
};

// An account's amount opens the transactions behind it.
export const OpenTransactions: Story = {
  globals: desktop,
  args: { onOpen: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: /1,032,400,000, open the transactions of Sales, 2026/ }));
    await expect(args.onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'sales', index: 0, label: 'Sales' }));
  },
};

// The stacked balance sheet with its balance check, as of the last day.
export const BalanceSheet: Story = {
  globals: desktop,
  args: { statement: 'balance' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('statement-period')).toHaveTextContent('As of 31 December 2026');
    await expect(c.getAllByTestId('statement-section')).toHaveLength(2);
    await expect(c.getByTestId('statement-check')).toHaveAttribute('data-balanced', 'true');
    await expect(c.getByTestId('statement-check')).toHaveTextContent('Balanced: assets = liabilities + equity');
    await expect(c.queryByText('Change')).toBeNull();
  },
};

// Totals that differ turn the check red with the difference and the column.
export const Unbalanced: Story = {
  globals: desktop,
  render: () => (
    <Statement.Root columns={[{ id: 'a', label: '2026' }]}>
      <Statement.Columns>
        <Statement.Total label="Total assets" values={[500]} />
        <Statement.Total label="Total liabilities and equity" values={[450]} />
      </Statement.Columns>
      <Statement.CheckLine a={[500]} b={[450]} />
    </Statement.Root>
  ),
  play: async ({ canvasElement }) => {
    const check = within(canvasElement).getByTestId('statement-check');
    await expect(check).toHaveAttribute('data-balanced', 'false');
    await expect(check).toHaveTextContent('differ by 50 in 2026');
  },
};

// The period kind follows the switch: the line and the columns change.
export const PeriodKinds: Story = {
  globals: desktop,
  args: { onKindChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('statement-kind-month'));
    await expect(args.onKindChange).toHaveBeenCalledWith({ kind: 'month' });
    await expect(c.getByTestId('statement-kind-month')).toHaveAttribute('aria-pressed', 'true');
    await expect(c.getByTestId('statement-period')).toHaveTextContent('For the month of December 2026');
    await expect(c.getByRole('columnheader', { name: 'Nov 2026' })).toBeVisible();
    await userEvent.click(c.getByTestId('statement-kind-week'));
    await expect(c.getByTestId('statement-period')).toHaveTextContent('For the week 28 December 2026 – 3 January 2027');
    await userEvent.click(c.getByTestId('statement-kind-day'));
    await expect(c.getByTestId('statement-period')).toHaveTextContent('For the day 31 December 2026');
  },
};

// The compare switch drops the previous period and the change column.
export const CompareOff: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText('vs 2025'));
    await waitFor(() => expect(c.queryByRole('columnheader', { name: '2025' })).toBeNull());
    await expect(c.queryByRole('columnheader', { name: 'Change' })).toBeNull();
  },
};

// A closed period: the Final badge; the owner's "..." offers Reopen, which
// asks first.
export const FinalOwnerReopens: Story = {
  globals: desktop,
  args: { final: true, onReopen: fn(), onDownloadExcel: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('statement-final')).toHaveTextContent('Final');
    await userEvent.click(c.getByTestId('statement-more'));
    await waitFor(() => expect(body.getByTestId('statement-more-excel')).toBeVisible());
    await expect(body.queryByTestId('statement-more-close')).toBeNull();
    await userEvent.click(body.getByTestId('statement-more-reopen'));
    const dialog = await body.findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Reopen this period?');
    await expect(args.onReopen).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Reopen' }));
    await waitFor(() => expect(args.onReopen).toHaveBeenCalledOnce());
  },
};

// An admin sees no Reopen: the "..." holds only Excel.
export const FinalAdmin: Story = {
  globals: desktop,
  args: { final: true, owner: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('statement-more'));
    await waitFor(() => expect(body.getByTestId('statement-more-excel')).toBeVisible());
    await expect(body.queryByTestId('statement-more-reopen')).toBeNull();
    await userEvent.keyboard('{Escape}');
  },
};

// An open period offers "Close period" in the "..." menu; Download PDF is outline.
export const ClosePeriod: Story = {
  globals: desktop,
  args: { onClosePeriod: fn(), onDownloadPdf: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('statement-pdf'));
    await expect(args.onDownloadPdf).toHaveBeenCalledOnce();
    await userEvent.click(c.getByTestId('statement-more'));
    await userEvent.click(await body.findByTestId('statement-more-close'));
    await expect(args.onClosePeriod).toHaveBeenCalledOnce();
  },
};

// The paper copy: letterhead with the tax number, signatures, Final footer.
export const PrintPreview: Story = {
  globals: desktop,
  args: { final: true, print: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const paper = c.getByTestId('statement-print');
    await expect(paper).toHaveTextContent('Tax ID 01.234.567.8-901.000');
    await expect(c.getByTestId('statement-signatures')).toHaveTextContent('Prepared by');
    await expect(c.getByTestId('statement-signatures')).toHaveTextContent('Approved by');
    await expect(c.getByTestId('statement-print-footer')).toHaveTextContent('Final');
    // A still copy: no fold chevrons, no amount links, no buttons.
    await expect(paper.querySelectorAll('button')).toHaveLength(0);
    await expect(paper.querySelectorAll('[data-statement-fold], th svg')).toHaveLength(0);
    await expect(within(paper).getByRole('rowheader', { name: 'Operating expenses' })).toBeVisible();
  },
};

// Phones (rule 7): one column with no sideways scroll, the account left and
// the amount right on the same line; with compare on, a small line under the
// amount names the previous period, then the change.
export const PhoneCompare: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const scroll = c.getByTestId('statement-scroll');
    await expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth + 1);
    const label = c.getByRole('rowheader', { name: 'Sales' });
    const row = label.closest('tr') as HTMLElement;
    const cells = row.querySelectorAll('td');
    // The current amount sits on the label's line, right of it.
    const l = label.getBoundingClientRect();
    const now = cells[0].getBoundingClientRect();
    await expect(now.left).toBeGreaterThan(l.left);
    await expect(Math.abs(now.top - l.top)).toBeLessThan(8);
    // The previous period's line under it, then the change.
    await expect(cells[1]).toHaveTextContent(compareLine('2025', 921800000, 'en'));
    await expect(within(row).getByTestId('statement-compare-label')).toBeVisible();
    await expect(cells[1].getBoundingClientRect().top).toBeGreaterThan(now.top);
    await expect(within(row).getByTestId('statement-change')).toHaveAttribute('data-direction', 'up');
    await expect(within(row).getByTestId('statement-change')).toBeVisible();
    // The header: one period button and the compare switch; no kinds row.
    await expect(c.getByTestId('statement-period-button')).toHaveTextContent('Yearly · 2026');
    await expect(c.queryByTestId('statement-kind')).toBeNull();
    await expect(c.getByTestId('statement-compare')).toBeVisible();
    await expect(c.getByTestId('statement-pdf')).toHaveAccessibleName('Download PDF');
  },
};

// Compare off: one clean column, no compare lines and no change.
export const PhoneNoCompare: Story = {
  globals: phone,
  args: { compare: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryAllByTestId('statement-compare-label')).toHaveLength(0);
    await expect(c.queryAllByTestId('statement-change')).toHaveLength(0);
    const scroll = c.getByTestId('statement-scroll');
    await expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth + 1);
    await expect(c.getByTestId('statement-total')).toHaveTextContent('Net profit');
  },
};

// The period button opens a sheet with the kinds; the compare line follows
// the kind (the previous month).
export const PhonePeriodSheet: Story = {
  globals: phone,
  args: { onKindChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('statement-period-button'));
    const sheet = within(await body.findByTestId('statement-period-sheet'));
    await waitFor(() => expect(sheet.getByRole('heading', { name: 'Period' })).toBeVisible());
    await userEvent.click(sheet.getByTestId('statement-kind-month'));
    await expect(args.onKindChange).toHaveBeenCalledWith({ kind: 'month' });
    await expect(sheet.getByTestId('statement-kind-month')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(sheet.getByTestId('statement-period-done'));
    await waitFor(() => expect(body.queryByTestId('statement-period-sheet')).toBeNull());
    await expect(c.getByTestId('statement-period-button')).toHaveTextContent('Monthly · Dec 2026');
    const row = c.getByRole('rowheader', { name: 'Sales' }).closest('tr') as HTMLElement;
    await expect(within(row).getByTestId('statement-compare-label')).toHaveTextContent('Nov 2026:');
  },
};

// The balance sheet on a phone: the same one column, the balance check kept.
export const PhoneBalance: Story = {
  globals: phone,
  args: { statement: 'balance' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const scroll = c.getByTestId('statement-scroll');
    await expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth + 1);
    const row = c.getByRole('rowheader', { name: 'Cash and bank' }).closest('tr') as HTMLElement;
    await expect(row.querySelectorAll('td')[1]).toHaveTextContent(compareLine('31 Dec 2025', 151200000, 'en'));
    await expect(c.getByTestId('statement-check')).toBeVisible();
    await expect(c.getByTestId('statement-check')).toHaveAttribute('data-balanced', 'true');
  },
};

// Inside AppShell on a phone, Download PDF and "..." sit in the top bar (a
// plain brand icon, not a solid button); the header leaves them out.
export const PhoneTopBar: Story = {
  globals: phone,
  args: { shell: true, onDownloadPdf: fn(), onDownloadExcel: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('statement-pdf')).toBeNull();
    await expect(c.queryByTestId('statement-more')).toBeNull();
    const pdf = c.getByTestId('top-main-action');
    await expect(pdf).toHaveAccessibleName('Download PDF');
    await userEvent.click(pdf);
    await expect(args.onDownloadPdf).toHaveBeenCalledOnce();
    await userEvent.click(c.getByTestId('top-more'));
    await userEvent.click(await body.findByTestId('top-more-excel'));
    await expect(args.onDownloadExcel).toHaveBeenCalledOnce();
  },
};

// The same page in AppShell on desktop: the actions stay in the header, once.
export const DesktopInShell: Story = {
  globals: desktop,
  args: { shell: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('statement-pdf')).toBeVisible();
    await expect(c.queryByTestId('page-actions')).toBeNull();
    await expect(c.getByTestId('statement-kind')).toBeVisible();
  },
};
