import { HStack, Stack } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function StatusBadgeVariants() {
  const { t } = useT<DemoKey>();
  return (
    <Stack gap="3">
      <HStack gap="2" wrap="wrap">
        <StatusBadge status="passed" size="sm" />
        <StatusBadge status="passed" size="md" />
        <StatusBadge status="passed" size="lg" />
      </HStack>
      <HStack gap="2" wrap="wrap">
        <StatusBadge status="running" variant="subtle" />
        <StatusBadge status="running" variant="outline" />
        <StatusBadge status="running" variant="surface" />
      </HStack>
      <HStack gap="2" wrap="wrap">
        <StatusBadge status="failed" label={t('demo.badge.checksFailed', { n: 3 })} />
        <StatusBadge status="warning" label={t('demo.badge.slow', { seconds: 12 })} />
      </HStack>
    </Stack>
  );
}
