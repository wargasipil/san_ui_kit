import { chakra, type SystemStyleObject } from '@chakra-ui/react';

// OrDivider is the "or" line between the main sign-in button and the other
// ways to sign in. It is decoration for screen readers, which reach the next
// button anyway.
export function OrDivider({ label, styles }: { label: string; styles: Record<'divider' | 'line', SystemStyleObject> }) {
  return (
    <chakra.div css={styles.divider} aria-hidden data-testid="auth-or">
      <chakra.span css={styles.line} />
      {label}
      <chakra.span css={styles.line} />
    </chakra.div>
  );
}
