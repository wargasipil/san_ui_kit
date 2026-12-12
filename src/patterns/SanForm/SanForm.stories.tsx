import { Button, Field, HStack, Input, Textarea } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BusyButton, SanForm, toast } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useStoryText } from '../../../fixtures/storyText';

// SanForm locks every field and Cancel while it submits, submits once, and
// unlocks with an error toast when the request fails; validation answers stay
// next to their field.

interface DemoProps {
  onSave(values: Record<string, FormDataEntryValue>): unknown;
  onCancel?(): void;
}

function EditWorkflow({ onSave, onCancel }: DemoProps) {
  const { t, error } = useStoryText();
  const [nameError, setNameError] = useState<string | null>(null);
  return (
    <SanForm
      maxW="md"
      // The app checks the fields itself and shows the answers next to them.
      noValidate
      onSubmit={async ({ data }) => {
        const name = String(data.get('name') ?? '').trim();
        // A validation answer: shown on the field, the submit resolves.
        setNameError(name === '' ? t('story.form.nameRequired') : null);
        if (name === '') return;
        try {
          await onSave(Object.fromEntries(data));
        } catch (e) {
          throw error(e);
        }
      }}
    >
      <Field.Root required invalid={nameError !== null}>
        <Field.Label>{t('auth.name')}</Field.Label>
        <Input name="name" defaultValue={t('story.form.nameValue')} />
        <Field.ErrorText>{nameError}</Field.ErrorText>
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('story.form.schedule')}</Field.Label>
        <Input name="schedule" defaultValue={t('story.form.scheduleValue')} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('story.form.note')}</Field.Label>
        <Textarea name="note" defaultValue={t('story.form.noteValue')} />
      </Field.Root>
      <HStack justify="flex-end">
        <Button variant="outline" onClick={onCancel}>
          {t('confirm.cancel')}
        </Button>
        <BusyButton type="submit" busyLabel={t('auth.saving')}>
          {t('story.common.save')}
        </BusyButton>
      </HStack>
    </SanForm>
  );
}

const slowSave = () => new Promise<void>((resolve) => setTimeout(resolve, 900));
const failingSave = () =>
  new Promise<void>((_, reject) =>
    setTimeout(() => reject(Object.assign(new Error('Server did not answer'), { status: 503 })), 300),
  );

const meta = {
  title: 'Patterns/SanForm',
  component: EditWorkflow,
  args: { onSave: fn(slowSave), onCancel: fn() },
} satisfies Meta<typeof EditWorkflow>;

export default meta;
type Story = StoryObj<typeof meta>;
const body = () => within(document.body);
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };

export const Idle: Story = { globals: desktop };

// LockedWhileSaving: every field and Cancel are disabled while the request
// runs; Save shows the spinner and says "Saving".
export const LockedWhileSaving: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Save' }));
    await expect(c.getByLabelText(/Name/)).toBeDisabled();
    await expect(c.getByLabelText('Schedule')).toBeDisabled();
    await expect(c.getByLabelText('Note')).toBeDisabled();
    await expect(c.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    const save = c.getByRole('button', { name: 'Save' });
    await expect(save).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(save).toHaveAttribute('data-loading'));
    await expect(save).toHaveAccessibleName('Saving');
    await waitFor(() => expect(c.getByLabelText(/Name/)).not.toBeDisabled(), { timeout: 3000 });
  },
};

// DoubleClickSubmitsOnce: the second click finds the form busy.
export const DoubleClickSubmitsOnce: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.dblClick(c.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(c.getByRole('button', { name: 'Save' })).not.toBeDisabled(), { timeout: 3000 });
    await expect(args.onSave).toHaveBeenCalledOnce();
  },
};

// FailedUnlocks: a rejected request unlocks the form (the values stay) and
// shows an error toast with the code, the time and "Try again".
export const FailedUnlocks: Story = {
  args: { onSave: fn(failingSave) },
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Save' }));
    await expect(c.getByLabelText(/Name/)).toBeDisabled();
    const title = await body().findByText('Could not save');
    await waitFor(() => expect(title).toBeVisible());
    await expect(c.getByLabelText(/Name/)).not.toBeDisabled();
    await expect(c.getByLabelText(/Name/)).toHaveValue('Post to Threads');
    await expect(body().getByTestId('toast-code')).toHaveTextContent(/^HTTP 503 · \d\d:\d\d$/);
    await expect(body().getByRole('button', { name: 'Try again' })).toBeVisible();
    toast.dismiss();
  },
};

// Validation stays on the form: an empty required field shows its message
// next to it, and no toast appears.
export const ValidationOnTheField: Story = {
  globals: phone,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.clear(c.getByLabelText(/Name/));
    await userEvent.click(c.getByRole('button', { name: 'Save' }));
    await expect(await c.findByText('Name is required.')).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
    // (A toast of an earlier story may still be fading out.)
    await waitFor(() => expect(body().queryByText('Could not save')).toBeNull());
  },
};
