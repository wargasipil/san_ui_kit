import { HStack, List, Text } from '@chakra-ui/react';
import { SanIcon, statusPalette, useT } from '@wargasipil/san-ui-kit';
import type { Activity } from '../data';
import type { DashKey } from '../messages';

// ActivityList shows the latest events, newest first, each with its status
// icon in the status colour and how long ago it happened.
export function ActivityList({ items }: { items: Activity[] }) {
  const { t } = useT<DashKey>();
  const ago = (m: number) => (m < 60 ? t('dash.ago', { n: m }) : t('dash.agoHours', { n: Math.round(m / 60) }));
  return (
    <List.Root variant="plain" gap="0">
      {items.map((a, i) => (
        <List.Item key={a.id} py="3" borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border">
          <HStack w="full" gap="3" align="flex-start">
            <SanIcon name={a.status} color={`${statusPalette[a.status]}.fg`} mt="0.5" label={t(`status.${a.status}`)} />
            <Text flex="1" color="ink" fontSize="sm">
              {t(a.text)}
            </Text>
            <Text color="ink.muted" fontSize="xs" whiteSpace="nowrap">
              {ago(a.minutesAgo)}
            </Text>
          </HStack>
        </List.Item>
      ))}
    </List.Root>
  );
}
