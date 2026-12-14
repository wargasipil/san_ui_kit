import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ImportCheck, type ImportColumn, ImportDialog, type ImportDialogProps, toast } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

// ImportDialog: the three steps of an import (choose file, check, result) in
// a large window from md on, full screen on phones. The story's onFile reads
// nothing: it returns four checked rows (one new, one update, two wrong), as
// an app's reader would.

const columns: ImportColumn[] = [
  { key: 'sku', label: 'SKU', mono: true },
  { key: 'name', label: 'Name', card: 'title' },
  { key: 'price', label: 'Price', numeric: true },
];

const check = (file: File): ImportCheck => ({
  fileName: file.name,
  rows: [
    { line: 2, status: 'new', values: { sku: 'PCT-500', name: 'Paracetamol 500 mg', price: '7,000' } },
    { line: 3, status: 'update', badge: 'Price change', values: { sku: 'AMX-500', name: 'Amoxicillin 500 mg', price: '13,000' } },
    { line: 4, status: 'error', reason: 'price is not a number', values: { sku: 'OMP-020', name: 'Omeprazole 20 mg', price: '9.5OO' } },
    { line: 5, status: 'error', reason: 'sku is empty', values: { sku: '', name: 'Vitamin C 500 mg', price: '24,000' } },
  ],
});

interface DemoProps extends Pick<ImportDialogProps, 'fullScreen' | 'onImport' | 'onTemplate' | 'onErrorsDownload'> {
  onRead(name: string): void;
}

function Demo({ onRead, ...rest }: DemoProps) {
  const [open, setOpen] = useState(true);
  return (
    <ImportDialog
      {...rest}
      open={open}
      onOpenChange={(d) => setOpen(d.open)}
      title="Import medicines"
      accept=".csv,.xlsx"
      acceptLabel="CSV or Excel (.xlsx)"
      required={['sku', 'name', 'unit', 'price']}
      optional={['category']}
      sample={{ label: 'Try with the sample file', onPick: () => new File(['sku,name'], 'medicines.csv') }}
      onFile={async (file) => {
        onRead(file.name);
        return check(file);
      }}
      columns={columns}
      noun={{ one: 'medicine', other: 'medicines' }}
      matchKey="SKU"
    />
  );
}

const meta = {
  title: 'Patterns/ImportDialog',
  component: Demo,
  args: {
    onRead: fn(),
    onTemplate: fn(),
    onErrorsDownload: fn(),
    onImport: fn(async () => ({ created: 1, updated: 1, skipped: 2 })),
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };

// Desktop: step 1 with the drop zone, the columns and Download template;
// Continue waits for a file.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ args }) => {
    await body().findByRole('dialog');
    await expect(body().getByTestId('import-dialog')).toHaveAttribute('data-layout', 'dialog');
    await expect(body().getByTestId('import-steps')).toHaveTextContent(/Choose file.*Check.*Result/);
    await expect(body().getByTestId('import-columns')).toHaveTextContent('sku');
    await expect(body().getByTestId('import-next')).toBeDisabled();
    await userEvent.click(body().getByTestId('import-template'));
    await expect(args.onTemplate).toHaveBeenCalledOnce();
  },
};

// CheckAndImport: the sample file, Continue, the chips and rows, then Import
// saves the good rows only and the result shows the counts.
export const CheckAndImport: Story = {
  globals: desktop,
  play: async ({ args }) => {
    await userEvent.click(await body().findByTestId('import-sample'));
    await expect(body().getByTestId('import-file-name')).toHaveTextContent('medicines.csv');
    await userEvent.click(body().getByTestId('import-next'));
    await waitFor(() => expect(body().getByTestId('import-table')).toBeVisible());
    await expect(args.onRead).toHaveBeenCalledWith('medicines.csv');
    await expect(body().getByTestId('import-row-4')).toHaveAttribute('data-status', 'error');
    await expect(body().getByTestId('import-row-4')).toHaveTextContent('price is not a number');
    await expect(body().getByTestId('import-note')).toHaveTextContent('SKU');
    await userEvent.click(body().getByTestId('import-errors-download'));
    await expect(args.onErrorsDownload).toHaveBeenCalledWith([expect.objectContaining({ line: 4 }), expect.objectContaining({ line: 5 })]);
    const run = body().getByTestId('import-run');
    await expect(run).toHaveTextContent('Import 2 medicines');
    await userEvent.click(run);
    await waitFor(() => expect(body().getByTestId('import-result')).toBeVisible());
    await expect(args.onImport).toHaveBeenCalledWith([expect.objectContaining({ line: 2 }), expect.objectContaining({ line: 3 })]);
    await expect(body().getByTestId('import-skippedTile')).toHaveTextContent('2');
  },
};

// WrongType: a file of another type is refused with a message.
export const WrongType: Story = {
  globals: desktop,
  play: async () => {
    const input = (await body().findByTestId('import-input')) as HTMLInputElement;
    await userEvent.upload(input, new File(['x'], 'photo.png', { type: 'image/png' }), { applyAccept: false });
    await expect(await body().findByTestId('import-error')).toHaveTextContent('photo.png');
    await expect(body().getByTestId('import-next')).toBeDisabled();
  },
};

// FailedImport: the check step stays and an error toast offers Try again.
export const FailedImport: Story = {
  globals: desktop,
  args: { onImport: fn(() => Promise.reject(new Error('Server did not answer'))) },
  play: async () => {
    await userEvent.click(await body().findByTestId('import-sample'));
    await userEvent.click(body().getByTestId('import-next'));
    await userEvent.click(await body().findByTestId('import-run'));
    await waitFor(() => expect(body().getByText('Could not import')).toBeVisible());
    await expect(body().getByTestId('import-table')).toBeVisible();
    toast.dismiss();
  },
};

// Phone: full screen, "Step 2 of 3", Errors first and selected, wrong rows as
// cards with the reason, the main button at the bottom.
export const Phone: Story = {
  globals: phone,
  play: async () => {
    await body().findByRole('dialog');
    await expect(body().getByTestId('import-dialog')).toHaveAttribute('data-layout', 'sheet');
    await waitFor(() => expect(body().getByTestId('import-sample')).toBeVisible());
    await userEvent.click(body().getByTestId('import-sample'));
    await userEvent.click(body().getByTestId('import-next'));
    await waitFor(() => expect(body().getByTestId('import-cards')).toBeVisible());
    await expect(body().getByTestId('import-phone-step')).toHaveTextContent('Step 2 of 3');
    const chips = within(body().getByTestId('import-dialog')).getAllByRole('radio');
    await expect(chips[0]).toHaveTextContent('Errors');
    await expect(chips[0]).toBeChecked();
    await expect(body().getByTestId('import-card-5')).toHaveTextContent('sku is empty');
    await expect(body().getByTestId('import-run')).toHaveTextContent('Import 2 medicines');
  },
};
