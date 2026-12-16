import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon, CopyIcon, PencilIcon, PrinterIcon, Undo2Icon, CircleXIcon } from 'lucide-react';
import { type BuyOrder, poStatus } from '../buying';
import type { PoKey } from '../messages';
import { canCancel, canReturn } from '../status';

export interface PoActions {
  open(o: BuyOrder): void;
  send(o: BuyOrder): void;
  receive(o: BuyOrder): void;
  pay(o: BuyOrder): void;
  edit(o: BuyOrder): void;
  duplicate(o: BuyOrder): void;
  print(o: BuyOrder): void;
  returnGoods(o: BuyOrder): void;
  cancel(o: BuyOrder): void;
}

// RowMenu is the "..." of a PO's row (guidelines section 5, "Actions"):
// open, edit (drafts), duplicate, print, return goods (once some came in),
// and Cancel PO last, in red, under a divider (while nothing came in). The
// fast button beside it holds the action that moves the PO on. A click on
// it does not open the row.
export function RowMenu({ o, actions }: { o: BuyOrder; actions: PoActions }) {
  const { t } = useT<PoKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('po.rowMenu', { no: o.no })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${o.no}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(o)}>
              <ChevronRightIcon />
              {t('po.open')}
            </Menu.Item>
            {poStatus(o) === 'draft' && (
              <Menu.Item value="edit" onSelect={() => actions.edit(o)}>
                <PencilIcon />
                {t('po.edit')}
              </Menu.Item>
            )}
            <Menu.Item value="duplicate" onSelect={() => actions.duplicate(o)}>
              <CopyIcon />
              {t('po.duplicate')}
            </Menu.Item>
            <Menu.Item value="print" onSelect={() => actions.print(o)}>
              <PrinterIcon />
              {t('po.print')}
            </Menu.Item>
            {canReturn(o) && (
              <Menu.Item value="return" onSelect={() => actions.returnGoods(o)}>
                <Undo2Icon />
                {t('po.return')}
              </Menu.Item>
            )}
            {canCancel(o) && (
              <>
                <Menu.Separator />
                <Menu.Item value="cancel" color="red.fg" onSelect={() => actions.cancel(o)}>
                  <CircleXIcon />
                  {t('po.cancel')}
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
