import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { FilterIcon } from 'lucide-react';
import { buySuppliers, type BuyUnit, buyUnits } from '../buying';
import { type AgrFilter, filterCount } from '../filter';
import type { AgrPageKey } from '../messages';
import { unitText } from '../words';

// FilterMenu is the list's Filter button: one supplier and one unit, with
// the number of filters on in its label.
export function FilterMenu({ filter, onChange }: { filter: AgrFilter; onChange(f: AgrFilter): void }) {
  const { t } = useT<AgrPageKey>();
  const n = filterCount(filter);
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter">
          <FilterIcon />
          {t('agr.filter')}
          {n > 0 && ` · ${n}`}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="56">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{t('agr.filterSupplier')}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup
                value={filter.supplier ?? ''}
                onValueChange={({ value }) => onChange({ ...filter, supplier: value || null })}
              >
                {[{ code: '', name: t('agr.filterAny') }, ...buySuppliers].map((s) => (
                  <Menu.RadioItem key={s.code} value={s.code}>
                    {s.name}
                    <Menu.ItemIndicator />
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
            </Menu.ItemGroup>
            <Menu.Separator />
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{t('agr.filterUnit')}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup
                value={filter.unit ?? ''}
                onValueChange={({ value }) => onChange({ ...filter, unit: (value || null) as BuyUnit | null })}
              >
                {['', ...buyUnits].map((u) => (
                  <Menu.RadioItem key={u} value={u}>
                    {u ? unitText(t, u as BuyUnit) : t('agr.filterAny')}
                    <Menu.ItemIndicator />
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
