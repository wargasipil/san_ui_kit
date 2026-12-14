import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon, KeyRoundIcon, UserCheckIcon, UserXIcon } from 'lucide-react';
import { canActivate, canDeactivate } from '../access';
import type { User } from '../data';
import type { UserKey } from '../messages';

export interface RowActions {
  open(u: User): void;
  edit(u: User): void;
  reset(u: User): void;
  deactivate(u: User): void;
  activate(u: User): void;
}

// RowMenu is the "..." at the end of a user's row and card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, reset password, and
// Deactivate last, in red, under a divider (it asks first). An inactive
// account offers Activate there instead (not red: nothing is lost) and no
// password reset. The owner's account cannot be deactivated, so its menu
// has no such item. The row has no fast button.
export function RowMenu({ u, actions }: { u: User; actions: RowActions }) {
  const { t } = useT<UserKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('user.row.menu', { name: u.name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${u.id}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="52" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(u)}>
              <ChevronRightIcon />
              {t('user.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(u)}>
              <icons.edit />
              {t('user.row.edit')}
            </Menu.Item>
            {u.status === 'active' && (
              <Menu.Item value="reset" onSelect={() => actions.reset(u)}>
                <KeyRoundIcon />
                {t('user.row.reset')}
              </Menu.Item>
            )}
            {canDeactivate(u) && (
              <>
                <Menu.Separator />
                <Menu.Item value="deactivate" color="red.fg" onSelect={() => actions.deactivate(u)}>
                  <UserXIcon />
                  {t('user.row.deactivate')}
                </Menu.Item>
              </>
            )}
            {canActivate(u) && (
              <>
                <Menu.Separator />
                <Menu.Item value="activate" onSelect={() => actions.activate(u)}>
                  <UserCheckIcon />
                  {t('user.row.activate')}
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
