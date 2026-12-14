import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { FilterIcon } from 'lucide-react';
import { buySuppliers } from '../buying';
import type { PoKey } from '../messages';

export interface SupplierMenuProps {
  supplier: string | null;
  onSupplier(code: string | null): void;
}

// SupplierMenu is the toolbar's Filter: one supplier or any; the count shows
// on the button while it filters.
export function SupplierMenu({ supplier, onSupplier }: SupplierMenuProps) {
  const { t } = useT<PoKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter">
          <FilterIcon />
          {t('po.filter')}
          {supplier && ' · 1'}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="56">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{t('po.filterSupplier')}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup
                value={supplier ?? 'any'}
                onValueChange={({ value }) => onSupplier(value === 'any' ? null : value)}
              >
                <Menu.RadioItem value="any">
                  {t('po.filterAny')}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
                {buySuppliers.map((s) => (
                  <Menu.RadioItem key={s.code} value={s.code}>
                    {s.name}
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
