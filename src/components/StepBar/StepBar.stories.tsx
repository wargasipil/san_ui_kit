import { Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepBar } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';

// StepBar: one segment per step, brand indigo up to the current one; screen
// readers hear "Step 2 of 3".

const meta = {
  title: 'Components/StepBar',
  component: StepBar,
  args: { count: 3, value: 2 },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof StepBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SecondOfThree: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Step 2 of 3' });
    await expect(bar).toHaveAttribute('aria-valuenow', '2');
    const states = [...bar.querySelectorAll('[data-state]')].map((s) => s.getAttribute('data-state'));
    await expect(states).toEqual(['complete', 'current', 'upcoming']);
  },
};

export const First: Story = { args: { value: 1 } };

export const Done: Story = { args: { value: 3 } };

// OutOfRange: a value past the end shows the last step.
export const OutOfRange: Story = {
  args: { count: 4, value: 9 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar')).toHaveAccessibleName('Step 4 of 4');
  },
};
