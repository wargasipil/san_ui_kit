import { Box, Field, Grid, IconButton, Input, NativeSelect, Text } from '@chakra-ui/react';
import { icons, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { buyMedicineOf, type BuyUnit } from '../buying';
import { type FormLine, lineTotal, overAgreed, type PoForm, removeLine, setLine, setUnit } from '../form';
import type { PoKey } from '../messages';
import { countText, money, unitText } from '../words';

export const lineCols = {
  base: '1fr 1fr',
  md: 'minmax(0, 3fr) minmax(5rem, 1fr) minmax(5rem, 1fr) minmax(8rem, 1.6fr) minmax(7rem, 1.4fr) auto',
};

export interface LineRowProps {
  form: PoForm;
  line: FormLine;
  n: number;
  errors: { qty?: boolean; price?: boolean };
  onChange(form: PoForm): void;
}

// LineRow is one medicine of Create PO: its name with a hint under it (the
// stock and the weekly sales; red when the price is above the price agreed
// with this supplier, the price field red too), the unit, the quantity, the
// buy price, the line's subtotal and a remove button.
export function LineRow({ form, line, n, errors, onChange }: LineRowProps) {
  const { t, lang } = useT<PoKey>();
  const m = buyMedicineOf(line.sku);
  const agreed = overAgreed(form, line);
  const what = (k: PoKey) => t('po.lineLabel', { what: t(k), name: m.name });
  const hint = agreed
    ? t('po.overAgreed', { price: money(agreed, lang) })
    : t('po.hint', { stock: countText(t, m.stock, m.units[0]), weekly: m.weekly });
  return (
    <Grid
      templateColumns={lineCols}
      gap="3"
      py="3"
      alignItems="center"
      borderBottomWidth="1px"
      borderColor="border"
      data-testid={`po-line-${n}`}
    >
      <Box gridColumn={{ base: '1 / -1', md: 'auto' }} minW="0">
        <Text>{m.name}</Text>
        <Text textStyle="xs" color={agreed ? 'red.fg' : 'ink.muted'} data-testid={agreed ? `po-line-${n}-over` : undefined}>
          {hint}
        </Text>
      </Box>
      {m.units.length > 1 ? (
        <NativeSelect.Root size="sm">
          <NativeSelect.Field
            value={line.unit}
            aria-label={what('po.col.unit')}
            onChange={(e) => onChange(setUnit(form, line.key, e.target.value as BuyUnit))}
          >
            {m.units.map((u) => (
              <option key={u} value={u}>
                {unitText(t, u)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      ) : (
        <Text textStyle="sm">{unitText(t, line.unit)}</Text>
      )}
      <Field.Root invalid={errors.qty}>
        <Input
          size="sm"
          inputMode="numeric"
          value={line.qty}
          aria-label={what('po.col.qty')}
          onChange={(e) => onChange(setLine(form, line.key, { qty: e.target.value.replace(/\D/g, '') }))}
          data-testid={`po-line-${n}-qty`}
        />
        <Field.ErrorText>{t('po.qtyError')}</Field.ErrorText>
      </Field.Root>
      <Field.Root invalid={errors.price || agreed !== null}>
        <MoneyInput
          size="sm"
          value={line.price}
          aria-label={what('po.col.buyPrice')}
          onValueChange={({ value }) => onChange(setLine(form, line.key, { price: value }))}
          data-testid={`po-line-${n}-price`}
        />
        {errors.price && <Field.ErrorText>{t('po.priceError')}</Field.ErrorText>}
      </Field.Root>
      <Text textAlign="end" fontWeight="semibold" fontVariantNumeric="tabular-nums" whiteSpace="nowrap">
        {money(lineTotal(line), lang)}
      </Text>
      <IconButton
        variant="ghost"
        size="sm"
        color="ink.muted"
        justifySelf="end"
        aria-label={t('po.removeLine', { name: m.name })}
        onClick={() => onChange(removeLine(form, line.key))}
        data-testid={`po-line-${n}-remove`}
      >
        <icons.delete />
      </IconButton>
    </Grid>
  );
}
