import { HStack, Text } from '@chakra-ui/react';
import { ThemeSwitch, useColorMode, useColorModeValue } from '@wargasipil/san-ui-kit';

export default function ThemeSwitchBasic() {
  const { setting, mode } = useColorMode();
  const label = useColorModeValue('a light page', 'a dark page');
  return (
    <HStack gap="4">
      <ThemeSwitch size="md" />
      <Text fontSize="sm" color="ink.muted">
        Chosen: <b>{setting}</b> · shown: <b>{mode}</b> ({label})
      </Text>
    </HStack>
  );
}
