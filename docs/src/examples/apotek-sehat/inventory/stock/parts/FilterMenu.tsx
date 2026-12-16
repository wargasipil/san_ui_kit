import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { FilterIcon } from 'lucide-react';
import type { StkKey } from '../messages';

export interface FilterGroup {
  // name says what the group filters ("Warehouse"); value is the option on
  // (empty for any).
  name: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange(value: string | null): void;
}

// FilterMenu is the toolbar's Filter: one radio group per filter, "Any"
// first; the number of filters on shows on the button. From md on; phones
// get the same groups in the filter sheet (PhoneFilters).
export function FilterMenu({ groups, on }: { groups: readonly FilterGroup[]; on: number }) {
  const { t } = useT<StkKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter">
          <FilterIcon />
          {t('stk.filter')}
          {on > 0 && ` · ${on}`}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="52">
            {groups.map((g, i) => (
              <Menu.ItemGroup key={g.name}>
                {i > 0 && <Menu.Separator />}
                <Menu.ItemGroupLabel>{g.name}</Menu.ItemGroupLabel>
                <Menu.RadioItemGroup
                  value={g.value || 'any'}
                  onValueChange={({ value }) => g.onChange(value === 'any' ? null : value)}
                >
                  <Menu.RadioItem value="any">
                    {t('stk.filterAny')}
                    <Menu.ItemIndicator />
                  </Menu.RadioItem>
                  {g.options.map((o) => (
                    <Menu.RadioItem key={o.value} value={o.value} data-testid={`filter-${o.value}`}>
                      {o.label}
                      <Menu.ItemIndicator />
                    </Menu.RadioItem>
                  ))}
                </Menu.RadioItemGroup>
              </Menu.ItemGroup>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
