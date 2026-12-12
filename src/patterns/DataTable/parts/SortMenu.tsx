import { Button, chakra, Menu, Portal } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { isSortable, useDataTable } from '../context';

// SortMenu sorts by any sortable column from a small menu (the cards' header
// row on phones; usable in a toolbar too). Choosing the sorted column again
// flips its direction.
export function SortMenu() {
  const t = useDataTable();
  const { texts, styles } = t;
  const sortable = t.columns.filter(isSortable);
  if (sortable.length === 0) return null;
  const active = sortable.find((c) => c.key === t.sort?.key);
  const dir = (desc: boolean) => texts.text(desc ? 'sortDesc' : 'sortAsc');
  const Icon = t.sort ? (t.sort.desc ? icons.sortDesc : icons.sortAsc) : icons.sort;
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button variant="outline" size="sm" css={styles.sortMenuButton} data-testid="sort-menu">
          <Icon aria-hidden />
          {active ? `${texts.text('sort')}: ${active.header}` : texts.text('sort')}
          {active && t.sort && <chakra.span srOnly>{`, ${dir(t.sort.desc)}`}</chakra.span>}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{texts.text('sortMenu')}</Menu.ItemGroupLabel>
              {sortable.map((c) => {
                const on = t.sort?.key === c.key;
                const desc = t.sort?.desc ?? false;
                return (
                  <Menu.Item
                    key={c.key}
                    value={c.key}
                    onSelect={() => t.toggleSort(c.key)}
                    fontWeight={on ? 'semibold' : undefined}
                    data-testid={`sort-option-${c.key}`}
                  >
                    <chakra.span flex="1">{c.header}</chakra.span>
                    {on &&
                      (desc ? (
                        <icons.sortDesc aria-label={dir(true)} />
                      ) : (
                        <icons.sortAsc aria-label={dir(false)} />
                      ))}
                  </Menu.Item>
                );
              })}
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
