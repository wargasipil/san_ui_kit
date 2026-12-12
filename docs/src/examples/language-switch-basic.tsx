import { HStack, Stack, Text } from '@chakra-ui/react';
import { LanguageSwitch, StatusBadge, useT } from '@wargasipil/san-ui-kit';

export default function LanguageSwitchBasic() {
  const { lang, t } = useT();
  return (
    <Stack gap="3">
      <HStack gap="4">
        <LanguageSwitch size="md" />
        <Text fontSize="sm" color="ink.muted">
          Current language: <b>{lang}</b> ({t(`lang.${lang}`)})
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
