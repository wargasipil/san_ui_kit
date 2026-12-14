import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { UserStatus } from '../data';
import type { UserKey } from '../messages';

// UserStatusBadge: Active in green, Inactive in grey.
export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { t } = useT<UserKey>();
  return <StatusBadge status={status === 'active' ? 'passed' : 'skipped'} label={t(`user.status.${status}`)} />;
}
