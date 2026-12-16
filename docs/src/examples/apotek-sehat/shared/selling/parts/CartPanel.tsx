import { Box, Button, Kbd, Stack, Text } from '@chakra-ui/react';
import { EmptyState, MINUS, useT } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import type { SellKey } from '../textsEn';
import type { CashierState } from '../useCashier';
import { money } from '../words';
import { CartAlerts } from './CartAlerts';
import { CartLineRow } from './CartLineRow';
import { CustomerBox } from './CustomerBox';
import { PaymentBox } from './PaymentBox';
import { Totals } from './Totals';

export interface CartPanelProps {
  s: CashierState;
  onPickCustomer(): void;
  onAttachRx(): void;
}

// CartPanel is the right side of the cashier (on phones, the cart sheet):
// the customer, the warning bars and the lines scroll in their own area;
// pinned at the bottom (never scrolled away) are the totals,
// the payment and the solid Finish (F8).
export function CartPanel({ s, onPickCustomer, onAttachRx }: CartPanelProps) {
  const { t, lang } = useT<SellKey>();
  return (
    <Box display="flex" flexDirection="column" flex="1" h="full" minH="0" data-testid="pos-cart">
      <Stack gap="3" p="4" flex="1" minH="0" overflowY="auto">
        <CustomerBox customer={s.customer} onPick={onPickCustomer} />
        <CartAlerts customer={s.customer} hits={s.hits} rxLines={s.rxLines} rx={s.rx} onAttach={onAttachRx} onDetach={s.detach} />
        {s.lines.length === 0 ? (
          <EmptyState.Root size="sm" data-testid="pos-empty">
            <EmptyState.Indicator>
              <ShoppingCartIcon />
            </EmptyState.Indicator>
            <EmptyState.Title>{t('sell.cartEmpty')}</EmptyState.Title>
            <EmptyState.Description>{t('sell.cartEmptyHint')}</EmptyState.Description>
          </EmptyState.Root>
        ) : (
          <Box>
            {s.lines.map((l) => (
              <CartLineRow
                key={l.sku}
                line={l}
                rxMissing={!s.rx && s.rxLines.some((r) => r.sku === l.sku)}
                onQty={(q) => s.changeQty(l.sku, q)}
              />
            ))}
          </Box>
        )}
      </Stack>
      <Box p="4" borderTopWidth="1px" borderColor="border" bg="surface" flexShrink={0} data-testid="pos-pay-block">
        <Totals
          big
          lines={[
            { id: 'subtotal', label: t('sell.subtotal', { n: s.items }), value: money(s.total, lang), tone: 'muted' },
            { id: 'discount', label: t('sell.discount'), value: `${MINUS} ${money(0, lang)}`, tone: 'muted' },
            { id: 'total', label: t('sell.total'), value: money(s.total, lang), tone: 'total' },
          ]}
        />
        <Box mt="3">
          <PaymentBox s={s} />
        </Box>
        <Button
          mt="3"
          w="full"
          size="xl"
          colorPalette="brand"
          aria-disabled={s.problem !== null || undefined}
          opacity={s.problem ? 0.6 : 1}
          onClick={s.finish}
          data-testid="pos-finish"
        >
          {t('sell.finish')}
          <Kbd size="sm" variant="plain" color="brand.contrast" opacity={0.8} hideBelow="md">
            F8
          </Kbd>
        </Button>
        {s.problem && s.problem !== 'empty' && (
          <Text textStyle="xs" color="ink.muted" textAlign="center" mt="1.5" data-testid="pos-problem">
            {t(`sell.problem.${s.problem}`)}
          </Text>
        )}
      </Box>
    </Box>
  );
}
