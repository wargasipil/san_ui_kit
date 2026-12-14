import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ChevronRightIcon, FolderPlusIcon } from 'lucide-react';
import type { Category } from '../data';
import type { CatKey } from '../messages';
import type { CategoryRow } from '../tree';

export interface RowActions {
  open(c: Category): void;
  edit(c: Category): void;
  addSub(group: Category): void;
  archive(c: Category): void;
}

// RowMenu is the "..." at the end of a category's row and card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, add a sub-category (on
// groups only: two levels), and archive last, in red, under a divider. The
// row has no fast button. A click on it does not open the row.
export function RowMenu({ row, actions }: { row: CategoryRow; actions: RowActions }) {
  const { t } = useT<CatKey>();
  const { c } = row;
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('cat.row.menu', { name: c.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${c.id}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(c)}>
              <ChevronRightIcon />
              {t('cat.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(c)}>
              <icons.edit />
              {t('cat.row.edit')}
            </Menu.Item>
            {c.parent === null && (
              <Menu.Item value="addSub" onSelect={() => actions.addSub(c)}>
                <FolderPlusIcon />
                {t('cat.row.addSub')}
              </Menu.Item>
            )}
            <Menu.Separator />
            <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(c)}>
              <ArchiveIcon />
              {t('cat.row.archive')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
