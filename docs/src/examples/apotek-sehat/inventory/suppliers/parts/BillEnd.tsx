import { Button, chakra, IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ClipboardListIcon, CopyIcon, WalletIcon } from 'lucide-react';
import { type Bill, leftOf } from '../ledger';
import type { SupKey } from '../messages';

export interface BillActions {
  pay(po: string): void;
  showOrder(po: string): void;
  copy(po: string): void;
}

// BillEnd ends a bill's row: the fast button Pay while something is left on
// it (guidelines section 5, "Actions", rule 3), then the "..." with See the
// PO and Copy PO number.
export function BillEnd({ bill, actions }: { bill: Bill; actions: BillActions }) {
  const { t } = useT<SupKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      {leftOf(bill) > 0 && (
        <Button
          size="xs"
          variant="outline"
          aria-label={t('sup.bill.payLabel', { po: bill.po })}
          onClick={(e) => {
            e.stopPropagation();
            actions.pay(bill.po);
          }}
          data-testid={`pay-bill-${bill.po}`}
        >
          <WalletIcon />
          {t('sup.bill.pay')}
        </Button>
      )}
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            color="brand.fg"
            aria-label={t('sup.bill.menu', { po: bill.po })}
            onClick={(e) => e.stopPropagation()}
          >
            <icons.more />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
              <Menu.Item value="order" onSelect={() => actions.showOrder(bill.po)}>
                <ClipboardListIcon />
                {t('sup.bill.showOrder')}
              </Menu.Item>
              <Menu.Item value="copy" onSelect={() => actions.copy(bill.po)}>
                <CopyIcon />
                {t('sup.bill.copy')}
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </chakra.span>
  );
}
