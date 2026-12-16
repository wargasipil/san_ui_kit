import { Button, chakra, SimpleGrid, Stack, Text, useBreakpointValue } from '@chakra-ui/react';
import { FormPage, icons, useT } from '@wargasipil/san-ui-kit';
import { errorsIn } from '../checks';
import { addUnit, changeUnit, removeUnit, type SectionProps } from '../form';
import type { ProdKey } from '../messages';
import { unitColumns, UnitRow } from './UnitRow';

// UnitsSection is "Units & prices": the column headings, one UnitRow per
// unit (the first is the base unit stock is counted in), and "Add unit". A
// bigger unit cheaper than the units it holds is answered on its price.
export function UnitsSection({ form, onChange, errors }: SectionProps) {
  const { t } = useT<ProdKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const heading = (key: ProdKey) => (
    <chakra.span textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase" letterSpacing="wide">
      {t(key)}
    </chakra.span>
  );
  return (
    <FormPage.Section id="units" title={t('prod.sec.units')} errors={errorsIn(errors, 'units')}>
      <Stack gap="3">
        <Text textStyle="sm" color="ink.muted">
          {t('prod.form.unitsHint')}
        </Text>
        {!phone && (
          <SimpleGrid templateColumns={unitColumns} gap="3" aria-hidden pb="1" borderBottomWidth="1px" borderColor="border">
            {heading('prod.form.unit')}
            {heading('prod.form.contains')}
            {heading('prod.form.sellPrice')}
          </SimpleGrid>
        )}
        {form.units.map((u, i) => (
          <UnitRow
            key={u.key}
            unit={u}
            index={i}
            prev={i > 0 ? form.units[i - 1].name : ''}
            errors={errors}
            phone={phone}
            onChange={(change) => onChange(changeUnit(form, u.key, change))}
            onRemove={() => onChange(removeUnit(form, u.key))}
          />
        ))}
        <Button variant="outline" w="full" onClick={() => onChange(addUnit(form))} data-testid="add-unit">
          <icons.add />
          {t('prod.form.addUnit')}
        </Button>
      </Stack>
    </FormPage.Section>
  );
}
