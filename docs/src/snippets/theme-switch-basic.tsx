import { HStack, Text } from '@chakra-ui/react';
import { ThemeSwitch, useColorMode, useColorModeValue, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function ThemeSwitchBasic() {
  const { t } = useT<DemoKey>();
  const { setting, mode } = useColorMode();
  const label = useColorModeValue(t('demo.theme.lightPage'), t('demo.theme.darkPage'));
  return (
    <HStack gap="4">
      <ThemeSwitch size="md" />
      <Text fontSize="sm" color="ink.muted">
        {t('demo.theme.chosen')} <b>{setting}</b> · {t('demo.theme.shown')} <b>{mode}</b> ({label})
      </Text>
    </HStack>
  );
}
