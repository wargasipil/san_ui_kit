import { SimpleGrid } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Stat, useT } from '@wargasipil/san-ui-kit';
import type { StoryKey } from '../../../fixtures/storyMessages';
import { useStoryArgs } from '../../../fixtures/storyText';

const meta = {
  title: 'Components/Stat',
  component: Stat,
  args: { label: 'Runs today', value: '1,284' },
  argTypes: {
    trend: { control: 'inline-radio', options: ['up', 'down', 'flat'] },
    goodWhen: { control: 'inline-radio', options: ['up', 'down'] },
  },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <Stat {...useStoryArgs(args)} />;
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

function StatGrid() {
  const { t } = useT<StoryKey>();
  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="4">
      <Stat label={t('story.stat.runsToday')} value="1,284" delta="+12.5%" trend="up" />
      <Stat label={t('status.failed')} value="7" delta="-3" trend="down" goodWhen="down" />
      <Stat label={t('story.stat.medianDuration')} value="1.42" unit="s" delta="0%" trend="flat" />
      <Stat label={t('story.runs.colCost')} value="48,200,000" unit="IDR" help={t('story.stat.thisMonth')} />
    </SimpleGrid>
  );
}

export const Grid: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 960 }}>{Story()}</div>],
  render: () => <StatGrid />,
};

function StatSizes() {
  const { t } = useT<StoryKey>();
  return (
    <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
      <Stat size="sm" label={t('story.stat.small')} value="1,284" delta="+3%" trend="up" />
      <Stat size="md" label={t('story.stat.medium')} value="1,284" delta="+3%" trend="up" />
      <Stat size="lg" label={t('story.stat.large')} value="1,284" delta="+3%" trend="up" />
    </SimpleGrid>
  );
}

export const Sizes: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 960 }}>{Story()}</div>],
  render: () => <StatSizes />,
};

// Loading keeps the label and draws the value and the change as skeletons.
export const Loading: Story = {
  args: { value: undefined, loading: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText('Runs today')).toBeVisible();
    await waitFor(() => expect(c.getAllByTestId('skeleton').length).toBeGreaterThan(0));
    await expect(c.getByRole('status')).toHaveTextContent('Loading…');
  },
};
