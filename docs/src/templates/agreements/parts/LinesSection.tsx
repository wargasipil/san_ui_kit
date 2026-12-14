import { Grid, Text } from '@chakra-ui/react';
import { FormPage, useT } from '@wargasipil/san-ui-kit';
import type { Agreement } from '../buying';
import { addLine, type AgrErrors, type AgrForm, lineErrors, removeLine, setLine } from '../form';
import type { AgrPageKey } from '../messages';
import { LineRow } from './LineRow';
import { MedicineSearch } from './MedicineSearch';

export interface LinesSectionProps {
  form: AgrForm;
  // errors are the ones to show: conflicts at once, the rest after Save.
  errors: AgrErrors;
  list: readonly Agreement[];
  onChange(form: AgrForm): void;
}

const cols = { base: 'minmax(0, 1fr) 6.5rem', md: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1.4fr) auto' };

// LinesSection is "Medicines · n": the search / scan box on top, then a line
// per medicine and unit with the agreed price. On phones a line wraps to
// two rows (name and unit, then the price and remove).
export function LinesSection({ form, errors, list, onChange }: LinesSectionProps) {
  const { t } = useT<AgrPageKey>();
  const editing = form.lines.some((l) => l.id);
  return (
    <FormPage.Section id="lines" title={t('agr.secLines', { n: form.lines.length })} errors={lineErrors(errors)}>
      <MedicineSearch onAdd={(sku) => onChange(addLine(form, sku))} />
      {form.lines.length > 0 && (
        <Grid templateColumns={cols} gap="3" hideBelow="md" py="2" borderBottomWidth="1px" borderColor="border">
          {(['agr.col.medicine', 'agr.col.unit', 'agr.col.price'] as const).map((k) => (
            <Text key={k} textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase">
              {t(k)}
            </Text>
          ))}
        </Grid>
      )}
      {form.lines.map((l, i) => (
        <LineRow
          key={l.key}
          n={i + 1}
          line={l}
          supplier={form.supplier}
          list={list}
          errors={errors.lines[l.key] ?? {}}
          canRemove={!(editing && form.lines.length === 1)}
          cols={cols}
          onChange={(change) => onChange(setLine(form, l.key, change))}
          onRemove={() => onChange(removeLine(form, l.key))}
        />
      ))}
      {errors.noLines && (
        <Text textStyle="sm" color="red.fg" mt="2">
          {t('agr.noLines')}
        </Text>
      )}
    </FormPage.Section>
  );
}
