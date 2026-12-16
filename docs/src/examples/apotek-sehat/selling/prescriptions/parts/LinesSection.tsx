import { Box, Button, Field, Grid, IconButton, Input, InputGroup, NativeSelect, Text } from '@chakra-ui/react';
import { FormPage, icons, useT } from '@wargasipil/san-ui-kit';
import { emptyLine, type FormLine, lineErrors, type RxErrors, type RxForm, unitOfSku } from '../form';
import type { RxPageKey } from '../messages';
import { catalog, unitText } from '../selling';

export interface LinesSectionProps {
  form: RxForm;
  errors: RxErrors;
  onChange(form: RxForm): void;
}

const cols = { base: '1fr', md: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 2fr) auto' };

// LinesSection is "Medicines": one line per medicine with its quantity (in
// the medicine's unit) and the dosage as the doctor wrote it, a remove
// button per line and "Add medicine" under them.
export function LinesSection({ form, errors, onChange }: LinesSectionProps) {
  const { t } = useT<RxPageKey>();
  const setLine = (key: number, change: Partial<FormLine>) =>
    onChange({ ...form, lines: form.lines.map((l) => (l.key === key ? { ...l, ...change } : l)) });
  const next = Math.max(0, ...form.lines.map((l) => l.key)) + 1;
  return (
    <FormPage.Section id="lines" title={t('rx.secLines')} errors={lineErrors(errors)}>
      <Grid templateColumns={cols} gap="3" hideBelow="md" pb="2" borderBottomWidth="1px" borderColor="border">
        {(['rx.col.medicine', 'rx.col.qty', 'rx.col.use'] as const).map((k) => (
          <Text key={k} textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase">
            {t(k)}
          </Text>
        ))}
      </Grid>
      {form.lines.map((l, i) => {
        const e = errors.lines[l.key] ?? {};
        const unit = unitOfSku(l.sku);
        const n = i + 1;
        return (
          <Grid key={l.key} templateColumns={cols} gap="3" py="3" borderBottomWidth="1px" borderColor="border" data-testid={`rx-line-${n}`}>
            <Field.Root invalid={e.sku}>
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={l.sku}
                  aria-label={t('rx.lineLabel', { n, what: t('rx.col.medicine') })}
                  onChange={(ev) => setLine(l.key, { sku: ev.target.value })}
                >
                  <option value="">{t('rx.medicinePick')}</option>
                  {catalog.map((m) => (
                    <option key={m.sku} value={m.sku}>
                      {m.name}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <Field.ErrorText>{t('rx.lineMedicine')}</Field.ErrorText>
            </Field.Root>
            <Field.Root invalid={e.qty}>
              <InputGroup endElement={unit ? <Text textStyle="sm">{unitText(t, unit)}</Text> : undefined}>
                <Input
                  inputMode="numeric"
                  value={l.qty}
                  aria-label={t('rx.lineLabel', { n, what: t('rx.col.qty') })}
                  onChange={(ev) => setLine(l.key, { qty: ev.target.value.replace(/\D/g, '') })}
                />
              </InputGroup>
              <Field.ErrorText>{t('rx.lineQty')}</Field.ErrorText>
            </Field.Root>
            <Input
              value={l.use}
              placeholder={t('rx.usePlaceholder')}
              aria-label={t('rx.lineLabel', { n, what: t('rx.col.use') })}
              onChange={(ev) => setLine(l.key, { use: ev.target.value })}
            />
            <IconButton
              variant="ghost"
              color="ink.muted"
              aria-label={t('rx.removeLine', { n })}
              disabled={form.lines.length === 1}
              onClick={() => onChange({ ...form, lines: form.lines.filter((x) => x.key !== l.key) })}
            >
              <icons.delete />
            </IconButton>
          </Grid>
        );
      })}
      <Box mt="3">
        <Button size="sm" variant="outline" onClick={() => onChange({ ...form, lines: [...form.lines, emptyLine(next)] })} data-testid="rx-add-line">
          <icons.add />
          {t('rx.addLine')}
        </Button>
        {errors.noLines && (
          <Text textStyle="sm" color="red.fg" mt="2">
            {t('rx.noLines')}
          </Text>
        )}
      </Box>
    </FormPage.Section>
  );
}
