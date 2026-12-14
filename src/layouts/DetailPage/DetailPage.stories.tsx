import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataTable, DetailPage, useT } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DetailDemo } from '../../../fixtures/DetailDemo';
import { DocumentDemo } from '../../../fixtures/DocumentDemo';
import { makeRuns, type Run } from '../../../fixtures/runs';
import { type RunKey, useRunColumns } from '../../../fixtures/RunsTable';
import type { StoryKey } from '../../../fixtures/storyMessages';

const meta = {
  title: 'Layouts/DetailPage',
  component: DetailDemo,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof DetailDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };

// Desktop: the header, the warning bar, the rail with its groups and the
// summary; the Batches count is amber.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Paracetamol 500 mg');
    await expect(c.getByTestId('detail-rail')).toBeVisible();
    await expect(c.getByTestId('detail-chips')).not.toBeVisible();
    await expect(c.getByTestId('tab-summary')).toHaveAttribute('aria-current', 'true');
    await expect(c.getByTestId('panel-summary')).toBeVisible();
    await expect(c.getByTestId('tab-count-batches')).toHaveAttribute('data-tone', 'action');
    await expect(c.getByTestId('tab-count-batches')).toHaveTextContent('4, needs action');
    await expect(c.getByTestId('tab-count-units')).toHaveAttribute('data-tone', 'plain');
    await expect(c.getByTestId('detail-main-action')).toHaveTextContent('Edit');
    await expect(c.getByTestId('detail-more')).toBeVisible();
    // The urgent warning comes first, the other behind "+1 more".
    await expect(c.getByTestId('warning-bar')).toHaveAttribute('data-severity', 'urgent');
    await expect(c.getByTestId('warning-urgent')).toBeVisible();
    await expect(c.queryByTestId('warning-soon')).toBeNull();
    await expect(c.getByTestId('warning-toggle')).toHaveTextContent('+1 more');
  },
};

// A tab click shows its panel and moves the rail's mark.
export const SwitchTabs: Story = {
  globals: desktop,
  args: { onValueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('tab-movements'));
    await expect(c.getByTestId('tab-movements')).toHaveAttribute('aria-current', 'true');
    await expect(c.getByTestId('tab-summary')).not.toHaveAttribute('aria-current');
    await expect(c.getByTestId('panel-movements')).toBeVisible();
    await expect(c.queryByTestId('panel-summary')).toBeNull();
    await expect(c.getByRole('heading', { level: 2 })).toHaveTextContent('Movements');
    await expect(args.onValueChange).toHaveBeenCalledWith({ value: 'movements' });
  },
};

// PanelCard: the tab's content sits in a white card with a border; its title
// row holds the title, the small count and the action; a FactList inside the
// card drops its own box (no card in the card).
export const PanelCard: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const facts = getComputedStyle(c.getByTestId('fact-list'));
    await expect(facts.borderTopWidth).toBe('0px');
    await userEvent.click(c.getByTestId('tab-batches'));
    const panel = c.getByTestId('panel-batches');
    const style = getComputedStyle(panel);
    await expect(style.borderTopWidth).toBe('1px');
    await expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(Number.parseFloat(style.paddingTop)).toBeGreaterThanOrEqual(12);
    const row = within(c.getByTestId('panel-title-row'));
    await expect(row.getByRole('heading', { level: 2 })).toHaveTextContent('Batches');
    await expect(row.getByTestId('panel-count')).toHaveTextContent('4 batches');
    await expect(row.getByRole('button', { name: 'Add batch' })).toBeVisible();
    await expect(panel).toHaveAccessibleName('Batches');
  },
};

// A DataTable in a tab's card draws no card of its own (the panel is the
// white box): no border, no padding, no fill.
function PanelWithTable() {
  const { t } = useT<StoryKey>();
  const columns = useRunColumns();
  return (
    <DetailPage.Root tabs={[{ value: 'batches', label: t('story.detail.batches') }]}>
      <DetailPage.Header title="Paracetamol 500 mg" />
      <DetailPage.Tabs>
        <DetailPage.Panel value="batches">
          <DataTable.Root<Run, RunKey> rows={makeRuns(3)} columns={columns} rowKey={(r) => r.id} label={t('story.runs')} />
        </DetailPage.Panel>
      </DetailPage.Tabs>
    </DetailPage.Root>
  );
}

