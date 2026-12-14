import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon, CopyIcon, ReceiptIcon } from 'lucide-react';
import type { Txn } from '../data';
import type { CashKey } from '../messages';

export interface TxnActions {
  openOther(id: string): void;
  showProof(txn: Txn): void;
  copy(text: string): void;
  remove(txn: Txn): void;
}

export interface TxnMenuProps {
  txn: Txn;
  // what names the movement for screen readers ("Bayar PO-2612-014").
  what: string;
  // otherName is the other account of a transfer or settlement.
  otherName?: string;
  actions: TxnActions;
}

// TxnMenu is the "..." at the end of a statement row: open the other account
// of a transfer, show an attached receipt, copy the description, and, for a
// movement written down by hand, delete it (red, under a divider; it asks
// first). Movements the system booked (sales, settlements) cannot be deleted
// here.
export function TxnMenu({ txn, what, otherName, actions }: TxnMenuProps) {
  const { t } = useT<CashKey>();
  const canDelete = txn.kind === 'record' || txn.kind === 'adjust';
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton variant="ghost" size="sm" color="brand.fg" aria-label={t('cash.txn.menu', { what })} data-testid={`txn-menu-${txn.id}`}>
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            {txn.other && otherName && (
              <Menu.Item value="other" onSelect={() => actions.openOther(txn.other!)}>
                <ChevronRightIcon />
                {t('cash.txn.openOther', { name: otherName })}
              </Menu.Item>
            )}
            {txn.proof && (
              <Menu.Item value="proof" onSelect={() => actions.showProof(txn)}>
                <ReceiptIcon />
                {t('cash.txn.proof')}
              </Menu.Item>
            )}
            <Menu.Item value="copy" onSelect={() => actions.copy(what)}>
              <CopyIcon />
              {t('cash.txn.copy')}
            </Menu.Item>
            {canDelete && (
              <>
                <Menu.Separator />
                <Menu.Item value="delete" color="red.fg" onSelect={() => actions.remove(txn)}>
                  <icons.delete />
                  {t('cash.txn.delete')}
                </Menu.Item>
              </>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
