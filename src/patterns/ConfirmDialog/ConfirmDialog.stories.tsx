import { Button, HStack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ConfirmDialog, type ConfirmDialogProps, confirm, notify, toast, useT } from '@wargasipil/san-ui-kit';
import type { StoryKey } from '../../../fixtures/storyMessages';
import { useStoryArgs, useStoryText } from '../../../fixtures/storyText';

// A wrapper that owns the open state; the dialog starts open so every
// story shows (and a11y-checks) the dialog itself. The English texts of the
// args show in the story's language.
function Demo(props: Omit<ConfirmDialogProps, 'open' | 'onOpenChange'> & { startOpen?: boolean }) {
  const { startOpen = true, onConfirm, ...rest } = useStoryArgs(props);
  const { t, error } = useStoryText();
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {t('story.confirm.open')}
      </Button>
      <ConfirmDialog
        {...rest}
        onConfirm={
          onConfirm &&
          (async () => {
            try {
              await onConfirm();
            } catch (e) {
              throw error(e);
            }
          })
        }
        open={open}
        onOpenChange={(d) => setOpen(d.open)}
      />
    </>
  );
}

const meta = {
  title: 'Patterns/ConfirmDialog',
  component: Demo,
  args: {
    title: 'Publish this workflow?',
    description: 'It starts listening to its trigger right away.',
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
    description: 'The 3 selected rows will be deleted. This cannot be undone.',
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

// AsyncConfirm: the confirm button is busy (disabled at once, the spinner
// after 300 ms, aria-busy) while the promise runs; Cancel is locked; a
// double click confirms once.
export const AsyncConfirm: Story = {
  args: {
    onConfirm: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 600))),
  },
  play: async ({ args }) => {
    const button = await body().findByTestId('confirm-button');
    await userEvent.dblClick(button);
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(body().getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await waitFor(() => expect(button).toHaveAttribute('data-loading'));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull(), { timeout: 3000 });
    await expect(args.onConfirm).toHaveBeenCalledOnce();
  },
};

// FailedConfirm: a rejection unlocks the dialog, keeps it open and shows an
// error toast with the code, the time and "Try again".
export const FailedConfirm: Story = {
  args: {
    destructive: true,
    title: 'Delete all rows?',
    description: 'All 120 rows will be deleted.',
    onConfirm: fn(() => Promise.reject(new Error('server said no'))),
  },
  play: async () => {
    const button = await body().findByTestId('confirm-button');
    await userEvent.click(button);
    const title = await body().findByText('It did not work');
    await waitFor(() => expect(title).toBeVisible());
    await expect(body().getByText('server said no')).toBeVisible();
    await expect(body().getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(body().getByRole('alertdialog')).toBeVisible();
    await waitFor(() => expect(button).not.toBeDisabled());
    toast.dismiss();
  },
};

export const Closed: Story = {
  args: { startOpen: false },
};

// PromiseHelper uses confirm(): no state to keep, the answer comes back as a boolean.
function StopJob() {
  const { t } = useT<StoryKey>();
  const [answer, setAnswer] = useState<StoryKey>('story.confirm.noneYet');
  const ask = async () => {
    const ok = await confirm({
      title: t('story.confirm.stopTitle'),
      description: t('story.confirm.stopText'),
      destructive: true,
      confirmLabel: t('story.confirm.stopJob'),
    });
    setAnswer(ok ? 'story.confirm.confirmed' : 'story.confirm.cancelled');
    if (ok) notify(t('story.confirm.jobStopped'), 'success');
  };
  return (
    <HStack gap="4">
      <Button colorPalette="red" variant="outline" onClick={ask}>
        {t('story.confirm.stopJob')}
      </Button>
      <Text data-testid="answer">{t('story.confirm.answer', { answer: t(answer) })}</Text>
    </HStack>
  );
}

export const PromiseHelper: Story = {
  render: () => <StopJob />,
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

// Uncontrolled: defaultOpen opens it once; the dialog keeps its own open state.
function UncontrolledDemo({ title, onConfirm }: Pick<ConfirmDialogProps, 'title' | 'onConfirm'>) {
  const { value } = useStoryText();
  return <ConfirmDialog defaultOpen title={value(title)} onConfirm={onConfirm} />;
}

export const Uncontrolled: Story = {
  render: (args) => <UncontrolledDemo title={args.title} onConfirm={args.onConfirm} />,
  play: async () => {
    const dialog = await body().findByRole('alertdialog');
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(body().getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(body().queryByRole('alertdialog')).toBeNull());
  },
};

// Translated: translations replaces the kit's default texts of the dialog.
export const Translated: Story = {
  args: { title: undefined, translations: { title: 'Really publish?', confirm: 'Yes, publish', cancel: 'No' } },
  play: async () => {
    const dialog = await body().findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Really publish?');
    await expect(body().getByTestId('confirm-button')).toHaveTextContent('Yes, publish');
  },
};

// TypeToConfirm: confirmText keeps the confirm button disabled until the
// field holds exactly that text (spaces around ignored, case counts).
export const TypeToConfirm: Story = {
  args: {
    title: 'Restore from backup?',
    description: 'All current data is replaced with the backup of 14 Dec 2026 02:00.',
    destructive: true,
    confirmLabel: 'Restore',
    confirmText: 'Apotek Sehat',
  },
  play: async ({ args }) => {
    const button = await body().findByTestId('confirm-button');
    const input = body().getByTestId('confirm-type-input');
    await expect(body().getByTestId('confirm-type-field')).toHaveTextContent('Type Apotek Sehat to continue');
    await expect(button).toBeDisabled();
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'apotek sehat');
    await expect(button).toBeDisabled();
    await userEvent.keyboard('{Enter}');
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await userEvent.clear(input);
    await userEvent.type(input, ' Apotek Sehat ');
    await expect(button).not.toBeDisabled();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(args.onConfirm).toHaveBeenCalledOnce());
  },
};
