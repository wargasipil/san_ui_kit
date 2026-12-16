import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon, CopyIcon, HandCoinsIcon, PrinterIcon, SendIcon, ShoppingCartIcon, Undo2Icon } from 'lucide-react';
import type { Sale } from '../selling';
import type { OrdersKey } from '../messages';

export interface SaleActions {
  open(s: Sale): void;
  print(s: Sale): void;
  sendWa(s: Sale): void;
  duplicate(s: Sale): void;
  receive(s: Sale): void;
  refund(s: Sale): void;
}

// RowMenu is the "..." of a sale's row (guidelines section 5, "Actions"):
// open, print, send on WhatsApp, copy to the cashier (continue, for a
// draft), record a payment on a credit sale, and Refund last, in red, under
// a divider (finished sales only). A click on it does not open the row.
export function RowMenu({ s, actions }: { s: Sale; actions: SaleActions }) {
  const { t } = useT<OrdersKey>();
  const done = s.status === 'done';
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size="sm"
          color="brand.fg"
          aria-label={t('ord.rowMenu', { no: s.no })}
          onClick={(e) => e.stopPropagation()}
          data-testid={`row-menu-${s.no}`}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48" onClick={(e) => e.stopPropagation()}>
            <Menu.Item value="open" onSelect={() => actions.open(s)}>
              <ChevronRightIcon />
              {t('ord.open')}
            </Menu.Item>
            {s.status !== 'draft' && (
              <>
                <Menu.Item value="print" onSelect={() => actions.print(s)}>
                  <PrinterIcon />
                  {t('ord.print')}
                </Menu.Item>
                <Menu.Item value="wa" onSelect={() => actions.sendWa(s)}>
                  <SendIcon />
                  {t('ord.sendWa')}
                </Menu.Item>
              </>
            )}
            {s.status === 'unpaid' && (
              <Menu.Item value="receive" onSelect={() => actions.receive(s)}>
                <HandCoinsIcon />
                {t('ord.receive')}
              </Menu.Item>
            )}
            <Menu.Item value="duplicate" onSelect={() => actions.duplicate(s)}>
              {s.status === 'draft' ? <ShoppingCartIcon /> : <CopyIcon />}
              {s.status === 'draft' ? t('ord.continue') : t('ord.duplicate')}
            </Menu.Item>
            {done && (
              <>
                <Menu.Separator />
                <Menu.Item value="refund" color="red.fg" onSelect={() => actions.refund(s)}>
                  <Undo2Icon />
                  {t('ord.refund')}
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
