import { HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  args: { size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const avatar = within(canvasElement).getByTestId('avatar');
    await expect(avatar).toHaveAttribute('aria-hidden', 'true');
    await expect(avatar.querySelector('svg')).not.toBeNull();
  },
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="3">
      <Avatar size="sm" />
      <Avatar size="md" />
      <Avatar size="lg" />
    </HStack>
  ),
  play: async ({ canvasElement }) => {
    const [sm, , lg] = within(canvasElement).getAllByTestId('avatar');
    await expect(sm.getBoundingClientRect().width).toBe(32);
    await expect(lg.getBoundingClientRect().width).toBe(56);
  },
};

// A photo: a 1x1 indigo pixel stands in for one.
export const Photo: Story = {
  args: {
    size: 'lg',
    src: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3Crect width="1" height="1" fill="%236366f1"/%3E%3C/svg%3E',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('avatar').querySelector('img')).not.toBeNull();
  },
};
