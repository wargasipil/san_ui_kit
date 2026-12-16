import { chakra, Input, InputGroup, NativeSelect, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { addDays, DatePicker, fromIsoDate, FormPage, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { errorsIn } from '../checks';
import { warehouses } from '../choices';
import { today } from '../data';
import type { SectionProps } from '../form';
import type { ProdKey } from '../messages';
import { FormField } from './FormField';

// StockSection is "Opening stock", optional: the warehouse, the quantity in
// the base unit, the batch and its expiry date (the kit's DatePicker, from
// tomorrow on). Left empty, the medicine starts with no stock; a quantity
// needs its batch and expiry. The edit page leaves it out: stock that exists
// is changed by stock work.
export function StockSection({ form, onChange, errors }: SectionProps) {
  const { t } = useT<ProdKey>();
  const set = (change: Partial<typeof form>) => onChange({ ...form, ...change });
  const unit = form.units[0]?.name.trim().toLocaleLowerCase() ?? '';
  return (
    <FormPage.Section id="stock" title={t('prod.sec.stock')} optional errors={errorsIn(errors, 'stock')}>
      <Stack gap="4">
        <Text textStyle="sm" color="ink.muted">
          {t('prod.form.stockHint')}
        </Text>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <FormField label={t('prod.form.warehouse')}>
            <NativeSelect.Root>
              <NativeSelect.Field value={form.warehouse} onChange={(e) => set({ warehouse: e.target.value })}>
                {warehouses.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.name}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </FormField>
          <FormField label={t('prod.form.quantity')} error={errors.quantity}>
            <InputGroup endElement={unit ? <chakra.span textStyle="sm">{unit}</chakra.span> : undefined}>
              <Input
                inputMode="numeric"
                value={form.quantity}
                onChange={(e) => set({ quantity: e.target.value })}
                data-testid="stock-quantity"
              />
            </InputGroup>
          </FormField>
          <FormField label={t('prod.form.batch')} error={errors.batch}>
            <Input
              value={form.batch}
              onChange={(e) => set({ batch: e.target.value })}
              placeholder={t('prod.form.batchPlaceholder')}
              data-testid="stock-batch"
            />
          </FormField>
          <FormField label={t('prod.form.expiry')} error={errors.expiry}>
            <DatePicker
              value={form.expiry ? toDateValue(form.expiry) : null}
              onValueChange={({ iso }) => set({ expiry: iso ? fromIsoDate(iso) : null })}
              min={toDateValue(addDays(today, 1))}
              label={t('prod.form.expiry')}
            />
          </FormField>
        </SimpleGrid>
      </Stack>
    </FormPage.Section>
  );
}