export const PanelTableHasNoCard: Story = {
  globals: desktop,
  render: () => <PanelWithTable />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const root = within(c.getByTestId('panel-batches')).getByTestId('data-table');
    await expect(root).toHaveAttribute('data-surface', 'plain');
    const style = getComputedStyle(root);
    await expect(style.borderTopWidth).toBe('0px');
    await expect(style.paddingLeft).toBe('0px');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  },
};

// The warning's link opens the tab that holds it; "+1 more" opens the rest.
export const WarningOpensTab: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('warning-toggle'));
    await expect(c.getByTestId('warning-soon')).toBeVisible();
    await expect(c.getByTestId('warning-toggle')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(c.getByTestId('warning-link-urgent'));
    await expect(c.getByTestId('tab-batches')).toHaveAttribute('aria-current', 'true');
    await expect(c.getByTestId('panel-batches')).toBeVisible();
    // The bar stays on every tab.
    await expect(c.getByTestId('warning-bar')).toBeVisible();
  },
};

// Scrolling the header away shows the one-line header; scrolling back hides it.
export const StickyHeader: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const compact = c.getByTestId('detail-compact');
    await expect(compact).not.toHaveAttribute('data-shown');
    await expect(compact).toHaveAttribute('aria-hidden', 'true');
    window.scrollTo(0, 700);
    await waitFor(() => expect(compact).toHaveAttribute('data-shown'));
    await expect(compact).not.toHaveAttribute('aria-hidden');
    await waitFor(() => expect(c.getByTestId('compact-main-action')).toBeVisible());
    // The other actions are icon buttons named by their label.
    await expect(c.getByTestId('compact-action-print')).toHaveAccessibleName('Print barcode');
    await expect(c.getByTestId('detail-rail')).toBeVisible();
    window.scrollTo(0, 0);
    await waitFor(() => expect(compact).not.toHaveAttribute('data-shown'));
  },
};

// A cashier sees no Edit, no "..." menu and no Manufacturers tab: hidden, not disabled.
export const Cashier: Story = {
  globals: desktop,
  args: { cashier: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('detail-main-action')).toBeNull();
    await expect(c.queryByTestId('detail-more')).toBeNull();
    await expect(c.queryByTestId('tab-makers')).toBeNull();
    await expect(c.getByTestId('tab-label')).toBeVisible();
    await expect(c.getByTestId('detail-action-print')).toBeVisible();
  },
};

// A link to a tab the role cannot open shows the summary.
export const HiddenTabFallsBack: Story = {
  globals: desktop,
  args: { cashier: true, defaultValue: 'makers' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('tab-summary')).toHaveAttribute('aria-current', 'true');
    await expect(c.getByTestId('panel-summary')).toBeVisible();
  },
};

// Inside AppShell on desktop.
export const InAppShell: Story = {
  globals: desktop,
  args: { shell: true },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('detail-rail')).toBeVisible();
    await expect(c.getByTestId('detail-main-action')).toBeVisible();
    await expect(c.getByTestId('detail-back')).toBeVisible();
  },
};

// Phone inside AppShell: chips under the name, the actions in the bottom
// action bar, the selected chip scrolls into view.
export const Phone: Story = {
  globals: phone,
  args: { shell: true },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const chips = c.getByTestId('detail-chips');
    await expect(chips).toBeVisible();
    await expect(c.getByTestId('detail-rail')).not.toBeVisible();
    await expect(c.getByTestId('detail-actions')).not.toBeVisible();
    await expect(c.getByTestId('bar-main-action')).toHaveTextContent('Edit');
    await expect(c.getByTestId('chip-summary')).toHaveAttribute('aria-current', 'true');
    // Desktop order, groups dropped, the amber count kept.
    const order = [...chips.querySelectorAll('button')].map((b) => b.dataset.testid);
    const first = ['chip-summary', 'chip-units', 'chip-bulk', 'chip-discounts', 'chip-batches'];
    await expect(order.slice(0, 5)).toEqual(first);
    await expect(within(chips).getByTestId('chip-count-batches')).toHaveAttribute('data-tone', 'action');
    // The last chip is out of view; selecting it scrolls the row.
    await userEvent.click(c.getByTestId('chip-label'));
    await waitFor(() => {
      const row = chips.getBoundingClientRect();
      const chip = c.getByTestId('chip-label').getBoundingClientRect();
      expect(chip.right).toBeLessThanOrEqual(row.right + 1);
      expect(chip.left).toBeGreaterThanOrEqual(row.left - 1);
    });
    await expect(c.getByTestId('panel-label')).toBeVisible();
  },
};

