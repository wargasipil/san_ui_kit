import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useAccountStyles } from '../styles';

// AccountSection is one section of the Account page: a small-caps label and
// its rows in a card.
export function AccountSection({ label, children, testId }: { label: ReactNode; children: ReactNode; testId?: string }) {
  const styles = useAccountStyles();
  return (
    <chakra.section css={styles.section} data-testid={testId}>
      <chakra.h2 css={styles.sectionLabel}>{label}</chakra.h2>
      <chakra.div css={styles.card}>{children}</chakra.div>
    </chakra.section>
  );
}
