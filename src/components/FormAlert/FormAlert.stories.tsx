import { Field, Input, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BusyButton, FormAlert, SanForm, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';
import { useStoryArgs } from '../../../fixtures/storyText';

// FormAlert: the message at the top of a form, in each status palette. An
// error is announced and takes the focus (the first invalid field, else
// itself) once the form unlocks.

const meta = {
  title: 'Components/FormAlert',
  component: FormAlert,
  args: { children: 'Wrong email or password. 4 tries left before a 15-minute lock.' },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <FormAlert {...useStoryArgs(args)} />;
  },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof FormAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Error: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('alert')).toHaveTextContent('Wrong email or password');
  },
};

export const Warning: Story = { args: { status: 'warning', children: 'Your account locks after one more wrong try.' } };

export const Success: Story = { args: { status: 'success', children: 'Password saved. Sign in with the new one.' } };

export const Info: Story = {
  args: { status: 'info', children: 'After saving, all your other devices are signed out.' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toBeVisible();
  },
};

export const WithTitle: Story = { args: { title: 'Account locked', children: 'Try again in 15 minutes.' } };

// A sign-in form whose answer marks the password wrong.
function SignInDemo({ markField }: { markField: boolean }) {
  const { t } = useT<StoryKey>();
  const [error, setError] = useState<string | null>(null);
  return (
    <SanForm
      noValidate
      onSubmit={async () => {
        setError(null);
        await new Promise((r) => setTimeout(r, 200));
        setError(t('auth.wrongCredentials'));
      }}
    >
      {error && <FormAlert>{error}</FormAlert>}
      <Field.Root>
        <Field.Label>{t('auth.email')}</Field.Label>
        <Input name="email" defaultValue="san@example.com" />
      </Field.Root>
      <Field.Root invalid={markField && error !== null}>
        <Field.Label>{t('auth.password')}</Field.Label>
        <Input name="password" type="password" defaultValue="secret" />
        <Field.ErrorText>{t('auth.wrongPassword')}</Field.ErrorText>
      </Field.Root>
      <BusyButton type="submit" colorPalette="brand">
        {t('auth.signIn')}
      </BusyButton>
    </SanForm>
  );
}

// FocusesInvalidField: after the failed sign-in, the focus is on the
// password field (marked invalid), not on the button.
export const FocusesInvalidField: Story = {
  render: () => <SignInDemo markField />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(c.getByRole('alert')).toBeVisible());
    await waitFor(() => expect(c.getByLabelText('Password')).toHaveFocus());
    await expect(c.getByLabelText('Password')).toHaveAccessibleDescription('Wrong password');
  },
};

// FocusesAlert: without an invalid field, the alert itself takes the focus.
export const FocusesAlert: Story = {
  render: () => <SignInDemo markField={false} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(c.getByRole('alert')).toHaveFocus());
  },
};
