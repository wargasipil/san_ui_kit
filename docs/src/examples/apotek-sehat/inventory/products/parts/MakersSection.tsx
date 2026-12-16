import { NativeSelect, SimpleGrid } from '@chakra-ui/react';
import { FormPage, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { makers, type NamedChoice, suppliers } from '../choices';
import type { SectionProps } from '../form';
import type { ProdKey } from '../messages';
import { FormField } from './FormField';

// MakersSection is "Manufacturer & supplier": who makes the medicine, the
// supplier it is usually bought from (the Manufacturers and Suppliers
// examples' names) and the last purchase price of one base unit.
export function MakersSection({ form, onChange }: SectionProps) {
  const { t } = useT<ProdKey>();
  const set = (change: Partial<typeof form>) => onChange({ ...form, ...change });
  const unit = form.units[0]?.name.trim().toLocaleLowerCase() ?? '';
  const select = (value: string, pick: string, list: readonly NamedChoice[], onPick: (v: string) => void, id: string) => (
    <NativeSelect.Root>
      <NativeSelect.Field value={value} onChange={(e) => onPick(e.target.value)} data-testid={id}>
        <option value="">{pick}</option>
        {list.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
  return (
    <FormPage.Section id="makers" title={t('prod.sec.makers')}>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label={t('prod.form.maker')}>
          {select(form.maker, t('prod.form.pickMaker'), makers, (maker) => set({ maker }), 'prod-maker')}
        </FormField>
        <FormField label={t('prod.form.supplier')}>
          {select(form.supplier, t('prod.form.pickSupplier'), suppliers, (supplier) => set({ supplier }), 'prod-supplier')}
        </FormField>
        <FormField
          label={t('prod.form.buyPrice')}
          hint={unit ? t('prod.form.buyHint', { unit }) : t('prod.form.buyHintNoUnit')}
        >
          <MoneyInput value={form.buyPrice} onValueChange={({ value }) => set({ buyPrice: value })} data-testid="prod-buy" />
        </FormField>
      </SimpleGrid>
    </FormPage.Section>
  );
}
