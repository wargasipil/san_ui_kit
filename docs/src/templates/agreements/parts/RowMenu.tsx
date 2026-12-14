import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { CalendarPlusIcon, PencilIcon, Trash2Icon, XCircleIcon } from 'lucide-react';
import { type Agreement, buyMedicineOf, inForce } from '../buying';
import type { AgrPageKey } from '../messages';

export interface AgrActions {
  edit(a: Agreement): void;
  renew(a: Agreement): void;
  end(a: Agreement): void;
  remove(a: Agreement): void;
}

// RowMenu is the "..." at a row's end: Edit, Renew (an agreement with an end
// date), then in red End now on one in force, Delete on the others.
export function RowMenu({ a, actions }: { a: Agreement; actions: AgrActions }) {
  const { t } = useT<AgrPageKey>();
  const live = inForce(a);
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('agr.rowMenu', { name: buyMedicineOf(a.sku).name })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${a.id}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="edit" onSelect={() => actions.edit(a)} data-testid="row-edit">
              <PencilIcon />
              {t('agr.edit')}
            </Menu.Item>
            {a.to && (
              <Menu.Item value="renew" onSelect={() => actions.renew(a)} data-testid="row-renew">
                <CalendarPlusIcon />
                {t('agr.renew')}
              </Menu.Item>
            )}
            <Menu.Separator />
            {live ? (
              <Menu.Item value="end" color="red.fg" onSelect={() => actions.end(a)} data-testid="row-end">
                <XCircleIcon />
                {t('agr.endNow')}
              </Menu.Item>
            ) : (
              <Menu.Item value="delete" color="red.fg" onSelect={() => actions.remove(a)} data-testid="row-delete">
                <Trash2Icon />
                {t('agr.delete')}
              </Menu.Item>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
