import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StatusBadge, statuses } from '../src';

const meta = {
  title: 'Components/StatusBadge',
  component: StatusBadge,
  args: { status: 'passed' },
  argTypes: {
    status: { control: 'select', options: statuses },
    variant: { control: 'inline-radio', options: ['subtle', 'outline', 'surface'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Passed: Story = { args: { status: 'passed' } };
export const Failed: Story = { args: { status: 'failed' } };
export const Running: Story = { args: { status: 'running' } };
export const Warning: Story = { args: { status: 'warning' } };
export const Pending: Story = { args: { status: 'pending' } };
export const Skipped: Story = { args: { status: 'skipped' } };
export const Info: Story = { args: { status: 'info' } };

export const CustomLabel: Story = {
  args: { status: 'running', label: 'Uploading 3/10' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Uploading 3/10')).toBeVisible();
  },
};

// AllStates shows every state in each variant and size (used for screenshots).
export const AllStates: Story = {
  render: () => (
    <Stack gap="4" data-testid="all-states">
      {(['subtle', 'outline', 'surface'] as const).map((variant) => (
        <Box key={variant}>
          <Text fontSize="sm" color="ink.muted" mb="2">
            {variant}
          </Text>
          <HStack gap="2" wrap="wrap">
            {statuses.map((s) => (
              <StatusBadge key={s} status={s} variant={variant} />
            ))}
          </HStack>
        </Box>
      ))}
      <Box>
        <Text fontSize="sm" color="ink.muted" mb="2">
          sizes
        </Text>
        <HStack gap="2" wrap="wrap" align="center">
          <StatusBadge status="running" size="sm" />
          <StatusBadge status="running" size="md" />
          <StatusBadge status="running" size="lg" />
        </HStack>
      </Box>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText('Passed')).toHaveLength(3);
    await expect(canvasElement.querySelectorAll('[data-status]')).toHaveLength(statuses.length * 3 + 3);
  },
};
