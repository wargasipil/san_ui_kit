import { Badge, Box, Flex, IconButton, Text } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { type CartLine, lineTotal, nudge, unitPrice } from '../cart';
import { medicineOf } from '../data';
import type { SellKey } from '../textsEn';
import { money, unitText } from '../words';
import { Stepper } from './Stepper';

export interface CartLineRowProps {
  line: CartLine;
  // rxMissing marks a prescription medicine while no prescription is attached.
  rxMissing: boolean;
  onQty(qty: number): void;
}

// CartLineRow is one line of the cart: the name and line total, the
// quantity stepper, the unit price, "needs Rx" while the prescription is
// missing, the bulk hint in green and the remove button.
export function CartLineRow({ line, rxMissing, onQty }: CartLineRowProps) {
  const { t, lang } = useT<SellKey>();
  const m = medicineOf(line.sku);
  const unit = unitText(t, m.unit);
  const hint = nudge(line);
  return (
    <Box py="3" borderBottomWidth="1px" borderColor="border" data-testid={`line-${m.sku}`}>
      <Flex justify="space-between" gap="3">
        <Text fontWeight="semibold">{m.name}</Text>
        <Text fontWeight="semibold" fontVariantNumeric="tabular-nums" data-testid={`line-total-${m.sku}`}>
          {money(lineTotal(line), lang)}
        </Text>
      </Flex>
      <Flex align="center" gap="3" mt="2" wrap="wrap">
        <Stepper
          value={line.qty}
          max={m.stock}
          onChange={onQty}
          lessLabel={t('sell.less', { name: m.name })}
          moreLabel={t('sell.more', { name: m.name })}
          label={t('sell.qty', { name: m.name })}
          testId={`step-${m.sku}`}
        />
        <Text textStyle="xs" color="ink.muted" fontVariantNumeric="tabular-nums">
          {t('sell.each', { unit: unit.charAt(0).toUpperCase() + unit.slice(1), price: money(unitPrice(m, line.qty), lang) })}
        </Text>
        {rxMissing && (
          <Badge colorPalette="orange" variant="subtle" size="sm">
            {t('sell.rxBadge')}
          </Badge>
        )}
        {hint && (
          <Text textStyle="xs" color="green.fg" data-testid={`nudge-${m.sku}`}>
            {t('sell.nudge', { n: hint.more, price: money(hint.price, lang), unit })}
          </Text>
        )}
        <IconButton
          size="xs"
          variant="ghost"
          ms="auto"
          color="ink.muted"
          aria-label={t('sell.remove', { name: m.name })}
          onClick={() => onQty(0)}
          data-testid={`remove-${m.sku}`}
        >
          <icons.delete />
        </IconButton>
      </Flex>
    </Box>
  );
}
