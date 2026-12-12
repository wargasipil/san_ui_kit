import { chakra, HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CountBadge, icons } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'Components/CountBadge',
  component: CountBadge,
  args: { count: 3 },
  argTypes: { placement: { control: 'inline-radio', options: ['inline', 'corner'] } },
} satisfies Meta<typeof CountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByTestId('count-badge');
    await expect(badge).toHaveAttribute('data-count', '3');
    await expect(badge).toHaveAttribute('aria-hidden', 'true');
    await expect(badge.getBoundingClientRect().height).toBeGreaterThanOrEqual(18);
  },
};

export const OverMax: Story = {
  args: { count: 120 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('count-badge')).toHaveAttribute('data-count', '99+');
  },
};

export const Zero: Story = {
  args: { count: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByTestId('count-badge')).toBeNull();
  },
};

// OnABell: the corner placement on an icon, as the notification bell uses it.
export const OnABell: Story = {
  render: () => (
    <HStack gap="6">
      {[1, 12, 150].map((n) => (
        <chakra.span key={n} position="relative" display="inline-flex" p="2" color="brand.fg">
          <icons.notification />
          <CountBadge count={n} placement="corner" />
        </chakra.span>
      ))}
    </HStack>
  ),
};
