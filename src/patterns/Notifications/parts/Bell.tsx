import { IconButton, Popover, Portal, useControllableState, useMediaQuery } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../../icons';
import { CountBadge } from '../../../components/CountBadge';
import { useTexts } from '../../../i18n/context';
import { unreadIds } from '../logic';
import { useNotificationStyles } from '../styles';
import { notificationsTexts } from '../types';
import { NotificationPanel, type NotificationPanelProps } from './Panel';

export interface NotificationBellProps extends Omit<NotificationPanelProps, 'title' | 'onDone' | 'ref'> {
  // unreadCount is the number on the bell; default the unread items given
  // (pass it when the app has more unread than it lists).
  unreadCount?: number;
  // mode: 'auto' opens the panel from `md` on and the Notifications page
  // (seeAllHref / onSeeAll) on phones; 'panel' and 'page' force one.
  mode?: 'auto' | 'panel' | 'page';
  // open / defaultOpen / onOpenChange: the panel.
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(details: { open: boolean }): void;
  ref?: Ref<HTMLButtonElement>;
}

// NotificationBell is the bell in the app's top bar, with the unread count as
// a red number badge (hidden at 0, "99+" above 99; its label says the count).
// On desktop it opens NotificationPanel; on phones it opens the Notifications
// page.
export function NotificationBell({
  unreadCount,
  mode = 'auto',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  translations,
  ref,
  ...panel
}: NotificationBellProps) {
  const styles = useNotificationStyles();
  const texts = useTexts(notificationsTexts, translations);
  const [wide] = useMediaQuery(['(min-width: 48em)'], { ssr: false });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.({ open: next }),
  });
  const count = unreadCount ?? unreadIds(panel.items).length;
  const label = count > 0 ? texts.count('labelUnread', count) : texts.text('label');
  const icon = (
    <>
      <icons.notification />
      <CountBadge count={count} placement="corner" data-testid="bell-count" />
    </>
  );

  if (mode === 'page' || (mode === 'auto' && !wide)) {
    const { seeAllHref, onSeeAll } = panel;
    return (
      <IconButton
        ref={ref}
        asChild={!!seeAllHref}
        variant="ghost"
        size="md"
        css={styles.bell}
        aria-label={label}
        onClick={(event) => onSeeAll?.({ event })}
        data-testid="bell"
      >
        {seeAllHref ? <a href={seeAllHref}>{icon}</a> : icon}
      </IconButton>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)} positioning={{ placement: 'bottom-end' }}>
      <Popover.Trigger asChild>
        <IconButton ref={ref} variant="ghost" size="md" css={styles.bell} aria-label={label} data-testid="bell">
          {icon}
        </IconButton>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="auto" p="0" data-testid="notifications">
            <NotificationPanel
              {...panel}
              translations={translations}
              title={<Popover.Title fontWeight="semibold" textStyle="sm">{texts.text('title')}</Popover.Title>}
              onDone={() => setOpen(false)}
            />
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
