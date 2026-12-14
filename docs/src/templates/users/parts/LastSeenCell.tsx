import { chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { User } from '../data';
import type { UserKey } from '../messages';
import { seenText } from '../words';

// LastSeenCell is the Last sign-in column: a green dot and "Active now"
// while the person uses the app, else the time of the last sign-in.
export function LastSeenCell({ u }: { u: User }) {
  const { t, lang } = useT<UserKey>();
  if (u.online) {
    return (
      <chakra.span display="inline-flex" alignItems="center" gap="2" whiteSpace="nowrap">
        <chakra.span aria-hidden boxSize="2" rounded="full" bg="green.solid" flexShrink={0} />
        {t('user.online')}
      </chakra.span>
    );
  }
  return <chakra.span whiteSpace="nowrap">{u.lastSignIn ? seenText(u.lastSignIn, lang) : t('user.never')}</chakra.span>;
}
