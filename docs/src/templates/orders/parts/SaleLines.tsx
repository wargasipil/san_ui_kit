import { Box, Flex, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { medicineOf, money, type Sale, unitText } from '../selling';
import type { OrdersKey } from '../messages';

// SaleLines are the medicines of a sale on its page: the name, "3 strip ×
// Rp 4,500" (and the prescription it was given on) under it, the amount on
// the right.
export function SaleLines({ s }: { s: Sale }) {
  const { t, lang } = useT<OrdersKey>();
  return (
    <Box data-testid="sale-lines">
      {s.lines.map((l) => {
        const m = medicineOf(l.sku);
        const qty = t('ord.lineQty', { n: l.qty, unit: unitText(t, m.unit), price: money(l.price, lang) });
        return (
          <Flex key={l.sku} justify="space-between" gap="3" py="2.5" borderTopWidth="1px" borderColor="border" _first={{ borderTopWidth: '0', pt: '0' }}>
            <Box minW="0">
              <Text>{m.name}</Text>
              <Text textStyle="xs" color="ink.muted">
                {m.rx && s.rx ? `${qty} · ${t('ord.lineRx', { no: s.rx })}` : qty}
              </Text>
            </Box>
            <Text fontWeight="semibold" fontVariantNumeric="tabular-nums" flexShrink={0}>
              {money(l.price * l.qty, lang)}
            </Text>
          </Flex>
        );
      })}
    </Box>
  );
}
