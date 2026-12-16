import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArchiveRestoreIcon, ChevronRightIcon, WalletIcon } from 'lucide-react';
import type { Supplier } from '../data';
import type { SupKey } from '../messages';

export interface RowActions {
  open(s: Supplier): void;
  edit(s: Supplier): void;
  pay(s: Supplier, po?: string): void;
  archive(s: Supplier): void;
  restore(s: Supplier): void;
}

export interface RowMenuProps {
  s: Supplier;
  actions: RowActions;
  // withPay puts Pay first: on phones, where the card has no room for the
  // row's fast button, for a supplier that is owed money.
  withPay?: boolean;
}

// RowMenu is the "..." at the end of a row and of a phone card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, and archive last, in red,
// under a divider (it asks first). An archived supplier offers Restore
// there instead. A click on it does not open the row.
export function RowMenu({ s, actions, withPay = false }: RowMenuProps) {
  const { t } = useT<SupKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('sup.row.menu', { name: s.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${s.code}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
            {withPay && (
              <Menu.Item value="pay" onSelect={() => actions.pay(s)}>
                <WalletIcon />
                {t('sup.row.pay')}
              </Menu.Item>
            )}
            <Menu.Item value="open" onSelect={() => actions.open(s)}>
              <ChevronRightIcon />
              {t('sup.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(s)}>
              <icons.edit />
              {t('sup.row.edit')}
            </Menu.Item>
            <Menu.Separator />
            {s.status === 'active' ? (
              <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(s)}>
                <ArchiveIcon />
                {t('sup.row.archive')}
              </Menu.Item>
            ) : (
              <Menu.Item value="restore" onSelect={() => actions.restore(s)}>
                <ArchiveRestoreIcon />
                {t('sup.row.restore')}
              </Menu.Item>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
