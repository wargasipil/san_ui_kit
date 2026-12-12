import { HStack, Stack, Text } from '@chakra-ui/react';
import { LanguageSwitch, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function LanguageSwitchBasic() {
  const { lang, t } = useT<DemoKey>();
  return (
    <Stack gap="3">
      <HStack gap="4">
        <LanguageSwitch size="md" />
        <Text fontSize="sm" color="ink.muted">
          {t('demo.lang.current')} <b>{lang}</b> ({t(`lang.${lang}`)})
        </Text>
      </HStack>
      <HStack gap="2">
        <StatusBadge status="passed" />
        <StatusBadge status="running" />
        <StatusBadge status="failed" />
      </HStack>
    </Stack>
  );
}
