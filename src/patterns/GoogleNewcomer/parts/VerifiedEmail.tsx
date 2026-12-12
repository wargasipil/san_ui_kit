import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import { GoogleMark } from './GoogleMark';

// VerifiedEmail is the locked row at the top of the newcomer form: Google's
// G, the email Google gave and "From Google, verified". It is not a field:
// the email cannot change here.
export function VerifiedEmail({
  email,
  label,
  verified,
  styles,
}: {
  email: string;
  label: string;
  verified: string;
  styles: Record<'account' | 'accountMark' | 'accountEmail' | 'accountNote', SystemStyleObject>;
}) {
  return (
    <chakra.div css={styles.account} role="group" aria-label={label} data-testid="google-account">
      <chakra.span css={styles.accountMark}>
        <GoogleMark />
      </chakra.span>
      <chakra.div minW="0">
        <chakra.div css={styles.accountEmail}>{email}</chakra.div>
        <chakra.div css={styles.accountNote}>{verified}</chakra.div>
      </chakra.div>
    </chakra.div>
  );
}
