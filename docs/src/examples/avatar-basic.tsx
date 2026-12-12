import { HStack } from '@chakra-ui/react';
import { Avatar } from '@wargasipil/san-ui-kit';

export default function AvatarBasic() {
  return (
    <HStack gap="4">
      <Avatar size="sm" />
      <Avatar size="md" />
      <Avatar size="lg" />
    </HStack>
  );
}
