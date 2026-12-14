import { chakra, HStack, Stack } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { can, rights } from '../access';
import type { Role } from '../data';
import type { UserKey } from '../messages';
import { RightMark } from './RightMark';

// RoleRights is the access matrix on a phone: only the person's own role, as
// a list of its rights with a check or a dash each.
export function RoleRights({ role }: { role: Role }) {
  const { t } = useT<UserKey>();
  const title = t('user.access.ofRole', { role: t(`user.role.${role}`) });
  return (
    <Stack
      as="section"
      gap="0"
      borderWidth="1px"
      borderColor="border"
      rounded="lg"
      bg="surface"
      aria-label={title}
      data-testid="role-rights"
    >
      <chakra.h3 px="3" py="2.5" textStyle="xs" fontWeight="semibold" textTransform="uppercase" letterSpacing="wider" color="brand.fg">
        {title}
      </chakra.h3>
      <chakra.ul listStyleType="none" m="0" p="0">
        {rights.map((right) => (
          <HStack as="li" key={right} justify="space-between" px="3" minH="11" borderTopWidth="1px" borderColor="border">
            <chakra.span color="ink">{t(`user.right.${right}`)}</chakra.span>
            <RightMark yes={can(role, right)} />
          </HStack>
        ))}
      </chakra.ul>
    </Stack>
  );
}
