import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ChevronRightIcon } from 'lucide-react';
import type { Product } from '../data';
import type { ProdKey } from '../messages';

export interface RowActions {
  open(p: Product): void;
  edit(p: Product): void;
  archive(p: Product): void;
}

// RowMenu is the "..." at the end of a medicine's row and card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, and archive last, in
// red, under a divider. The row has no fast button. A click on it does not
// open the row.
export function RowMenu({ p, actions }: { p: Product; actions: RowActions }) {
  const { t } = useT<ProdKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('prod.row.menu', { name: p.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${p.sku}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(p)}>
              <ChevronRightIcon />
              {t('prod.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(p)}>
              <icons.edit />
              {t('prod.row.edit')}
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(p)}>
              <ArchiveIcon />
              {t('prod.row.archive')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
