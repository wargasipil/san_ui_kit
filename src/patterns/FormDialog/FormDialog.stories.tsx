import { Button, Field, Input, SimpleGrid, Text, Textarea } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormDialog, type FormDialogProps, notify, toast } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useStoryText } from '../../../fixtures/storyText';

// FormDialog: a small form in the middle of the page from md on, a
// full-screen form with Cancel, the title and Save in its top bar on phones.
// Save checks the required field (the answer shows next to it), locks the
// form while it saves, and closes when the save went through.

interface DemoProps extends Pick<FormDialogProps, 'fullScreen' | 'size'> {
  onSave(values: Record<string, FormDataEntryValue>): unknown;
  startOpen?: boolean;
}

function AddWorkflow({ onSave, startOpen = true, ...rest }: DemoProps) {
  const { t, error } = useStoryText();
  const [open, setOpen] = useState(startOpen);
  const [nameError, setNameError] = useState<string | null>(null);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {t('story.confirm.open')}
      </Button>
      <FormDialog
        {...rest}
        open={open}
        onOpenChange={(d) => setOpen(d.open)}
        title={t('story.formDialog.title')}
        description={t('story.formDialog.description')}
        onSubmit={async ({ data }) => {
          const name = String(data.get('name') ?? '').trim();
          setNameError(name === '' ? t('story.form.nameRequired') : null);
          if (name === '') return false;
          try {
            await onSave(Object.fromEntries(data));
          } catch (e) {
            throw error(e);
          }
          notify(t('story.formDialog.saved'), 'success');
        }}
      >
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <Field.Root>
            <Field.Label>
              {t('story.formDialog.code')}{' '}
              <Text as="span" color="ink.muted" fontWeight="normal">
                {t('story.formDialog.optional')}
              </Text>
            </Field.Label>
            <Input name="code" placeholder="WF-006" />
            <Field.HelperText>{t('story.formDialog.codeHint')}</Field.HelperText>
          </Field.Root>
          <Field.Root required invalid={nameError !== null}>
            <Field.Label>
              {t('auth.name')} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="name" />
            <Field.ErrorText>{nameError}</Field.ErrorText>
          </Field.Root>
        </SimpleGrid>
        <Field.Root>
          <Field.Label>{t('story.form.note')}</Field.Label>
          <Textarea name="note" />
        </Field.Root>
      </FormDialog>
    </>
  );
}

const meta = {
  title: 'Patterns/FormDialog',
  component: AddWorkflow,
  args: { onSave: fn() },
} satisfies Meta<typeof AddWorkflow>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };

// Desktop: the window in the middle, the title and its line, Cancel then Save.
export const Desktop: Story = {
  globals: desktop,
  play: async () => {
    const dialog = await body().findByRole('dialog');
    await expect(body().getByTestId('form-dialog')).toHaveAttribute('data-layout', 'dialog');
    await expect(dialog).toHaveTextContent('Add workflow');
    await expect(dialog).toHaveTextContent('Its page opens once it is saved.');
    await expect(body().getByTestId('form-dialog-save')).toHaveTextContent('Save');
    await expect(body().getByTestId('form-dialog-cancel')).toHaveTextContent('Cancel');
    await expect(body().queryByTestId('form-dialog-bar')).toBeNull();
    // Focus starts on the first field.
    await waitFor(() => expect(document.activeElement).toHaveAttribute('name', 'code'));
  },
};

// RequiredField: Save with an empty name shows the answer next to the field
// and keeps the dialog open; nothing is saved.
export const RequiredField: Story = {
  globals: desktop,
  play: async ({ args }) => {
    await userEvent.click(await body().findByTestId('form-dialog-save'));
    await expect(await body().findByText('Name is required.')).toBeVisible();
    await expect(body().getByRole('dialog')).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
  },
};

// Saves: a name is enough (the code is optional) and the dialog closes.
export const Saves: Story = {
  globals: desktop,
  play: async ({ args }) => {
    await userEvent.type(await body().findByRole('textbox', { name: /Name/ }), 'Post to Threads');
    await userEvent.click(body().getByTestId('form-dialog-save'));
    await waitFor(() => expect(args.onSave).toHaveBeenCalledOnce());
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ code: '', name: 'Post to Threads' }));
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
    toast.dismiss();
  },
};

// BusyLock: while it saves, Save is disabled with only a spinner, the fields
// and Cancel are locked, Escape does nothing and a second click saves once.
export const BusyLock: Story = {
  globals: desktop,
  args: { onSave: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 900))) },
  play: async ({ args }) => {
    await userEvent.type(await body().findByRole('textbox', { name: /Name/ }), 'Post to Threads');
    const save = body().getByTestId('form-dialog-save');
    await userEvent.dblClick(save);
    await expect(save).toBeDisabled();
    await expect(save).toHaveAttribute('aria-busy', 'true');
    await expect(body().getByTestId('form-dialog-fields')).toBeDisabled();
    await expect(body().getByTestId('form-dialog-cancel')).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await expect(body().getByRole('dialog')).toBeVisible();
    await waitFor(() => expect(save).toHaveAttribute('data-loading'));
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull(), { timeout: 3000 });
    await expect(args.onSave).toHaveBeenCalledOnce();
    toast.dismiss();
  },
};

// FailedSave: the form unlocks, stays open, and an error toast offers Try again.
export const FailedSave: Story = {
  globals: desktop,
  args: { onSave: fn(() => Promise.reject(new Error('Server did not answer'))) },
  play: async () => {
    await userEvent.type(await body().findByRole('textbox', { name: /Name/ }), 'Post to Threads');
    const save = body().getByTestId('form-dialog-save');
    await userEvent.click(save);
    await waitFor(() => expect(body().getByText('Could not save')).toBeVisible());
    await expect(body().getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(body().getByRole('dialog')).toBeVisible();
    await waitFor(() => expect(save).not.toBeDisabled());
    toast.dismiss();
  },
};

// Phone: full screen, with Cancel, the title and Save in the top bar; the
// same check of the required field.
export const Phone: Story = {
  globals: phone,
  play: async ({ args }) => {
    await body().findByRole('dialog');
    await expect(body().getByTestId('form-dialog')).toHaveAttribute('data-layout', 'sheet');
    const bar = within(body().getByTestId('form-dialog-bar'));
    // The sheet slides in from the bottom first.
    await waitFor(() => expect(bar.getByRole('button', { name: 'Cancel' })).toBeVisible());
    await expect(bar.getByRole('heading', { name: 'Add workflow' })).toBeVisible();
    await userEvent.click(bar.getByRole('button', { name: 'Save' }));
    await expect(await body().findByText('Name is required.')).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.click(bar.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
  },
};

export const Closed: Story = {
  args: { startOpen: false },
};
