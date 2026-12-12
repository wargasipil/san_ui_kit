import { chakra } from '@chakra-ui/react';
import { Avatar } from '../../../components/Avatar';
import { useAccountStyles } from '../styles';
import type { AccountProfile } from '../types';

// ProfileCard is the top of the Account page: the person icon (or photo),
// the name and its subtitle.
export function ProfileCard({ account }: { account: AccountProfile }) {
  const styles = useAccountStyles();
  return (
    <chakra.div css={styles.profile} data-testid="account-profile">
      <Avatar size="lg" src={account.avatar} />
      <div>
        <chakra.div css={styles.profileName}>{account.name}</chakra.div>
        {account.subtitle && <chakra.div css={styles.subtitle}>{account.subtitle}</chakra.div>}
      </div>
    </chakra.div>
  );
}
