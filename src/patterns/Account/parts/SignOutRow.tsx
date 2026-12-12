import { chakra } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import { confirmSignOut } from '../helpers';
import { useAccountStyles } from '../styles';
import type { AccountTextName } from '../types';

// SignOutRow is the red Sign out row of the Account page; it asks first.
export function SignOutRow({ texts, onSignOut }: { texts: Texts<AccountTextName>; onSignOut(): unknown }) {
  const styles = useAccountStyles();
  return (
    <chakra.button
      type="button"
      css={[styles.row, styles.signOut]}
      onClick={() => confirmSignOut(texts, onSignOut)}
      data-testid="account-sign-out"
    >
      <chakra.span css={[styles.rowIcon, styles.signOut]} aria-hidden>
        <icons.signOut />
      </chakra.span>
      <chakra.span css={styles.rowLabel}>{texts.text('signOut')}</chakra.span>
    </chakra.button>
  );
}
