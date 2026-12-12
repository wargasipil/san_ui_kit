import { chakra, HStack } from '@chakra-ui/react';
import { CountBadge, icons } from '@wargasipil/san-ui-kit';

export default function CountBadgeBasic() {
  return (
    <HStack gap="6">
      <CountBadge count={3} />
      <CountBadge count={42} />
      <CountBadge count={150} />
      {[3, 150].map((n) => (
        <chakra.span key={n} position="relative" display="inline-flex" p="2" color="brand.fg">
          <icons.notification />
          <CountBadge count={n} placement="corner" />
        </chakra.span>
      ))}
    </HStack>
  );
}
