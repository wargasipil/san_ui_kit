import { Field, Stack, Switch, Textarea } from '@chakra-ui/react';
import { FormPage, useT } from '@wargasipil/san-ui-kit';
import { categoryPath } from '../choices';
import type { SectionProps } from '../form';
import type { ProdKey } from '../messages';
import { FormField } from './FormField';

// LabelSection is "Label & barcode": "Prescription only" (it follows the
// category until the user flips it), whether a price label with the barcode
// is printed when stock comes in, and a note.
export function LabelSection({ form, onChange }: SectionProps) {
  const { t } = useT<ProdKey>();
  const set = (change: Partial<typeof form>) => onChange({ ...form, ...change });
  const rxHint = form.rxSet
    ? t('prod.form.rxOwn')
    : form.category
      ? t('prod.form.rxFollows', { name: categoryPath(form.category) })
      : t('prod.form.rxNoCategory');
  return (
    <FormPage.Section id="labels" title={t('prod.sec.labels')}>
      <Stack gap="4">
        <Field.Root>
          <Switch.Root
            colorPalette="brand"
            checked={form.rx}
            onCheckedChange={(e) => set({ rx: e.checked, rxSet: true })}
            data-testid="prod-rx"
          >
            <Switch.HiddenInput />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label>{t('prod.form.rx')}</Switch.Label>
          </Switch.Root>
          <Field.HelperText>{rxHint}</Field.HelperText>
        </Field.Root>
        <Field.Root>
          <Switch.Root colorPalette="brand" checked={form.printLabel} onCheckedChange={(e) => set({ printLabel: e.checked })}>
            <Switch.HiddenInput />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label>{t('prod.form.printLabel')}</Switch.Label>
          </Switch.Root>
          <Field.HelperText>{t('prod.form.printLabelHint')}</Field.HelperText>
        </Field.Root>
        <FormField label={t('prod.form.note')} optional>
          <Textarea
            rows={2}
            value={form.note}
            onChange={(e) => set({ note: e.target.value })}
            placeholder={t('prod.form.notePlaceholder')}
          />
        </FormField>
      </Stack>
    </FormPage.Section>
  );
}
