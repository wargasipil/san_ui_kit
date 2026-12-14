import { Field, Grid, NativeSelect } from '@chakra-ui/react';
import { DatePicker, FormPage, fromIsoDate, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { buySuppliers } from '../buying';
import { warehouses } from '../data';
import { type PoErrors, type PoForm, setSupplier } from '../form';
import type { PoKey } from '../messages';

export interface OrderSectionProps {
  form: PoForm;
  errors: PoErrors;
  onChange(form: PoForm): void;
}

// OrderSection is the top of Create PO: the supplier (with its payment
// terms), the warehouse the goods go to and the PO's date.
export function OrderSection({ form, errors, onChange }: OrderSectionProps) {
  const { t } = useT<PoKey>();
  const count = [errors.supplier, errors.warehouse].filter(Boolean).length;
  return (
    <FormPage.Section id="order" title={t('po.secOrder')} errors={count}>
      <Grid templateColumns={{ base: '1fr', md: '2fr 1.5fr 1.5fr' }} gap="4">
        <Field.Root required invalid={errors.supplier}>
          <Field.Label>
            {t('po.supplier')}
            <Field.RequiredIndicator />
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.supplier}
              onChange={(e) => onChange(setSupplier(form, e.target.value))}
              data-testid="po-supplier"
            >
              <option value="">{t('po.supplierPick')}</option>
              {buySuppliers.map((s) => (
                <option key={s.code} value={s.code}>
                  {t('po.supplierOption', { name: s.name, n: s.termDays })}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{t('po.required')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={errors.warehouse}>
          <Field.Label>
            {t('po.warehouse')}
            <Field.RequiredIndicator />
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.warehouse}
              onChange={(e) => onChange({ ...form, warehouse: e.target.value })}
              data-testid="po-warehouse"
            >
              <option value="">{t('po.warehousePick')}</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{t('po.required')}</Field.ErrorText>
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('po.day')}</Field.Label>
          <DatePicker
            value={toDateValue(form.day)}
            onValueChange={({ iso }) => {
              const d = iso ? fromIsoDate(iso) : null;
              if (d) onChange({ ...form, day: d });
            }}
            label={t('po.day')}
          />
        </Field.Root>
      </Grid>
    </FormPage.Section>
  );
}
