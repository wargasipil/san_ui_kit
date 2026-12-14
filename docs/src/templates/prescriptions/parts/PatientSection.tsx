import { Field, Input, InputGroup, NativeSelect, SimpleGrid, Text } from '@chakra-ui/react';
import { DatePicker, FormPage, fromIsoDate, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { patientErrors, type RxErrors, type RxForm, withIssued } from '../form';
import type { RxPageKey } from '../messages';
import { customerOf, customers } from '../selling';

export interface PatientSectionProps {
  form: RxForm;
  errors: RxErrors;
  onChange(form: RxForm): void;
}

// PatientSection is "Patient & doctor": the patient (picking one fills the
// age, weight and allergy from the customer), the doctor, the issue date
// and valid until, 90 days later unless picked.
export function PatientSection({ form, errors, onChange }: PatientSectionProps) {
  const { t } = useT<RxPageKey>();
  const set = (change: Partial<RxForm>) => onChange({ ...form, ...change });
  const pickPatient = (id: string) => {
    const c = customerOf(id);
    set({
      patient: id,
      age: c?.age != null ? String(c.age) : form.age,
      weight: c?.weight != null ? String(c.weight) : form.weight,
      allergy: c?.allergy ? t(`rx.allergen.${c.allergy}`) : form.allergy,
    });
  };
  return (
    <FormPage.Section id="patient" title={t('rx.secPatient')} errors={patientErrors(errors)}>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <Field.Root required invalid={errors.patient}>
          <Field.Label>
            {t('rx.patient')}
            <Field.RequiredIndicator />
          </Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field value={form.patient} onChange={(e) => pickPatient(e.target.value)} data-testid="rx-patient">
              <option value="">{t('rx.patientPick')}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.phone}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{t('rx.required')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={errors.doctor}>
          <Field.Label>
            {t('rx.doctor')}
            <Field.RequiredIndicator />
          </Field.Label>
          <Input value={form.doctor} onChange={(e) => set({ doctor: e.target.value })} data-testid="rx-doctor" />
          <Field.ErrorText>{t('rx.required')}</Field.ErrorText>
        </Field.Root>
      </SimpleGrid>
      <SimpleGrid columns={{ base: 2, md: 3 }} gap="4" mt="4">
        <Field.Root>
          <Field.Label>{t('rx.age')}</Field.Label>
          <InputGroup endElement={<Text textStyle="sm">{t('rx.ageUnit')}</Text>}>
            <Input inputMode="numeric" value={form.age} onChange={(e) => set({ age: e.target.value.replace(/\D/g, '') })} />
          </InputGroup>
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('rx.weight')}</Field.Label>
          <InputGroup endElement={<Text textStyle="sm">{t('rx.weightUnit')}</Text>}>
            <Input inputMode="numeric" value={form.weight} onChange={(e) => set({ weight: e.target.value.replace(/\D/g, '') })} />
          </InputGroup>
        </Field.Root>
        <Field.Root gridColumn={{ base: 'span 2', md: 'auto' }}>
          <Field.Label>{t('rx.allergy')}</Field.Label>
          <Input value={form.allergy} placeholder={t('rx.allergyNone')} onChange={(e) => set({ allergy: e.target.value })} />
        </Field.Root>
      </SimpleGrid>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" mt="4">
        <Field.Root required>
          <Field.Label>
            {t('rx.issued')}
            <Field.RequiredIndicator />
          </Field.Label>
          <DatePicker
            value={toDateValue(form.issued)}
            onValueChange={({ iso }) => {
              const d = iso ? fromIsoDate(iso) : null;
              if (d) onChange(withIssued(form, d));
            }}
            label={t('rx.issued')}
          />
        </Field.Root>
        <Field.Root invalid={errors.until}>
          <Field.Label>{t('rx.validTo')}</Field.Label>
          <DatePicker
            value={toDateValue(form.until)}
            onValueChange={({ iso }) => {
              const d = iso ? fromIsoDate(iso) : null;
              if (d) set({ until: d, untilSet: true });
            }}
            label={t('rx.validTo')}
            invalid={errors.until}
          />
          {errors.until ? <Field.ErrorText>{t('rx.validError')}</Field.ErrorText> : <Field.HelperText>{t('rx.validHint')}</Field.HelperText>}
        </Field.Root>
      </SimpleGrid>
    </FormPage.Section>
  );
}
