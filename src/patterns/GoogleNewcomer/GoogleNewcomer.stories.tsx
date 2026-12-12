import { Field, Input, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GoogleNewcomer } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// GoogleNewcomer: "Complete your account" for a Google account the app does
// not know yet: the verified email locked, the name from Google editable,
// the terms box, one Register button and no password.

const meta = {
  title: 'Patterns/GoogleNewcomer',
  component: GoogleNewcomer,
  args: {
    email: 'san@getresolved.id',
    name: 'Santoso Heri',
    termsHref: '#terms',
    privacyHref: '#privacy',
    onSubmit: fn(() => new Promise<void>((r) => setTimeout(r, 400))),
    onCancel: fn(),
  },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <GoogleNewcomer {...useStoryArgs(args)} />;
  },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof GoogleNewcomer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('group', { name: 'Google account' })).toHaveTextContent('From Google, verified');
    await expect(c.getByLabelText(/Name/)).toHaveValue('Santoso Heri');
    await expect(c.queryByLabelText(/Password/)).toBeNull();
  },
};

// NeedsTerms: Register without the terms box marks it and moves the focus there.
export const NeedsTerms: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Register' }));
    await waitFor(() => expect(c.getByText('Agree to the terms to continue')).toBeVisible());
    await waitFor(() => expect(c.getByRole('checkbox')).toHaveFocus());
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

// Registers: with a name and the terms, Register sends the trimmed name.
export const Registers: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const name = c.getByLabelText(/Name/);
    await userEvent.clear(name);
    await userEvent.type(name, '  Heri  ');
    await userEvent.click(c.getByRole('checkbox'));
    await userEvent.click(c.getByRole('button', { name: 'Register' }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
    await expect(firstName(args.onSubmit)).toBe('Heri');
  },
};

// firstName is the name the first onSubmit call got.
function firstName(mock: unknown): string {
  return (mock as { mock: { calls: [{ name: string }][] } }).mock.calls[0][0].name;
}

export const WithAppFields: Story = {
  args: {
    children: (
      <Field.Root>
        <Field.Label>
          <Tx k="story.google.phone" />
        </Field.Label>
        <Input name="phone" size="lg" type="tel" />
      </Field.Root>
    ),
  },
};

export const WithError: Story = { args: { error: 'This email already has an account. Sign in with your password.' } };

export const Cancel: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Cancel, use another email' }));
    await expect(args.onCancel).toHaveBeenCalledOnce();
  },
};
