import { chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import type { UserKey } from '../messages';

// RightMark is one cell of the access matrix: a green check when the role
// has the right, a muted dash when not. Screen readers hear "Allowed" or
// "Not allowed".
export function RightMark({ yes }: { yes: boolean }) {
  const { t } = useT<UserKey>();
  return (
    <chakra.span
      role="img"
      aria-label={yes ? t('user.access.yes') : t('user.access.no')}
      display="inline-flex"
      verticalAlign="middle"
      alignItems="center"
      justifyContent="center"
      color={yes ? 'green.fg' : 'fg.subtle'}
      data-allowed={yes ? '' : undefined}
    >
      {yes ? <CheckIcon size={16} strokeWidth={2.5} aria-hidden /> : <chakra.span aria-hidden>—</chakra.span>}
    </chakra.span>
  );
}
