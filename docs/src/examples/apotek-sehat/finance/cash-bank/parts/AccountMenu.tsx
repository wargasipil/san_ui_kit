import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArrowLeftRightIcon, ChevronRightIcon } from 'lucide-react';
import type { Account } from '../data';
import type { CashKey } from '../messages';

export interface AccountActions {
  open(a: Account): void;
  move(a: Account): void;
  edit(a: Account): void;
  archive(a: Account): void;
}

// AccountMenu is the "..." at the end of an account's row and card
// (guidelines section 5, "Actions", rules 3 and 5): open, edit, and archive
// last, in red, under a divider (it asks first). On phones, where the row
// has no room for the fast button, Move money comes first. A click on it does
// not open the row.
export function AccountMenu({ account, actions, withMove = false }: { account: Account; actions: AccountActions; withMove?: boolean }) {
  const { t } = useT<CashKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('cash.row.menu', { name: account.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`account-menu-${account.id}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
            {withMove && (
              <Menu.Item value="move" onSelect={() => actions.move(account)}>
                <ArrowLeftRightIcon />
                {t('cash.move')}
              </Menu.Item>
            )}
            <Menu.Item value="open" onSelect={() => actions.open(account)}>
              <ChevronRightIcon />
              {t('cash.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(account)}>
              <icons.edit />
              {t('cash.row.edit')}
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(account)}>
              <ArchiveIcon />
              {t('cash.row.archive')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
