import { Button, chakra, Menu, Portal } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { sortOptions, useDataTable } from '../context';

// SortMenu sorts by any sortable column from a small menu (the cards' header
// row on phones; usable in a toolbar too). Choosing the sorted column again
// flips its direction.
export function SortMenu() {
  const t = useDataTable();
  const { texts, styles } = t;
  const options = sortOptions(t.columns, t.sort);
  if (options.length === 0) return null;
  const active = options.find((o) => o.active);
  const dir = (desc: boolean) => texts.text(desc ? 'sortDesc' : 'sortAsc');
  const Icon = t.sort ? (t.sort.desc ? icons.sortDesc : icons.sortAsc) : icons.sort;
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button variant="outline" size="sm" css={styles.sortMenuButton} data-testid="sort-menu">
          <Icon aria-hidden />
          {active ? `${texts.text('sort')}: ${active.label}` : texts.text('sort')}
          {active && <chakra.span srOnly>{`, ${dir(active.desc)}`}</chakra.span>}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{texts.text('sortMenu')}</Menu.ItemGroupLabel>
              {options.map((o) => (
                <Menu.Item
                  key={o.key}
                  value={o.key}
                  onSelect={() => t.toggleSort(o.key)}
                  fontWeight={o.active ? 'semibold' : undefined}
                  data-testid={`sort-option-${o.key}`}
                >
                  <chakra.span flex="1">{o.label}</chakra.span>
                  {o.active &&
                    (o.desc ? <icons.sortDesc aria-label={dir(true)} /> : <icons.sortAsc aria-label={dir(false)} />)}
                </Menu.Item>
              ))}
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
