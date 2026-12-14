import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ChevronRightIcon, ShoppingCartIcon } from 'lucide-react';
import type { Customer } from '../data';
import type { CustKey } from '../messages';

export interface RowActions {
  open(c: Customer): void;
  edit(c: Customer): void;
  sell(c: Customer): void;
  archive(c: Customer): void;
}

// RowMenu is the "..." at the end of a customer's row and card (guidelines
// section 5, "Actions", rules 3 and 5): open, edit, sell to this customer,
// and archive last, in red, under a divider (it asks first). The row has no
// fast button: no step is done on a customer many times a day from the
// list. A click on it does not open the row.
export function RowMenu({ c, actions }: { c: Customer; actions: RowActions }) {
  const { t } = useT<CustKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('cust.row.menu', { name: c.name })}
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
              {t('cust.row.open')}
            </Menu.Item>
            <Menu.Item value="edit" onSelect={() => actions.edit(c)}>
              <icons.edit />
              {t('cust.row.edit')}
            </Menu.Item>
            <Menu.Item value="sell" onSelect={() => actions.sell(c)}>
              <ShoppingCartIcon />
              {t('cust.row.sell')}
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="archive" color="red.fg" onSelect={() => actions.archive(c)}>
              <ArchiveIcon />
              {t('cust.row.archive')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
