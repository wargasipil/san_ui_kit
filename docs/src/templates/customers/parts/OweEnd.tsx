import { Button, chakra, IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { HandCoinsIcon, ShoppingCartIcon } from 'lucide-react';
import type { Receivable } from '../ledger';
import type { CustKey } from '../messages';

export interface OweActions {
  receive(no: string): void;
  showPurchases(): void;
}

// OweEnd ends an open credit purchase's row: the fast button Receive
// payment (guidelines section 5, "Actions", rule 3), then the "..." with
// See the purchase.
export function OweEnd({ r, actions }: { r: Receivable; actions: OweActions }) {
  const { t } = useT<CustKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      <Button
        size="xs"
        variant="outline"
        aria-label={t('cust.owe.receiveLabel', { no: r.no })}
        onClick={(e) => {
          e.stopPropagation();
          actions.receive(r.no);
        }}
        data-testid={`receive-${r.no}`}
      >
        <HandCoinsIcon />
        {t('cust.owe.receive')}
      </Button>
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            color="brand.fg"
            aria-label={t('cust.owe.menu', { no: r.no })}
            onClick={(e) => e.stopPropagation()}
          >
            <icons.more />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
              <Menu.Item value="purchases" onSelect={actions.showPurchases}>
                <ShoppingCartIcon />
                {t('cust.owe.showReceipt')}
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </chakra.span>
  );
}
