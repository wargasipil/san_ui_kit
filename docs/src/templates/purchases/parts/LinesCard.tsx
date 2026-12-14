import { Box, chakra, Flex, Table, Text, useBreakpointValue } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { buyMedicineOf, type BuyOrder, type PoLine } from '../buying';
import type { PoKey } from '../messages';
import { countText, money } from '../words';

// The colour of a line's received amount: green when all came, amber when
// part came, plain when none yet.
const tone = (l: PoLine) => (l.received >= l.qty ? 'green.fg' : l.received > 0 ? 'orange.fg' : undefined);
const edge = (l: PoLine) => (l.received >= l.qty ? 'green.solid' : l.received > 0 ? 'orange.solid' : 'transparent');

// LinesCard is the medicines of a PO: what was ordered, what came in (green
// in full, amber in part) and the price. On phones each line is a row with a
// green or amber edge, "30 / 30 box received" and its amount.
export function LinesCard({ o }: { o: BuyOrder }) {
  const { t, lang } = useT<PoKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  if (phone) {
    return (
      <Box data-testid="po-lines">
        {o.lines.map((l) => (
          <Flex key={l.sku} justify="space-between" gap="3" py="2.5" pl="3" borderLeftWidth="3px" borderColor={edge(l)} mb="2">
            <Box minW="0">
              <Text fontWeight="semibold">{buyMedicineOf(l.sku).name}</Text>
              <Text textStyle="xs" color="ink.muted">
                @ {money(l.price, lang)}
              </Text>
            </Box>
            <Box textAlign="end" flexShrink={0}>
              <Text textStyle="sm" color={tone(l)}>
                {t('po.line.of', { got: l.received, count: countText(t, l.qty, l.unit) })}
              </Text>
              <Text textStyle="xs" color="ink.muted" fontVariantNumeric="tabular-nums">
                {money(l.qty * l.price, lang)}
              </Text>
            </Box>
          </Flex>
        ))}
      </Box>
    );
  }
  return (
    <Table.Root size="sm" data-testid="po-lines">
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader>{t('po.line.medicine')}</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">{t('po.line.ordered')}</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">{t('po.line.received')}</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">{t('po.line.price')}</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {o.lines.map((l) => (
          <Table.Row key={l.sku}>
            <Table.Cell>{buyMedicineOf(l.sku).name}</Table.Cell>
            <Table.Cell textAlign="end">{countText(t, l.qty, l.unit)}</Table.Cell>
            <Table.Cell textAlign="end">
              <chakra.span color={tone(l)} fontWeight={l.received > 0 ? 'semibold' : 'normal'}>
                {l.received > 0 ? countText(t, l.received, l.unit) : '0'}
              </chakra.span>
            </Table.Cell>
            <Table.Cell textAlign="end" fontVariantNumeric="tabular-nums">
              {money(l.price, lang)}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
