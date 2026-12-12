import { Field, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordInput } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// PasswordInput: the eye button shows or hides the password and says which
// it will do; for a new password, the strength bar and the rule checklist
// follow what is typed.

const meta = {
  title: 'Components/PasswordInput',
  component: PasswordInput,
  args: { name: 'password', onValueChange: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <PasswordInput {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <Stack maxW="sm">
        <Field.Root>
          <Field.Label>
            <Tx k="auth.password" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

// ShowHide: the button's label changes from "Show password" to "Hide password".
export const ShowHide: Story = {
  args: { defaultValue: 'secret123', autoComplete: 'current-password' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Password');
    await expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(c.getByRole('button', { name: 'Show password' }));
    await expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(c.getByRole('button', { name: 'Hide password' }));
    await expect(input).toHaveAttribute('type', 'password');
    await expect(c.getByRole('button', { name: 'Show password' }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
};

// NewPassword: typing "abcdefg1" is fair (two segments) and meets two of the
// three default rules; the checklist describes the field.
export const NewPassword: Story = {
  args: { strength: true, rules: true, autoComplete: 'new-password' },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Password');
    await userEvent.type(input, 'abcdefg1');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: 'abcdefg1' });
    await expect(c.getByTestId('password-strength')).toHaveAttribute('data-level', 'fair');
    await expect(c.getByTestId('password-strength')).toHaveTextContent('Fair');
    const rules = c.getByTestId('password-rules');
    await expect(rules.querySelectorAll('[data-passed]')).toHaveLength(2);
    await expect(input.getAttribute('aria-describedby')).toContain(rules.id);
    await userEvent.type(input, 'X');
    await expect(rules.querySelectorAll('[data-passed]')).toHaveLength(3);
    await expect(c.getByTestId('password-strength')).toHaveAttribute('data-level', 'strong');
  },
};

export const StrengthOnly: Story = { args: { strength: true, defaultValue: 'Kopi-Pagi-2026' } };

export const CustomRules: Story = {
  args: {
    rules: [
      { id: 'long', label: 'At least 12 characters', test: (p: string) => p.length >= 12 },
      { id: 'noSpace', label: 'No spaces', test: (p: string) => !/\s/.test(p) },
    ],
    defaultValue: 'short one',
  },
};

// Invalid: inside an invalid Field the error text describes the input.
export const Invalid: Story = {
  args: { defaultValue: 'wrong' },
  decorators: [
    (Story) => (
      <Stack maxW="sm">
        <Field.Root invalid>
          <Field.Label>
            <Tx k="auth.password" />
          </Field.Label>
          {Story()}
          <Field.ErrorText>
            <Tx k="auth.wrongPassword" />
          </Field.ErrorText>
        </Field.Root>
      </Stack>
    ),
  ],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Password');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Wrong password');
  },
};
