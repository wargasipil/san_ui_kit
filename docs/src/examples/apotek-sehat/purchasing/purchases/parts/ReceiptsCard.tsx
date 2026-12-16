import { Flex, Stack, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { BuyOrder } from '../buying';
import type { PoKey } from '../messages';
import { dayMonth } from '../words';

// ReceiptsCard is "Receipts": each time goods came in, the day and who took
// them in, how many medicines and the supplier's invoice.
export function ReceiptsCard({ o }: { o: BuyOrder }) {
  const { t, n, lang } = useT<PoKey>();
  if (o.receipts.length === 0) {
    return (
      <Text textStyle="sm" color="ink.muted">
        {t('po.noReceipts')}
      </Text>
    );
  }
  return (
    <Stack gap="2" data-testid="po-receipts">
      {o.receipts.map((r, i) => (
        <Flex key={i} justify="space-between" align="baseline" gap="3" wrap="wrap">
          <Text textStyle="xs" color="ink.muted">
            {t('po.receiptWho', { date: dayMonth(r.day, lang), who: r.by })}
          </Text>
          <Text textStyle="sm">{n('po.receiptLine', r.items, { invoice: r.invoice })}</Text>
        </Flex>
      ))}
    </Stack>
  );
}