// Phone inside AppShell: the main action solid on the right of the bottom
// action bar, the first other action outline on its left, the rest in the top
// bar's "..."; no navigation bar. The header (name, status) stays in the page.
export const PhoneActionBar: Story = {
  globals: phone,
  args: { shell: true },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bar = c.getByTestId('action-bar');
    await expect(bar).toBeVisible();
    const other = within(bar).getByTestId('bar-other-action');
    const main = within(bar).getByTestId('bar-main-action');
    await expect(other).toHaveTextContent('Print barcode');
    await expect(main).toHaveTextContent('Edit');
    await expect(other.getBoundingClientRect().left).toBeLessThan(main.getBoundingClientRect().left);
    await expect(c.getByTestId('bottom-bar')).not.toBeVisible();
    await expect(c.queryByTestId('top-main-action')).toBeNull();
    await expect(c.getByTestId('top-title')).toHaveTextContent('All runs');
    await expect(c.getByTestId('detail-header').querySelector('h1')).toBeVisible();
    await userEvent.click(c.getByTestId('top-more'));
    const archive = await within(document.body).findByTestId('top-more-archive');
    await waitFor(() => expect(archive).toBeVisible());
    // The page keeps clear of the bar.
    const content = c.getByRole('main');
    await expect(parseFloat(getComputedStyle(content).paddingBottom)).toBeGreaterThanOrEqual(bar.offsetHeight);
  },
};

// A cashier has no Edit: Print barcode alone takes the whole bar.
export const PhoneActionBarOneButton: Story = {
  globals: phone,
  args: { shell: true, cashier: true },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bar = c.getByTestId('action-bar');
    const other = within(bar).getByTestId('bar-other-action');
    await expect(within(bar).queryByTestId('bar-main-action')).toBeNull();
    await expect(other).toHaveTextContent('Print barcode');
    await expect(other.getBoundingClientRect().width).toBeGreaterThan(innerWidth - 40);
    await expect(c.queryByTestId('top-more')).toBeNull();
  },
};

// Phone: a warning's link selects the Batches chip and scrolls it into view.
export const PhoneWarningLink: Story = {
  globals: phone,
  args: { shell: true },
  parameters: { layout: 'fullscreen' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('warning-link-urgent'));
    await expect(c.getByTestId('chip-batches')).toHaveAttribute('aria-current', 'true');
    await waitFor(() => {
      const row = c.getByTestId('detail-chips').getBoundingClientRect();
      const chip = c.getByTestId('chip-batches').getBoundingClientRect();
      expect(chip.right).toBeLessThanOrEqual(row.right + 1);
    });
  },
};

// A document (a sale): one page without tabs, the lines in a white card on
// the left, the payment and info cards on the right.
export const Document: Story = {
  globals: desktop,
  render: () => <DocumentDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('detail-rail')).toBeNull();
    const items = c.getByTestId('card-items').getBoundingClientRect();
    const side = c.getByTestId('detail-document-side').getBoundingClientRect();
    await expect(side.left).toBeGreaterThan(items.right);
    await expect(Math.abs(side.top - items.top)).toBeLessThan(2);
    await expect(c.getByRole('region', { name: 'Payment' })).toBeVisible();
    await expect(getComputedStyle(c.getByTestId('card-items')).borderTopWidth).toBe('1px');
  },
};

// On phones the side follows the lines.
export const DocumentPhone: Story = {
  globals: phone,
  render: () => <DocumentDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const items = c.getByTestId('card-items').getBoundingClientRect();
    const side = c.getByTestId('detail-document-side').getBoundingClientRect();
    await expect(side.top).toBeGreaterThan(items.bottom);
  },
};

// Without AppShell, phones keep the actions under the name.
export const PhoneAlone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('detail-actions')).toBeVisible();
    await expect(c.getByTestId('detail-chips')).toBeVisible();
    await expect(c.queryByTestId('action-bar')).toBeNull();
  },
};
