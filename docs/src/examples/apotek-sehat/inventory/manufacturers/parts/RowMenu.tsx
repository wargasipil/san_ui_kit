import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArchiveRestoreIcon, ChevronRightIcon } from 'lucide-react';
import type { Manufacturer } from '../data';
import type { MfKey } from '../messages';

export interface RowActions {
  open(m: Manufacturer): void;
  edit(m: Manufacturer): void;
  archive(m: Manufacturer): void;
  restore(m: Manufacturer): void;
}

// RowMenu is the "..." at the end of a row and of a phone card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, and archive last, in red,
// under a divider (it asks first). An archived manufacturer offers Restore
// there instead. A click on it does not open the row.
export function RowMenu({ m, actions }: { m: Manufacturer; actions: RowActions }) {
  const { t } = useT<MfKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('mf.row.menu', { name: m.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${m.code}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(m)}>
              <ChevronRightIcon />
              {t('mf.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(m)}>
              <icons.edit />
              {t('mf.row.edit')}
            </Menu.Item>
            <Menu.Separator />
            {m.status === 'active' ? (
              <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(m)}>
                <ArchiveIcon />
                {t('mf.row.archive')}
              </Menu.Item>
            ) : (
              <Menu.Item value="restore" onSelect={() => actions.restore(m)}>
                <ArchiveRestoreIcon />
                {t('mf.row.restore')}
              </Menu.Item>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
