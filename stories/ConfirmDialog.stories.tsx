import { Button, HStack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ConfirmDialog, type ConfirmDialogProps, confirm, notify } from '../src';

// A wrapper that owns the open state; the dialog starts open so every
// story shows (and a11y-checks) the dialog itself.
function Demo(props: Omit<ConfirmDialogProps, 'open' | 'onOpenChange'> & { startOpen?: boolean }) {
  const { startOpen = true, ...rest } = props;
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open dialog
      </Button>
      <ConfirmDialog {...rest} open={open} onOpenChange={setOpen} />
    </>
  );
}

const meta = {
  title: 'Components/ConfirmDialog',
  component: Demo,
  args: {
    title: 'Publish this workflow?',
    message: 'It starts listening to its trigger right away.',
    onConfirm: fn(),
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);

export const Open: Story = {
  play: async () => {
    const dialog = await body().findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Publish this workflow?');
    await expect(body().getByTestId('confirm-button')).toHaveTextContent('Confirm');
  },
};

export const Destructive: Story = {
  args: {
    title: 'Delete 3 rows?',
    message: 'The 3 selected rows will be deleted. This cannot be undone.',
    destructive: true,
  },
  play: async () => {
    await expect(await body().findByTestId('confirm-button')).toHaveTextContent('Delete');
  },
};

export const DestructiveConfirms: Story = {
  args: Destructive.args,
  play: async ({ args }) => {
    const button = await body().findByTestId('confirm-button');
    await expect(button).toHaveTextContent('Delete');
    await userEvent.click(button);
    await waitFor(() => expect(args.onConfirm).toHaveBeenCalledOnce());
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull());
  },
};

export const CustomLabels: Story = {
  args: { confirmLabel: 'Publish now', cancelLabel: 'Not yet' },
};

// AsyncConfirm keeps the spinner on the button while the promise runs.
export const AsyncConfirm: Story = {
  args: {
    onConfirm: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 600))),
  },
  play: async () => {
    const button = await body().findByTestId('confirm-button');
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute('data-loading'));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull(), { timeout: 3000 });
  },
};

// FailedConfirm stays open and shows the error when the promise rejects.
export const FailedConfirm: Story = {
  args: {
    destructive: true,
    title: 'Delete all rows?',
    message: 'All 120 rows will be deleted.',
    onConfirm: fn(() => Promise.reject(new Error('server said no'))),
  },
  play: async () => {
    await userEvent.click(await body().findByTestId('confirm-button'));
    await expect(await body().findByRole('alert')).toHaveTextContent('It did not work: server said no');
    await expect(body().getByRole('alertdialog')).toBeVisible();
  },
};

export const Closed: Story = {
  args: { startOpen: false },
};

// PromiseHelper uses confirm(): no state to keep, the answer comes back as a boolean.
export const PromiseHelper: Story = {
  render: () => {
    const [answer, setAnswer] = useState<string>('none yet');
    const ask = async () => {
      const ok = await confirm({
        title: 'Stop the running job?',
        message: 'The job stops after its current step.',
        destructive: true,
        confirmLabel: 'Stop job',
      });
      setAnswer(ok ? 'confirmed' : 'cancelled');
      if (ok) notify('Job stopped', 'success');
    };
    return (
      <HStack gap="4">
        <Button colorPalette="red" variant="outline" onClick={ask}>
          Stop job
        </Button>
        <Text data-testid="answer">Answer: {answer}</Text>
      </HStack>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Stop job' }));
    await userEvent.click(await body().findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(c.getByTestId('answer')).toHaveTextContent('cancelled'));
    await userEvent.click(c.getByRole('button', { name: 'Stop job' }));
    await userEvent.click(await body().findByTestId('confirm-button'));
    await waitFor(() => expect(c.getByTestId('answer')).toHaveTextContent('confirmed'));
  },
};
