import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { SettingsDemo } from '../../../fixtures/SettingsDemo';

const meta = {
  title: 'Layouts/SettingsPage',
  component: SettingsDemo,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SettingsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };
const body = () => within(document.body);

// Desktop: the grouped menu with the open section filled, the section's card
// with label and help on the left and the control on the right; no bar.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('settings-menu')).toBeVisible();
    await expect(c.getByTestId('settings-list')).not.toBeVisible();
    await expect(c.getByTestId('settings-menu-general')).toHaveAttribute('aria-current', 'page');
    await expect(c.getByRole('heading', { level: 2, name: 'Shop' })).toBeVisible();
    await expect(c.getByLabelText('App name')).toHaveValue('Apotek Sehat');
    await expect(c.queryByTestId('settings-unsaved-bar')).toBeNull();
    await expect(c.queryByTestId('settings-back-row')).not.toBeVisible();
  },
};

// A change shows the dark bar with the count; Discard puts the value back.
export const UnsavedBar: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByTestId('demo-name'), ' Jaya');
    await expect(c.getByTestId('settings-unsaved-bar')).toHaveTextContent('1 unsaved change');
    await userEvent.click(c.getByTestId('demo-scan'));
    await expect(c.getByTestId('settings-unsaved-bar')).toHaveTextContent('2 unsaved changes');
    await userEvent.click(c.getByTestId('settings-discard'));
    await expect(c.queryByTestId('settings-unsaved-bar')).toBeNull();
    await expect(c.getByTestId('demo-name')).toHaveValue('Apotek Sehat');
  },
};

// Save saves the page: the bar goes away and the new value stays.
export const Save: Story = {
  globals: desktop,
  args: { onSave: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.clear(c.getByTestId('demo-name'));
    await userEvent.type(c.getByTestId('demo-name'), 'Apotek Sehat Jaya');
    await userEvent.click(c.getByTestId('settings-save'));
    await waitFor(() => expect(c.queryByTestId('settings-unsaved-bar')).toBeNull());
    await expect(args.onSave).toHaveBeenCalledWith({ name: 'Apotek Sehat Jaya', scan: true });
    await expect(c.getByTestId('demo-name')).toHaveValue('Apotek Sehat Jaya');
  },
};

// Leaving a section with unsaved changes asks first: Stay here keeps them,
// Leave throws them away and opens the other section.
export const LeaveAsks: Story = {
  globals: desktop,
  args: { onValueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByTestId('demo-name'), ' Jaya');
    await userEvent.click(c.getByTestId('settings-menu-backups'));
    const dialog = await body().findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Leave without saving?');
    await userEvent.click(body().getByRole('button', { name: 'Stay here' }));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull());
    await expect(c.getByTestId('settings-menu-general')).toHaveAttribute('aria-current', 'page');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(c.getByTestId('settings-menu-backups'));
    await userEvent.click(await body().findByRole('button', { name: 'Leave' }));
    await waitFor(() => expect(c.getByTestId('settings-menu-backups')).toHaveAttribute('aria-current', 'page'));
    await expect(args.onValueChange).toHaveBeenCalledWith({ value: 'backups' });
    await expect(c.queryByTestId('settings-unsaved-bar')).toBeNull();
  },
};

// The danger card: a red border and a red title; its action asks to type the
// shop's name before Restore works.
export const DangerCard: Story = {
  globals: desktop,
  args: { start: 'backups' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const card = c.getByTestId('settings-card');
    await expect(card).toHaveAttribute('data-tone', 'danger');
    await expect(getComputedStyle(c.getByRole('heading', { name: 'Restore from backup' })).color).not.toBe(
      getComputedStyle(c.getByTestId('settings-menu-backups')).color,
    );
    await userEvent.click(c.getByTestId('demo-restore'));
    const button = await body().findByTestId('confirm-button');
    await expect(button).toBeDisabled();
    await userEvent.type(body().getByTestId('confirm-type-input'), 'Apotek Sehat');
    await expect(button).not.toBeDisabled();
    await userEvent.click(body().getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull());
  },
};

// Phones without an open section: the grouped list with each section's
// current value; a row opens its section full screen under a back row.
export const PhoneList: Story = {
  globals: phone,
  args: { start: null },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('settings-list')).toBeVisible();
    await expect(c.getByTestId('settings-menu')).not.toBeVisible();
    await expect(c.getByTestId('settings-content')).not.toBeVisible();
    await expect(c.getByTestId('settings-summary-general')).toHaveTextContent('Apotek Sehat');
    await expect(c.queryByTestId('settings-summary-printing')).toBeNull();
    await userEvent.click(c.getByTestId('settings-open-general'));
    await expect(c.getByTestId('settings-list')).not.toBeVisible();
    await expect(c.getByTestId('settings-back-row')).toHaveTextContent('General');
    await expect(c.getByTestId('demo-name')).toBeVisible();
    await userEvent.click(c.getByTestId('settings-back'));
    await expect(c.getByTestId('settings-list')).toBeVisible();
  },
};

// Phones in a section: the label above the field, a switch row stays inline,
// and the unsaved bar is the bottom bar with the short count.
export const PhoneSection: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const label = c.getByText('App name').getBoundingClientRect();
    const field = c.getByTestId('demo-name').getBoundingClientRect();
    await expect(label.bottom).toBeLessThanOrEqual(field.top + 1);
    const scanLabel = c.getByText('Prescription scan required').getBoundingClientRect();
    const scan = c.getByTestId('demo-scan').getBoundingClientRect();
    await expect(scan.left).toBeGreaterThan(scanLabel.right);
    await userEvent.type(c.getByTestId('demo-name'), ' Jaya');
    const bar = c.getByTestId('settings-unsaved-bar');
    await expect(bar).toHaveTextContent('1 change');
    await expect(getComputedStyle(bar).position).toBe('fixed');
  },
};
