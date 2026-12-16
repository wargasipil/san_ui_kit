import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArrowLeftRightIcon, ChevronRightIcon, ClipboardCheckIcon } from 'lucide-react';
import type { Warehouse } from '../data';
import type { WhKey } from '../messages';

export interface WarehouseActions {
  open(w: Warehouse): void;
  move(w: Warehouse): void;
  count(w: Warehouse): void;
  edit(w: Warehouse): void;
  archive(w: Warehouse): void;
}

export interface RowMenuProps {
  w: Warehouse;
  actions: WarehouseActions;
  // withMove adds Move stock (on phones, where the row has no fast button).
  withMove?: boolean;
}

// RowMenu is the "..." at the end of a row and of a phone card (guidelines
// section 5, "Actions", rules 3 and 5): open, start a stock count, edit, and
// archive last, in red, under a divider. A click on it does not open the row.
export function RowMenu({ w, actions, withMove = false }: RowMenuProps) {
  const { t } = useT<WhKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('wh.row.menu', { name: w.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${w.id}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(w)}>
              <ChevronRightIcon />
              {t('wh.row.open')}
            </Menu.Item>
            {withMove && (
              <Menu.Item value="move" onSelect={() => actions.move(w)}>
                <ArrowLeftRightIcon />
                {t('wh.move')}
              </Menu.Item>
            )}
            <Menu.Item value="count" onSelect={() => actions.count(w)}>
              <ClipboardCheckIcon />
              {t('wh.startCount')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(w)}>
              <icons.edit />
              {t('wh.row.edit')}
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(w)}>
              <ArchiveIcon />
              {t('wh.row.archive')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
