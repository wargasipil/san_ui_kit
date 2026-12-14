import type { Meta, StoryObj } from '@storybook/react-vite';
import { toast } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ProductForm } from '../../../fixtures/ProductForm';

// FormPage: a big form on its own page. The section list on the left lights
// up the section in view and shows each section's errors; the save bar is
// stuck to the bottom with Cancel, "Save and add another" and Save. On phones
// the form is full screen: a back arrow (Cancel) and the title in its top
// bar, the sections as chips, and a bottom bar with the summary line and at
// most two buttons (the outline one on the left, Save on the right).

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

// testIds lists the data-testid of each button inside an element, in order.
const testIds = (el: HTMLElement) => within(el).getAllByRole('button').map((b) => b.dataset.testid);

// notCovered checks the end of the phone form: scrolled to the bottom, the
// last field ends above the bottom bar.
async function notCovered(canvasElement: HTMLElement) {
  const form = within(canvasElement).getByTestId('form-page');
  const fields = form.querySelectorAll('input, textarea');
  const last = fields[fields.length - 1] as HTMLElement;
  form.scrollTo({ top: form.scrollHeight });
  last.scrollIntoView({ block: 'end' });
  const bar = within(canvasElement).getByTestId('form-page-actions');
  await waitFor(() => expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top));
}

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

// A secondary action: "Save draft" is an outline button before Save; it
// saves through the same onSubmit, whose `action` is its value.
export const SecondaryAction: Story = {
  globals: desktop,
  args: { strip: 16000, andNew: false, secondary: true, summary: true },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    // The summary sits on the left of the save bar, before the buttons.
    const summary = within(c.getByTestId('form-page-save-bar')).getByTestId('form-page-summary');
    await expect(summary).toHaveTextContent('Total 3 unitsRp 155.500');
    const draft = c.getByTestId('form-page-secondary');
    await expect(draft).toHaveTextContent('Save draft');
    await expect(draft.compareDocumentPosition(c.getByTestId('form-page-save'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await userEvent.click(draft);
    await waitFor(() => expect(args.onSave).toHaveBeenCalledOnce());
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ strip: '16000' }), false, 'draft');
    await userEvent.click(c.getByTestId('form-page-save'));
    await waitFor(() => expect(args.onSave).toHaveBeenLastCalledWith(expect.anything(), false, 'save'));
    toast.dismiss();
  },
};

// Without FormPage.Nav (a short form of two or three sections) the
// sections take the whole width: no empty column on the left.
export const WithoutNav: Story = {
  globals: desktop,
  args: { nav: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByTestId('form-page-nav')).toBeNull();
    const form = c.getByTestId('form-page').getBoundingClientRect();
    const first = canvasElement.querySelector('section')!.getBoundingClientRect();
    await expect(Math.abs(first.left - form.left)).toBeLessThan(2);
    await expect(Math.abs(first.right - form.right)).toBeLessThan(2);
  },
};

// Phone: full screen; the back arrow (it cancels) and the title in the top
// bar; the sections as chips (red with the count when they have errors); with
// only onSaveAndNew, the bottom bar holds "Save and add another" (left) and
// Save (right), of equal width.
export const Phone: Story = {
  globals: phone,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('form-page')).toHaveAttribute('data-layout', 'phone');
    const bar = within(c.getByTestId('form-page-bar'));
    await expect(bar.getByText('Add medicine')).toBeVisible();
    await expect(bar.getAllByRole('button')).toHaveLength(1);
    await expect(c.queryByTestId('form-page-save-bar')).toBeNull();
    const actions = c.getByTestId('form-page-actions');
    await expect(testIds(actions)).toEqual(['form-page-save-and-new', 'form-page-save']);
    await expect(c.queryByTestId('form-page-summary')).toBeNull();
    const [left, right] = within(actions).getAllByRole('button').map((b) => b.getBoundingClientRect());
    await expect(Math.abs(left.width - right.width)).toBeLessThan(1);
    await userEvent.click(c.getByTestId('form-page-save'));
    await waitFor(() => expect(c.getByTestId('form-page-nav-units')).toHaveTextContent('Units & prices · 1 error'));
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.click(bar.getByRole('button', { name: 'Cancel' }));
    await expect(args.onCancel).toHaveBeenCalledOnce();
  },
};

// PhoneSummary: the bottom bar holds the summary line ("Total 3 units",
// the price) over "Save draft" (left, outline) and Save (right, solid).
// Save saves as 'save', "Save draft" as 'draft'; the last field is never
// under the bar.
export const PhoneSummary: Story = {
  globals: phone,
  args: { strip: 16000, andNew: false, secondary: true, summary: true },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const actions = c.getByTestId('form-page-actions');
    const summary = within(actions).getByTestId('form-page-summary');
    await expect(summary).toHaveTextContent('Total 3 unitsRp 155.500');
    await expect(testIds(actions)).toEqual(['form-page-secondary', 'form-page-save']);
    const draft = c.getByTestId('form-page-secondary');
    const save = c.getByTestId('form-page-save');
    await expect(draft).toHaveTextContent('Save draft');
    await expect(save.getBoundingClientRect().left).toBeGreaterThan(draft.getBoundingClientRect().right);
    await expect(summary.getBoundingClientRect().bottom).toBeLessThanOrEqual(save.getBoundingClientRect().top);
    await userEvent.click(save);
    await waitFor(() => expect(args.onSave).toHaveBeenCalledOnce());
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ strip: '16000' }), false, 'save');
    await waitFor(() => expect(save).not.toBeDisabled());
    await userEvent.click(draft);
    await waitFor(() => expect(args.onSave).toHaveBeenLastCalledWith(expect.anything(), false, 'draft'));
    await notCovered(canvasElement);
    toast.dismiss();
  },
};

// PhoneOnlySave: without another way to save, Save takes the whole bottom bar.
export const PhoneOnlySave: Story = {
  globals: phone,
  args: { andNew: false },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const actions = c.getByTestId('form-page-actions');
    await expect(testIds(actions)).toEqual(['form-page-save']);
    const bar = actions.getBoundingClientRect();
    const save = c.getByTestId('form-page-save').getBoundingClientRect();
    // The bar's padding is 1rem on each side.
    await expect(Math.abs(save.width - (bar.width - 32))).toBeLessThan(1);
    await notCovered(canvasElement);
  },
};

// PhoneAllButtons: with a secondary action and onSaveAndNew, the bottom bar
// keeps two buttons; "Save and add another" is a full-width button at the
// end of the form.
export const PhoneAllButtons: Story = {
  globals: phone,
  args: { secondary: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const actions = c.getByTestId('form-page-actions');
    await expect(testIds(actions)).toEqual(['form-page-secondary', 'form-page-save']);
    const andNew = c.getByTestId('form-page-save-and-new');
    await expect(actions).not.toContainElement(andNew);
    const sections = canvasElement.querySelectorAll('section');
    await expect(sections[sections.length - 1].compareDocumentPosition(andNew)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await notCovered(canvasElement);
  },
};
