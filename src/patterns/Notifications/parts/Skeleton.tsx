import { chakra } from '@chakra-ui/react';
import { LoadingArea, SanSkeleton } from '../../../loading';
import { useNotificationStyles } from '../styles';
import type { NotificationsTextName } from '../types';

export interface NotificationSkeletonProps {
  // count is how many rows stand in for the coming items.
  count: number;
  slow: boolean;
  layout?: 'row' | 'card';
  text(name: NotificationsTextName): string;
}

// NotificationSkeleton stands in for the notifications while they load: per
// row a circle where the status icon goes, the title line and the meta line.
export function NotificationSkeleton({ count, slow, layout = 'row', text }: NotificationSkeletonProps) {
  const styles = useNotificationStyles();
  return (
    <LoadingArea slow={slow} label={text('loading')} translations={{ slow: text('slow') }} gap="0">
      {Array.from({ length: count }, (_, i) => (
        <chakra.div key={i} css={[styles.item, styles.skeletonItem]} data-layout={layout} data-testid="notification-skeleton">
          <SanSkeleton shape="circle" boxSize="9" />
          <chakra.span css={styles.text}>
            <SanSkeleton w={i % 2 ? '55%' : '75%'} />
            <SanSkeleton w="40%" textStyle="xs" />
          </chakra.span>
        </chakra.div>
      ))}
    </LoadingArea>
  );
}
