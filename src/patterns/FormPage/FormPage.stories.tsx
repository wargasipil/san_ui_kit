import type { Meta, StoryObj } from '@storybook/react-vite';
import { toast } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ProductForm } from '../../../fixtures/ProductForm';

// FormPage: a big form on its own page. The section list on the left lights
// up the section in view and shows each section's errors; the save bar is
// stuck to the bottom with Cancel, "Save and add another" and Save. On phones
// the form is full screen with Cancel and Save in its top bar and the
// sections as chips.

const meta = {
  title: 'Patterns/FormPage',
  component: ProductForm,
  args: { onSave: fn(), onCancel: fn() },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ProductForm>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };

// Desktop: five sections in the list (one optional), the save bar's three buttons.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('form-page')).toHaveAttribute('data-layout', 'page');
    const nav = within(c.getByRole('navigation', { name: 'Form sections' }));
    await waitFor(() => expect(nav.getAllByRole('button')).toHaveLength(5));
    await expect(nav.getByRole('button', { name: 'Opening stock (optional)' })).toBeVisible();
    await expect(nav.getAllByRole('button')[0]).toHaveAttribute('aria-current', 'location');
    await expect(c.getByTestId('form-page-cancel')).toHaveTextContent('Cancel');
    await expect(c.getByTestId('form-page-save-and-new')).toHaveTextContent('Save and add another');
    await expect(c.getByTestId('form-page-save')).toHaveTextContent('Save');
    await expect(c.getByTestId('form-page-status')).toHaveTextContent('');
    await expect(c.queryByTestId('form-page-bar')).toBeNull();
  },
};

// Without onSaveAndNew the save bar has only Cancel and Save; typing marks the form dirty.
export const OnlySave: Story = {
  globals: desktop,
  args: { andNew: false },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('form-page-save-and-new')).toBeNull();
    await userEvent.type(c.getByRole('textbox', { name: /Barcode/ }), '8991234567890');
    await expect(c.getByTestId('form-page-status')).toHaveTextContent('Unsaved changes');
    await userEvent.click(c.getByTestId('form-page-cancel'));
    await expect(args.onCancel).toHaveBeenCalledOnce();
  },
};

// Errors: Save checks the form; the strip's price is under ten tablets, so
// "Units & prices" turns red with "· 1 error" and the focus goes to its field.
export const Errors: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('form-page-save'));
    const entry = c.getByTestId('form-page-nav-units');
    await waitFor(() => expect(entry).toHaveTextContent('Units & prices · 1 error'));
    await expect(entry).toHaveAttribute('data-errors');
    await expect(c.getByText('Cheaper than 10 × tablet: check again')).toBeVisible();
    await waitFor(() => expect(document.activeElement).toHaveAttribute('aria-invalid', 'true'));
    await expect(args.onSave).not.toHaveBeenCalled();
  },
};

// Saving: the pressed Save shows only a spinner; the fields, Cancel and
// "Save and add another" are locked until the save ends; it saves once.
export const Saving: Story = {
  globals: desktop,
  args: { strip: 16000, onSave: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 900))) },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const save = c.getByTestId('form-page-save');
    await userEvent.dblClick(save);
    await expect(save).toHaveAttribute('aria-busy', 'true');
    await expect(c.getByTestId('form-page-fields')).toBeDisabled();
    await expect(c.getByTestId('form-page-cancel')).toBeDisabled();
    await expect(c.getByTestId('form-page-save-and-new')).toBeDisabled();
    await expect(c.getByTestId('form-page-save-and-new')).not.toHaveAttribute('aria-busy');
    await waitFor(() => expect(save).toHaveAttribute('data-loading'));
    await waitFor(() => expect(save).not.toBeDisabled(), { timeout: 3000 });
    await expect(args.onSave).toHaveBeenCalledOnce();
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ strip: '16000' }), false);
    toast.dismiss();
  },
};

// Busy from the app: everything is locked.
export const Busy: Story = {
  globals: desktop,
  args: { busy: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('form-page-fields')).toBeDisabled();
    await expect(c.getByTestId('form-page-save')).toHaveAttribute('aria-busy', 'true');
  },
};

// A failed save unlocks the form and shows an error toast with "Try again".
export const FailedSave: Story = {
  globals: desktop,
  args: { strip: 16000, onSave: fn(() => Promise.reject(new Error('Server did not answer'))) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('form-page-save-and-new'));
    await waitFor(() => expect(body().getByText('Could not save')).toBeVisible());
    await expect(body().getByRole('button', { name: 'Try again' })).toBeVisible();
    await waitFor(() => expect(c.getByTestId('form-page-fields')).not.toBeDisabled());
    toast.dismiss();
  },
};

// Phone: full screen; Cancel, the title and Save in the top bar; the
// sections as chips (red with the count when they have errors); "Save and
// add another" a full-width button at the end of the form.
export const Phone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('form-page')).toHaveAttribute('data-layout', 'phone');
    const bar = within(c.getByTestId('form-page-bar'));
    await expect(bar.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(bar.getByText('Add medicine')).toBeVisible();
    await expect(c.queryByTestId('form-page-save-bar')).toBeNull();
    await expect(c.getByTestId('form-page-save-and-new')).toBeInTheDocument();
    await userEvent.click(bar.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(c.getByTestId('form-page-nav-units')).toHaveTextContent('Units & prices · 1 error'));
  },
};
