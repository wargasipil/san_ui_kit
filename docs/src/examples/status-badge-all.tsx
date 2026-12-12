import { HStack } from '@chakra-ui/react';
import { StatusBadge, statuses } from '@wargasipil/san-ui-kit';

export default function StatusBadgeAll() {
  return (
    <HStack gap="2" wrap="wrap">
      {statuses.map((s) => (
        <StatusBadge key={s} status={s} />
      ))}
    </HStack>
  );
}
