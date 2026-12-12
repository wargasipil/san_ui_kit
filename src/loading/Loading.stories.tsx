import { Box, Button, HStack, Stack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoadingArea, LoadingTimingContext, SanSkeleton, useLoadingState, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { StoryKey } from '../../fixtures/storyMessages';

// The skeleton building block and the timing of every loader (guidelines
// section 6, "Loading", rules 1 and 5).

function Shapes() {
  return (
    <LoadingArea maxW="sm">
      <HStack gap="3">
        <SanSkeleton shape="circle" />
        <Box flex="1">
          <SanSkeleton w="50%" />
          <SanSkeleton w="30%" textStyle="xs" />
        </Box>
        <SanSkeleton shape="pill" />
      </HStack>
      <SanSkeleton lines={3} />
      <SanSkeleton shape="block" h="24" />
    </LoadingArea>
  );
}

// Timing loads for `ms` and shows what useLoadingState makes of it.
function Timing({ ms }: { ms: number }) {
  const { t } = useT<StoryKey>();
  const [loading, setLoading] = useState(false);
  const load = useLoadingState(loading);
  const start = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), ms);
  };
  return (
    <Stack gap="3" maxW="sm">
      <Button size="sm" variant="outline" onClick={start} disabled={loading} alignSelf="flex-start">
        {t('story.loading.loadFor', { ms })}
      </Button>
      <Text data-testid="phase">
        {t(load.show ? 'story.loading.skeleton' : loading ? 'story.loading.waiting' : 'story.loading.content')}
      </Text>
      {load.show ? (
        <LoadingArea slow={load.slow}>
          <SanSkeleton lines={2} />
        </LoadingArea>
      ) : (
        <Text>{t('story.loading.theContent')}</Text>
      )}
    </Stack>
  );
}

const meta = {
  title: 'Foundations/Loading',
  component: Shapes,
} satisfies Meta<typeof Shapes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Skeletons: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('skeleton').length).toBe(6);
    await expect(c.getByRole('status')).toHaveTextContent('Loading…');
  },
};

// After 10 s a line asks about the connection (shown here with a short timing).
export const SlowLine: Story = {
  render: () => (
    <LoadingTimingContext.Provider value={{ delay: 0, slow: 50 }}>
      <Slow />
    </LoadingTimingContext.Provider>
  ),
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByTestId('loading-slow')).toHaveTextContent(
      'Still loading… slow connection?',
    );
  },
};

function Slow() {
  const load = useLoadingState(true);
  return load.show ? (
    <LoadingArea slow={load.slow} maxW="sm">
      <SanSkeleton lines={2} />
    </LoadingArea>
  ) : null;
}

// A quick load (under 300 ms) never shows a loader.
export const QuickLoad: Story = {
  render: () => <Timing ms={150} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button'));
    await expect(c.getByTestId('phase')).toHaveTextContent('waiting');
    await waitFor(() => expect(c.getByTestId('phase')).toHaveTextContent('content'));
    await expect(c.queryByTestId('skeleton')).toBeNull();
  },
};

// A longer load shows the skeleton after 300 ms and keeps it at least 400 ms.
export const LongerLoad: Story = {
  render: () => <Timing ms={500} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button'));
    await waitFor(() => expect(c.getByTestId('phase')).toHaveTextContent('skeleton'));
    await waitFor(() => expect(c.getByTestId('phase')).toHaveTextContent('content'), { timeout: 2000 });
  },
};
