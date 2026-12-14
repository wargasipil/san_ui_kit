import { HStack } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { WhKey } from '../messages';
import { number } from '../format';

// AttentionCell says what in a warehouse needs action: an amber "6 low" for
// the medicines under their minimum (empty ones included), else a quiet
// "All stocked".
export function AttentionCell({ attention }: { attention: number }) {
  const { t, lang } = useT<WhKey>();
  return (
    <HStack as="span" gap="2">
      {attention > 0 ? (
        <StatusBadge status="warning" size="sm" label={t('wh.lowCount', { n: number(attention, lang) })} />
      ) : (
        <StatusBadge status="passed" size="sm" label={t('wh.allGood')} />
      )}
    </HStack>
  );
}
