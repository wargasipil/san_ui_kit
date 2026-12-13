import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DetailDemo } from '../../../fixtures/DetailDemo';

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

// Phone inside AppShell: chips under the name, the actions in the top bar,
// the selected chip scrolls into view.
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
    await expect(c.getByTestId('top-main-action')).toHaveAccessibleName('Edit');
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

// Without AppShell, phones keep the actions under the name.
export const PhoneAlone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('detail-actions')).toBeVisible();
    await expect(c.getByTestId('detail-chips')).toBeVisible();
  },
};
