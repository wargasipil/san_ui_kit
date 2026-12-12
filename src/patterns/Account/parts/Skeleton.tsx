import { chakra } from '@chakra-ui/react';
import { LoadingArea, SanSkeleton } from '../../../loading';
import { useAccountStyles } from '../styles';
import type { AccountTextName } from '../types';

// The Account page's skeletons while the account loads: the profile card (a
// circle for the photo, the name and its subtitle) and the rows of a section.

export function ProfileSkeleton({ slow, text }: { slow: boolean; text(name: AccountTextName): string }) {
  const styles = useAccountStyles();
  return (
    <LoadingArea slow={slow} label={text('loading')} translations={{ slow: text('slow') }}>
      <chakra.div css={styles.profile} data-testid="account-profile-skeleton">
        <SanSkeleton shape="circle" boxSize="14" />
        <chakra.div css={styles.profileText}>
          <SanSkeleton w="45%" textStyle="lg" />
          <SanSkeleton w="65%" textStyle="xs" />
        </chakra.div>
      </chakra.div>
    </LoadingArea>
  );
}

export function RowsSkeleton({ count }: { count: number }) {
  const styles = useAccountStyles();
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <chakra.div key={i} css={styles.row} aria-hidden data-testid="account-row-skeleton">
          <SanSkeleton w={i % 2 ? '35%' : '50%'} />
          <SanSkeleton shape="pill" w="9" css={styles.rowEnd} />
        </chakra.div>
      ))}
    </>
  );
}
