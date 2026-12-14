import { chakra, IconButton, Input, InputGroup, SimpleGrid } from '@chakra-ui/react';
import { icons, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import type { FormErrors } from '../checks';
import type { UnitLine } from '../form';
import type { ProdKey } from '../messages';
import { FormField } from './FormField';

export interface UnitRowProps {
  unit: UnitLine;
  // index is the row's place: 0 is the base unit.
  index: number;
  // prev is the name of the unit above, which this one holds a number of.
  prev: string;
  errors: FormErrors;
  // phone shows each field's label (desktop has the column headings).
  phone: boolean;
  onChange(change: Partial<Omit<UnitLine, 'key'>>): void;
  onRemove(): void;
}

// The row's columns: unit, contains, selling price, remove.
export const unitColumns = { base: '1fr 1fr auto', md: '9rem 11rem 1fr 2.5rem' };

// UnitRow is one row of "Units & prices": the unit's name, how many of the
// unit above it holds ("satuan dasar" on the first row) and its selling
// price. Every row but the base one can be removed.
export function UnitRow({ unit, index, prev, errors, phone, onChange, onRemove }: UnitRowProps) {
  const { t } = useT<ProdKey>();
  const at = `unit.${unit.key}`;
  const base = index === 0;
  const row = t('prod.form.unitRow', { n: index + 1 });
  return (
    <SimpleGrid templateColumns={unitColumns} gap="3" alignItems="start" data-testid={`unit-row-${index}`}>
      <FormField label={`${t('prod.form.unit')}, ${row}`} srOnly={!phone} error={errors[`${at}.name`]}>
        <Input
          value={unit.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={base ? t('prod.form.unitPlaceholder') : undefined}
          data-testid={`unit-name-${index}`}
        />
      </FormField>
      {base ? (
        <chakra.span
          display="flex"
          alignItems="center"
          alignSelf={{ base: 'end', md: 'start' }}
          minH="10"
          color="ink.muted"
          textStyle="sm"
        >
          {t('prod.form.baseUnit')}
        </chakra.span>
      ) : (
        <FormField label={`${t('prod.form.contains')}, ${row}`} srOnly={!phone} error={errors[`${at}.contains`]}>
          <InputGroup endElement={<chakra.span textStyle="sm">{prev.trim().toLocaleLowerCase()}</chakra.span>}>
            <Input
              inputMode="numeric"
              value={unit.contains}
              onChange={(e) => onChange({ contains: e.target.value })}
              data-testid={`unit-contains-${index}`}
            />
          </InputGroup>
        </FormField>
      )}
      <chakra.div gridColumn={{ base: '1 / -1', md: 'auto' }} gridRow={{ base: '2', md: 'auto' }}>
        <FormField label={`${t('prod.form.sellPrice')}, ${row}`} srOnly={!phone} error={errors[`${at}.price`]}>
          <MoneyInput value={unit.price} onValueChange={({ value }) => onChange({ price: value })} data-testid={`unit-price-${index}`} />
        </FormField>
      </chakra.div>
      {base ? (
        <span />
      ) : (
        <IconButton
          variant="ghost"
          color="ink.muted"
          aria-label={t('prod.form.removeUnit', { name: unit.name || row })}
          onClick={onRemove}
          data-testid={`unit-remove-${index}`}
        >
          <icons.delete />
        </IconButton>
      )}
    </SimpleGrid>
  );
}
