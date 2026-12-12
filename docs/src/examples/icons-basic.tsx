import { Button, HStack, IconButton, Stack, Text } from '@chakra-ui/react';
import { icons, notify, SanIcon, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// The map's icons go straight into Chakra parts (buttons size them), or
// through SanIcon for the kit's sizes and an accessible name.
export default function IconsBasic() {
  const { t } = useT<DemoKey>();
  return (
    <Stack gap="5">
      <HStack gap="2" wrap="wrap">
        <Button colorPalette="brand" size="sm" onClick={() => notify(t('demo.runStarted'), 'success')}>
          <icons.run />
          {t('demo.icons.run')}
        </Button>
        <Button variant="outline" size="sm">
          <icons.download />
          {t('demo.icons.download')}
        </Button>
        <IconButton variant="ghost" size="sm" aria-label={t('confirm.delete')}>
          <icons.delete />
        </IconButton>
        <IconButton variant="ghost" size="sm" aria-label={t('nav.more')}>
          <icons.more />
        </IconButton>
      </HStack>
      <HStack gap="6" align="end" color="brand.fg">
        <Text as="span" fontSize="sm" display="inline-flex" alignItems="center" gap="1.5">
          <SanIcon name="workflow" size="sm" /> sm
        </Text>
        <Text as="span" fontSize="md" display="inline-flex" alignItems="center" gap="1.5">
          <SanIcon name="workflow" size="md" /> md
        </Text>
        <Text as="span" fontSize="lg" display="inline-flex" alignItems="center" gap="1.5">
          <SanIcon name="workflow" size="lg" /> lg
        </Text>
      </HStack>
      <HStack gap="4" fontSize="sm">
        <HStack gap="1.5">
          <SanIcon name="passed" size="sm" color="fg.success" label={t('status.passed')} />
          <Text as="span">{t('demo.icons.backupDone')}</Text>
        </HStack>
        <HStack gap="1.5">
          <SanIcon name="failed" size="sm" color="fg.error" label={t('status.failed')} />
          <Text as="span">{t('demo.upload.failed')}</Text>
        </HStack>
      </HStack>
    </Stack>
  );
}
