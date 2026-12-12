import { HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BusyButton } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useStoryArgs } from '../../../fixtures/storyText';

// BusyButton: disabled at once, a spinner only after 300 ms, its width kept,
// aria-busy and the action's name for screen readers; a double click runs once.

const slow = () => new Promise<void>((resolve) => setTimeout(resolve, 900));

const meta = {
  title: 'Components/BusyButton',
  component: BusyButton,
  args: { children: 'Save', busyLabel: 'Saving', onClick: fn(slow) },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <BusyButton {...useStoryArgs(args)} />;
  },
  decorators: [(Story) => <HStack>{Story()}</HStack>],
} satisfies Meta<typeof BusyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Busy: Story = {
  args: { busy: true, onClick: undefined },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(button).toHaveAttribute('data-loading'));
    await expect(button).toHaveAccessibleName('Saving');
  },
};

// ClickRunsOnce: an async onClick keeps the button busy until it settles,
// and a double click calls it once. The button keeps its width.
export const ClickRunsOnce: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const button = c.getByRole('button', { name: 'Save' });
    const width = button.getBoundingClientRect().width;
    await userEvent.dblClick(button);
    await expect(button).toBeDisabled();
    await waitFor(() => expect(button).toHaveAttribute('data-loading'));
    await expect(button).toHaveAccessibleName('Saving');
    await expect(Math.round(button.getBoundingClientRect().width)).toBe(Math.round(width));
    await waitFor(() => expect(button).not.toBeDisabled(), { timeout: 3000 });
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Destructive: Story = {
  args: { children: 'Delete', busyLabel: 'Deleting', colorPalette: 'red', busy: true, onClick: undefined },
};
