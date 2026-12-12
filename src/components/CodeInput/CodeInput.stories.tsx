import { Field, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CodeInput } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Tx } from '../../../fixtures/storyText';

// CodeInput: one box per digit, typing moves on, Backspace goes back, a
// pasted code fills every box, the phone shows its number keyboard and
// offers the code from the message.

const meta = {
  title: 'Components/CodeInput',
  component: CodeInput,
  args: { onValueChange: fn(), onComplete: fn() },
  decorators: [
    (Story) => (
      <Stack maxW="sm">
        <Field.Root>
          <Field.Label>
            <Tx k="auth.code" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof CodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;
const boxes = (el: HTMLElement) => within(el).getAllByRole('textbox') as HTMLInputElement[];

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    const inputs = boxes(canvasElement);
    await expect(inputs).toHaveLength(6);
    await expect(inputs[0]).toHaveAccessibleName('Digit 1 of 6');
    await expect(inputs[0]).toHaveAttribute('inputmode', 'numeric');
    await expect(inputs[0]).toHaveAttribute('autocomplete', 'one-time-code');
  },
};

// TypeAndBackspace: each digit moves to the next box; Backspace in an empty
// box goes back and clears the one before; the last digit completes it.
export const TypeAndBackspace: Story = {
  play: async ({ canvasElement, args }) => {
    const inputs = boxes(canvasElement);
    await userEvent.click(inputs[0]);
    await userEvent.keyboard('482');
    await waitFor(() => expect(inputs[3]).toHaveFocus());
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '482' });
    await userEvent.keyboard('{Backspace}');
    await waitFor(() => expect(inputs[2]).toHaveFocus());
    await expect(inputs[2]).toHaveValue('');
    await userEvent.keyboard('a');
    await expect(inputs[2]).toHaveValue('');
    await userEvent.keyboard('2915');
    await waitFor(() => expect(args.onComplete).toHaveBeenCalledWith({ value: '482915' }));
  },
};

// Paste: pasting "482 915" into the first box fills all six.
export const Paste: Story = {
  play: async ({ canvasElement, args }) => {
    const inputs = boxes(canvasElement);
    await userEvent.click(inputs[0]);
    await userEvent.paste('482915');
    await waitFor(() => expect(inputs.map((i) => i.value).join('')).toBe('482915'));
    await waitFor(() => expect(args.onComplete).toHaveBeenCalledWith({ value: '482915' }));
  },
};

export const Filled: Story = { args: { defaultValue: '482' } };

export const Invalid: Story = { args: { defaultValue: '482915', invalid: true } };

export const FourDigits: Story = {
  args: { length: 4 },
  play: async ({ canvasElement }) => {
    await expect(boxes(canvasElement)).toHaveLength(4);
  },
};
