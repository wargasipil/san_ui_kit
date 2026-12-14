import { Field, Grid, NativeSelect, Text } from '@chakra-ui/react';
import { addDays, DatePicker, FormPage, fromIsoDate, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { buySuppliers } from '../buying';
import { type AgrErrors, type AgrForm, headErrors } from '../form';
import type { AgrPageKey } from '../messages';

export interface HeadSectionProps {
  form: AgrForm;
  errors: AgrErrors;
  onChange(form: AgrForm): void;
}

// HeadSection is the form's first card: the supplier (with its payment
// terms), Valid from and the optional "until" (empty: no end date).
export function HeadSection({ form, errors, onChange }: HeadSectionProps) {
  const { t } = useT<AgrPageKey>();
  return (
    <FormPage.Section id="head" title={t('agr.secHead')} errors={headErrors(errors)}>
      <Grid templateColumns={{ base: '1fr', md: '2fr 1fr 1fr' }} gap="4">
        <Field.Root required invalid={errors.supplier}>
          <Field.Label>
            {t('agr.supplier')}
            <Field.RequiredIndicator />
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.supplier}
              onChange={(e) => onChange({ ...form, supplier: e.target.value })}
              data-testid="agr-supplier"
            >
              <option value="">{t('agr.supplierPick')}</option>
              {buySuppliers.map((s) => (
                <option key={s.code} value={s.code}>
                  {t('agr.supplierTerm', { name: s.name, days: s.termDays })}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{t('agr.supplierMissing')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={errors.from}>
          <Field.Label>
            {t('agr.from')}
            <Field.RequiredIndicator />
          </Field.Label>
          <DatePicker
            value={form.from ? toDateValue(form.from) : null}
            onValueChange={({ iso }) => onChange({ ...form, from: iso ? fromIsoDate(iso) : null })}
            invalid={errors.from}
            data-testid="agr-from"
          />
          <Field.ErrorText>{t('agr.fromMissing')}</Field.ErrorText>
        </Field.Root>
        <Field.Root invalid={errors.to}>
          <Field.Label>{t('agr.to')}</Field.Label>
          <DatePicker
            value={form.to ? toDateValue(form.to) : null}
            onValueChange={({ iso }) => onChange({ ...form, to: iso ? fromIsoDate(iso) : null })}
            min={form.from ? toDateValue(addDays(form.from, 1)) : undefined}
            invalid={errors.to}
            data-testid="agr-to"
          />
          {errors.to ? (
            <Field.ErrorText>{t('agr.toBefore')}</Field.ErrorText>
          ) : (
            <Text textStyle="xs" color="ink.muted" mt="1">
              {t('agr.toHint')}
            </Text>
          )}
        </Field.Root>
      </Grid>
    </FormPage.Section>
  );
}
