import { Button, Flex, Grid, Text } from '@chakra-ui/react';
import { FormPage, useT } from '@wargasipil/san-ui-kit';
import { SparklesIcon } from 'lucide-react';
import { addLine, fillSuggestions, formTotal, type PoErrors, type PoForm } from '../form';
import type { PoKey } from '../messages';
import { money } from '../words';
import { LineRow, lineCols } from './LineRow';
import { LineSearch } from './LineSearch';

export interface LinesSectionProps {
  form: PoForm;
  errors: PoErrors;
  onChange(form: PoForm): void;
}

const heads = ['po.line.medicine', 'po.col.unit', 'po.col.qty', 'po.col.buyPrice', 'po.col.subtotal'] as const;

// LinesSection is "Medicines · n" of Create PO: the search / scan box that
// adds a line (Enter adds the first match, so a scanner works), Fill from
// restock suggestions beside it, the lines and the total under them.
export function LinesSection({ form, errors, onChange }: LinesSectionProps) {
  const { t, lang } = useT<PoKey>();
  const count = (errors.noLines ? 1 : 0) + Object.values(errors.lines).reduce((s, l) => s + (l.qty ? 1 : 0) + (l.price ? 1 : 0), 0);
  return (
    <FormPage.Section id="lines" title={`${t('po.lines')} · ${form.lines.length}`} errors={count}>
      <Flex gap="3" align={{ base: 'stretch', md: 'flex-start' }} direction={{ base: 'column-reverse', md: 'row' }}>
        <LineSearch onAdd={(sku) => onChange(addLine(form, sku))} />
        <Button variant="outline" size="md" onClick={() => onChange(fillSuggestions(form))} data-testid="po-fill-restock">
          <SparklesIcon />
          {t('po.fillRestock')}
        </Button>
      </Flex>
      {form.lines.length > 0 && (
        <Grid templateColumns={lineCols} gap="3" hideBelow="md" mt="4" pb="2" borderBottomWidth="1px" borderColor="border">
          {heads.map((k, i) => (
            <Text
              key={k}
              textStyle="xs"
              fontWeight="semibold"
              color="ink.muted"
              textTransform="uppercase"
              textAlign={i === heads.length - 1 ? 'end' : 'start'}
            >
              {t(k)}
            </Text>
          ))}
        </Grid>
      )}
      {form.lines.map((l, i) => (
        <LineRow key={l.key} form={form} line={l} n={i + 1} errors={errors.lines[l.key] ?? {}} onChange={onChange} />
      ))}
      {errors.noLines && (
        <Text textStyle="sm" color="red.fg" mt="3" data-testid="po-no-lines">
          {t('po.noLines')}
        </Text>
      )}
      {form.lines.length > 0 && (
        <Flex justify="flex-end" align="baseline" gap="6" pt="3" data-testid="po-form-total">
          <Text textStyle="sm" color="ink.muted">
            {t('po.total')}
          </Text>
          <Text textStyle="lg" fontWeight="bold" fontVariantNumeric="tabular-nums">
            {money(formTotal(form), lang)}
          </Text>
        </Flex>
      )}
    </FormPage.Section>
  );
}
