import { Flex, Stack, Text } from '@chakra-ui/react';

export interface TotalLine {
  id: string;
  label: string;
  value: string;
  // tone: 'total' is the big bold total, 'good' green (change), 'warn'
  // amber (still owed), 'muted' the small grey lines.
  tone?: 'muted' | 'total' | 'good' | 'warn';
}

// Totals are the money lines of a sale: subtotal and discount small and
// muted, the total big and bold over a line, then what was paid and the
// change. The cashier's cart and an order's Payment card show them.
export function Totals({ lines, big = false }: { lines: readonly TotalLine[]; big?: boolean }) {
  return (
    <Stack gap="1.5" data-testid="totals">
      {lines.map((l) => (
        <Flex
          key={l.id}
          justify="space-between"
          align="baseline"
          gap="3"
          pt={l.tone === 'total' ? '2' : undefined}
          mt={l.tone === 'total' ? '1' : undefined}
          borderTopWidth={l.tone === 'total' && !big ? '1px' : undefined}
          borderColor="ink"
          data-testid={`total-${l.id}`}
        >
          <Text
            textStyle={l.tone === 'total' ? (big ? 'sm' : 'md') : 'sm'}
            fontWeight={l.tone === 'total' ? 'bold' : 'normal'}
            color={l.tone === 'total' ? 'ink' : 'ink.muted'}
          >
            {l.label}
          </Text>
          <Text
            textStyle={l.tone === 'total' ? (big ? '3xl' : 'md') : 'sm'}
            fontWeight={l.tone === 'total' ? 'bold' : l.tone === 'good' || l.tone === 'warn' ? 'semibold' : 'normal'}
            color={l.tone === 'good' ? 'green.fg' : l.tone === 'warn' ? 'orange.fg' : l.tone === 'total' ? 'ink' : 'ink.muted'}
            fontVariantNumeric="tabular-nums"
          >
            {l.value}
          </Text>
        </Flex>
      ))}
    </Stack>
  );
}
