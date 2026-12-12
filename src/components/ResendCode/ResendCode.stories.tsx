import { Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResendCode } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

// ResendCode: "Did not get it? Resend in 0:42", then a resend button that is
// busy while the app sends, and the countdown again.

const meta = {
  title: 'Components/ResendCode',
  component: ResendCode,
  args: { onResend: fn(() => new Promise<void>((r) => setTimeout(r, 500))), seconds: 42 },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof ResendCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CountingDown: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('resend-code')).toHaveTextContent(/Resend in 0:4[12]/);
    await expect(c.queryByRole('button')).toBeNull();
  },
};

// Resend: the button sends once, then the countdown starts again.
export const Resend: Story = {
  args: { initialSeconds: 0 },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Resend code' }));
    await waitFor(() => expect(c.getByTestId('resend-code')).toHaveTextContent(/Resend in 0:4[12]/), { timeout: 3000 });
    await expect(args.onResend).toHaveBeenCalledOnce();
    await expect(c.getByText('A new code is on its way.')).toBeInTheDocument();
  },
};
