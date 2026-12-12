import { SimpleGrid } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Stat } from '../src';

const meta = {
  title: 'Components/Stat',
  component: Stat,
  args: { label: 'Runs today', value: '1,284' },
  argTypes: {
    trend: { control: 'inline-radio', options: ['up', 'down', 'flat'] },
    goodWhen: { control: 'inline-radio', options: ['up', 'down'] },
  },
  decorators: [(Story) => <div style={{ maxWidth: 280 }}>{Story()}</div>],
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};

export const Up: Story = {
  args: { delta: '+12.5%', trend: 'up', help: 'vs. yesterday' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('+12.5%')).toBeVisible();
    await expect(canvasElement.querySelector('[data-trend="up"]')).not.toBeNull();
  },
};

export const DownIsGood: Story = {
  args: { label: 'Failed runs', value: '7', delta: '-3', trend: 'down', goodWhen: 'down', help: 'vs. last week' },
};

export const DownIsBad: Story = {
  args: { label: 'Revenue', value: '48.2', unit: 'M IDR', delta: '-8%', trend: 'down' },
};

export const Flat: Story = {
  args: { label: 'Median duration', value: '1.42', unit: 's', delta: '0%', trend: 'flat' },
};

export const Grid: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 960 }}>{Story()}</div>],
  render: () => (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="4">
      <Stat label="Runs today" value="1,284" delta="+12.5%" trend="up" />
      <Stat label="Failed" value="7" delta="-3" trend="down" goodWhen="down" />
      <Stat label="Median duration" value="1.42" unit="s" delta="0%" trend="flat" />
      <Stat label="Cost" value="48,200,000" unit="IDR" help="this month" />
    </SimpleGrid>
  ),
};
