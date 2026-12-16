import { Badge } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { Role } from '../data';
import type { UserKey } from '../messages';

// RoleBadge names a user's role in the brand's soft colour (a role is not a
// state, so it takes none of the status colours).
export function RoleBadge({ role }: { role: Role }) {
  const { t } = useT<UserKey>();
  return (
    <Badge colorPalette="brand" variant="subtle" size="md" data-testid="role-badge">
      {t(`user.role.${role}`)}
    </Badge>
  );
}
