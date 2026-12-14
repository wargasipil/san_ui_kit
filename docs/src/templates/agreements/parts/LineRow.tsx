import { Box, Field, Grid, IconButton, NativeSelect, Text } from '@chakra-ui/react';
import { icons, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { type Agreement, buyMedicineOf, type BuyUnit } from '../buying';
import { type AgrLine, lastPrice, type LineErrors } from '../form';
import type { AgrPageKey } from '../messages';
import { conflictText, money, unitText } from '../words';

export interface LineRowProps {
  n: number;
  line: AgrLine;
  supplier: string;
  list: readonly Agreement[];
  errors: LineErrors;
  // canRemove is false on the only line of an edit.
  canRemove: boolean;
  cols: Record<string, string>;
  onChange(change: Partial<AgrLine>): void;
  onRemove(): void;
}

// LineRow is one medicine of the form: its name with "last bought Rp X"
// under it when known, the unit (the medicine's units), the agreed price and
// a remove button. A conflict (the same medicine and unit twice, or an
// agreement whose dates overlap) shows in red under the line.
export function LineRow({ n, line, supplier, list, errors, canRemove, cols, onChange, onRemove }: LineRowProps) {
  const { t, lang } = useT<AgrPageKey>();
  const m = buyMedicineOf(line.sku);
  const last = supplier ? lastPrice(list, supplier, line.sku, line.unit) : null;
  return (
    <Box py="3" borderBottomWidth="1px" borderColor="border" data-testid={`agr-line-${n}`}>
      <Grid templateColumns={cols} gap="3" alignItems="center">
        <Box minW="0">
          <Text textStyle="sm" truncate>
            {m.name}
          </Text>
          {last !== null && (
            <Text textStyle="xs" color="ink.muted">
              {t('agr.lastHint', { price: money(last, lang) })}
            </Text>
          )}
        </Box>
        <NativeSelect.Root size="sm">
          <NativeSelect.Field
            value={line.unit}
            aria-label={t('agr.lineLabel', { n, what: t('agr.col.unit') })}
            onChange={(e) => onChange({ unit: e.target.value as BuyUnit })}
            data-testid={`agr-line-${n}-unit`}
          >
            {m.units.map((u) => (
              <option key={u} value={u}>
                {unitText(t, u)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <Field.Root invalid={errors.price}>
          <MoneyInput
            size="sm"
            value={line.price}
            onValueChange={({ value }) => onChange({ price: value })}
            aria-label={t('agr.lineLabel', { n, what: t('agr.col.price') })}
            data-testid={`agr-line-${n}-price`}
          />
          <Field.ErrorText>{t('agr.priceMissing')}</Field.ErrorText>
        </Field.Root>
        <IconButton
          size="sm"
          variant="ghost"
          color="ink.muted"
          aria-label={t('agr.removeLine', { n })}
          disabled={!canRemove}
          onClick={onRemove}
          data-testid={`agr-line-${n}-remove`}
        >
          <icons.delete />
        </IconButton>
      </Grid>
      {errors.conflict && (
        <Text textStyle="sm" color="red.fg" mt="1.5" role="alert" data-testid={`agr-line-${n}-conflict`}>
          {conflictText(t, lang, errors.conflict)}
        </Text>
      )}
    </Box>
  );
}
