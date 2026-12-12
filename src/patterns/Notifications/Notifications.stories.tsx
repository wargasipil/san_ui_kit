import { Box, HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  NotificationBell,
  type NotificationItem,
  NotificationPanel,
  NotificationsPage,
  useT,
} from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { demoNotifications, demoNow, markRead as withRead } from '../../../fixtures/shell';
import type { StoryKey } from '../../../fixtures/storyMessages';

// The parts keep which items are read here, as an app would: onMarkRead marks
// them read. The texts come from the dictionary on every render.
function useItems(given: NotificationItem[] | undefined, allRead: boolean) {
  const { t } = useT<StoryKey>();
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const base = given ?? demoNotifications(t);
  const items = withRead(allRead ? base.map((n) => ({ ...n, unread: false })) : base, read);
  const markRead = ({ ids }: { ids: string[] }) => setRead((all) => new Set([...all, ...ids]));
  return { items, markRead };
}

interface DemoProps {
  part: 'bell' | 'panel' | 'page';
  // items replaces the demo notifications; allRead marks the demo ones read.
  items?: NotificationItem[];
  allRead?: boolean;
  unreadCount?: number;
  onOpen?(): void;
  onSeeAll?(): void;
  loading?: boolean;
}

function Demo({ part, items: given, allRead = false, unreadCount, onOpen, onSeeAll, loading }: DemoProps) {
  const { items, markRead } = useItems(given, allRead);
  const common = { items, onMarkRead: markRead, onOpen: () => onOpen?.(), loading };
  if (part === 'page') return <NotificationsPage {...common} now={demoNow} />;
  if (part === 'panel') {
    return (
      <Box maxW="22rem" borderWidth="1px" rounded="l2" bg="surface">
        <NotificationPanel {...common} onSeeAll={() => onSeeAll?.()} />
      </Box>
    );
  }
  return (
    <HStack justify="flex-end" minH="30rem" align="flex-start">
      <NotificationBell {...common} unreadCount={unreadCount} onSeeAll={() => onSeeAll?.()} />
    </HStack>
  );
}

const meta = {
  title: 'Patterns/Notifications',
  component: Demo,
  args: { part: 'bell', onOpen: fn(), onSeeAll: fn() },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;
const body = () => within(document.body);
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };

// The bell names its count; the badge is a number on its top-right corner.
export const Bell: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const bell = within(canvasElement).getByTestId('bell');
    await expect(bell).toHaveAccessibleName('Notifications, 3 unread');
    const badge = within(canvasElement).getByTestId('bell-count');
    await expect(badge).toHaveAttribute('data-count', '3');
    const b = bell.getBoundingClientRect();
    const r = badge.getBoundingClientRect();
    await expect(r.height).toBeGreaterThanOrEqual(18);
    await expect(r.right).toBeGreaterThan(b.right - 12);
    await expect(r.top).toBeLessThan(b.top + 8);
  },
};

export const BellManyUnread: Story = {
  globals: desktop,
  args: { unreadCount: 120 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('bell-count')).toHaveAttribute('data-count', '99+');
    await expect(within(canvasElement).getByTestId('bell')).toHaveAccessibleName('Notifications, 120 unread');
  },
};

export const BellNothingUnread: Story = {
  globals: desktop,
  args: { allRead: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByTestId('bell-count')).toBeNull();
    await expect(within(canvasElement).getByTestId('bell')).toHaveAccessibleName('Notifications');
  },
};

// Desktop: the bell opens the panel; a tap marks the item read and opens it.
export const BellOpensPanel: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByTestId('bell'));
    const panel = await body().findByTestId('notification-panel');
    await waitFor(() => expect(panel).toBeVisible());
    const [first] = within(panel).getAllByTestId('notification');
    await userEvent.click(first);
    await expect(args.onOpen).toHaveBeenCalledOnce();
    await waitFor(() => expect(within(canvasElement).getByTestId('bell-count')).toHaveAttribute('data-count', '2'));
  },
};

// Phones: the bell opens the Notifications page instead of the panel.
export const BellOnPhone: Story = {
  globals: phone,
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByTestId('bell'));
    await expect(args.onSeeAll).toHaveBeenCalledOnce();
    await expect(body().queryByTestId('notification-panel')).toBeNull();
  },
};

export const Panel: Story = {
  args: { part: 'panel' },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('notification')).toHaveLength(5);
    await userEvent.click(c.getByTestId('mark-all-read'));
    await waitFor(() => expect(c.queryAllByTestId('unread-dot')).toHaveLength(0));
    await userEvent.click(c.getByTestId('see-all'));
    await expect(args.onSeeAll).toHaveBeenCalledOnce();
  },
};

export const PanelEmpty: Story = {
  args: { part: 'panel', items: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('notifications-empty')).toHaveTextContent('All caught up');
  },
};

// The page: Today, Yesterday, then dates; the Unread tab; Mark as read.
export const Page: Story = {
  args: { part: 'page' },
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Notifications');
    await expect(c.getByTestId('day-today')).toHaveTextContent('Today');
    await expect(c.getByTestId('day-yesterday')).toHaveTextContent('Yesterday');
    await expect(c.getAllByTestId('notification')).toHaveLength(6);
    await expect(c.getByTestId('filter-unread')).toHaveAccessibleName('Unread (3)');
    await userEvent.click(c.getByTestId('filter-unread'));
    await waitFor(() => expect(c.getAllByTestId('notification')).toHaveLength(3));
    await userEvent.click(c.getByTestId('mark-all-read'));
    await waitFor(() => expect(c.getByTestId('notifications-empty')).toHaveTextContent('All caught up'));
  },
};

export const PageEmpty: Story = {
  args: { part: 'page', items: [] },
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('notifications-empty')).toHaveTextContent('All caught up');
    await expect(c.queryByTestId('mark-all-read')).toBeNull();
  },
};

// Loading: skeleton rows where the items go (after 300 ms); the title shows at once.
export const PanelLoading: Story = {
  args: { part: 'panel', items: [], loading: true },
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getAllByTestId('notification-skeleton')).toHaveLength(3));
    await expect(c.getByRole('status')).toHaveTextContent('Loading…');
    await expect(c.queryByTestId('notifications-empty')).toBeNull();
  },
};

export const PageLoading: Story = {
  args: { part: 'page', items: [], loading: true },
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Notifications');
    await waitFor(() => expect(c.getAllByTestId('notification-skeleton')).toHaveLength(5));
  },
};
