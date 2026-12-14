import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuickFilter } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

const items = [
  { value: 'active', label: 'Active', count: 12 },
  { value: 'done', label: 'Done', count: 1284 },
  { value: 'expired', label: 'Expired', count: 9, tone: 'action' as const },
  { value: 'all', label: 'All' },
];

const meta = {
  title: 'Components/QuickFilter',
  component: QuickFilter,
  args: { items, label: 'Status', defaultValue: 'active', onValueChange: fn() },
} satisfies Meta<typeof QuickFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

// One radio group: the selected chip is checked and the only one in the tab
// order; counts are grouped in the user's language.
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('radiogroup', { name: 'Status' })).toBeVisible();
    await expect(c.getByTestId('quick-active')).toHaveAttribute('aria-checked', 'true');
    await expect(c.getByTestId('quick-active')).toHaveAttribute('tabindex', '0');
    await expect(c.getByTestId('quick-done')).toHaveAttribute('tabindex', '-1');
    await expect(c.getByTestId('quick-done')).toHaveTextContent('Done1,284');
    await expect(c.getByTestId('quick-all')).toHaveTextContent(/^All$/);
  },
};

// A click and the arrow keys move the selection and report it.
export const Select: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('quick-done'));
    await expect(c.getByTestId('quick-done')).toHaveAttribute('aria-checked', 'true');
    await expect(args.onValueChange).toHaveBeenCalledWith({ value: 'done' });
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByTestId('quick-expired')).toHaveAttribute('aria-checked', 'true');
    await expect(c.getByTestId('quick-expired')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(c.getByTestId('quick-all')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(c.getByTestId('quick-active')).toHaveAttribute('aria-checked', 'true');
  },
};

// phone="chips" keeps the chip row on phones: 44 px high, scrolling sideways.
export const PhoneChips: Story = {
  args: { phone: 'chips' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByTestId('quick-active');
    await expect(chip.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await expect(within(canvasElement).queryByTestId('quick-filter-button')).toBeNull();
  },
};

// Phones (phone 'auto'): one status button with the current item and its
// count opens a bottom sheet listing every item; picking one selects it,
// closes the sheet and puts focus back on the button.
export const PhoneButton: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const body = within(document.body);
    await expect(c.queryByRole('radiogroup')).toBeNull();
    const button = c.getByTestId('quick-filter-button');
    await expect(button).toHaveTextContent('Active 12');
    await expect(button).toHaveAccessibleName('Status: Active, 12');
    await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await expect(button.getBoundingClientRect().width).toBeGreaterThan(300);

    await userEvent.click(button);
    const sheet = await body.findByTestId('quick-filter-sheet');
    await waitFor(() => expect(sheet).toBeVisible());
    await expect(within(sheet).getByRole('heading', { name: 'Status' })).toBeVisible();
    const rows = within(sheet).getAllByRole('radio');
    await expect(rows.map((r) => r.textContent)).toEqual(['Active 12', 'Done 1,284', 'Expired 9', 'All']);
    await expect(rows[0]).toHaveAttribute('aria-checked', 'true');
    await expect(rows[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await waitFor(() => expect(rows[0]).toHaveFocus());

    // The arrow keys move between rows; Enter picks one.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(within(sheet).getByTestId('quick-option-expired')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith({ value: 'expired' });
    await waitFor(() => expect(body.queryByTestId('quick-filter-sheet')).toBeNull());
    await expect(button).toHaveTextContent('Expired 9');
    await expect(button).toHaveAccessibleName('Status: Expired, 9');
    await waitFor(() => expect(button).toHaveFocus());

    // A tap picks too.
    await userEvent.click(button);
    await userEvent.click(await body.findByTestId('quick-option-done'));
    await waitFor(() => expect(body.queryByTestId('quick-filter-sheet')).toBeNull());
    await expect(button).toHaveTextContent('Done 1,284');
  },
};
