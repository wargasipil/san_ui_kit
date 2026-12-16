import { chakra, Field, IconButton, Input } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { type Stocks, medicineOf } from '../data';
import { number } from '../format';
import { readQty } from '../lines';
import type { WhKey } from '../messages';
import { available, type FieldError, type TransferLine } from '../transfer';

export interface TransferLinesProps {
  lines: readonly TransferLine[];
  stocks: Stocks;
  from: string | null;
  fromName: string;
  errors?: Record<string, FieldError>;
  onQty(sku: string, qty: number | null): void;
  onRemove(sku: string): void;
}

// TransferLines lists the medicines to move: the name with the source's
// stock under it, the quantity (a whole number up to that stock, its answer
// under the field) and a remove button.
export function TransferLines({ lines, stocks, from, fromName, errors, onQty, onRemove }: TransferLinesProps) {
  const { t, lang } = useT<WhKey>();
  if (lines.length === 0) return null;
  return (
    <chakra.div data-testid="transfer-lines">
      <chakra.div
        display="grid"
        gridTemplateColumns="minmax(0, 1fr) 7rem 2rem"
        gap="3"
        pb="1.5"
        borderBottomWidth="1px"
        borderColor="border"
        textStyle="xs"
        fontWeight="semibold"
        textTransform="uppercase"
        letterSpacing="wider"
        color="ink.muted"
        aria-hidden
      >
        <span>{t('wh.form.colMedicine')}</span>
        <span>{t('wh.form.colQty')}</span>
      </chakra.div>
      {lines.map((l) => {
        const m = medicineOf(l.sku);
        const error = errors?.[l.sku];
        const has = available(stocks, from, l.sku);
        return (
          <chakra.div
            key={l.sku}
            display="grid"
            gridTemplateColumns="minmax(0, 1fr) 7rem 2rem"
            gap="3"
            alignItems="start"
            py="2.5"
            borderBottomWidth="1px"
            borderColor="border.muted"
            data-testid={`line-${l.sku}`}
          >
            <chakra.div minW="0" pt="1.5">
              <chakra.div textStyle="sm" color="ink" fontWeight="medium" truncate>
                {m.name}
              </chakra.div>
              <chakra.div textStyle="xs" color="ink.muted">
                {t('wh.form.hint', { name: fromName, n: number(has, lang), unit: t(`wh.unit.${m.unit}` as WhKey) })}
              </chakra.div>
            </chakra.div>
            <Field.Root invalid={error !== undefined}>
              <Input
                size="sm"
                inputMode="numeric"
                value={l.qty === null ? '' : String(l.qty)}
                onChange={(e) => onQty(l.sku, readQty(e.target.value))}
                aria-label={t('wh.form.qtyOf', { name: m.name })}
                textAlign="end"
                data-testid={`qty-${l.sku}`}
              />
              <Field.ErrorText>{error ? t(error.key as WhKey, error.vars) : null}</Field.ErrorText>
            </Field.Root>
            <IconButton
              size="sm"
              variant="ghost"
              color="brand.fg"
              aria-label={t('wh.form.remove', { name: m.name })}
              onClick={() => onRemove(l.sku)}
            >
              <icons.close />
            </IconButton>
          </chakra.div>
        );
      })}
    </chakra.div>
  );
}
