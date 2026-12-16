import { Button, chakra, IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon, ShoppingCartIcon, XCircleIcon } from 'lucide-react';
import { type Rx, rxStatus } from '../selling';
import type { RxPageKey } from '../messages';

export interface RxActions {
  open(r: Rx): void;
  fill(r: Rx): void;
  cancel(r: Rx): void;
}

// RxRowActions end a prescription's row: the fast button Fill (at the
// cashier) on active ones, and the "..." with open, fill and Cancel
// prescription last, in red.
export function RxRowActions({ r, actions, fast = true }: { r: Rx; actions: RxActions; fast?: boolean }) {
  const { t } = useT<RxPageKey>();
  const active = rxStatus(r) === 'active';
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      {fast && active && (
        <Button
          size="xs"
          variant="outline"
          aria-label={t('rx.fillOf', { no: r.no })}
          onClick={(e) => {
            e.stopPropagation();
            actions.fill(r);
          }}
          data-testid={`fill-${r.no}`}
        >
          <ShoppingCartIcon />
          {t('rx.fill')}
        </Button>
      )}
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            color="brand.fg"
            aria-label={t('rx.rowMenu', { no: r.no })}
            onClick={(e) => e.stopPropagation()}
            data-testid={`row-menu-${r.no}`}
          >
            <icons.more />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="44" onClick={(e) => e.stopPropagation()}>
              <Menu.Item value="open" onSelect={() => actions.open(r)}>
                <ChevronRightIcon />
                {t('rx.open')}
              </Menu.Item>
              {active && (
                <>
                  <Menu.Item value="fill" onSelect={() => actions.fill(r)}>
                    <ShoppingCartIcon />
                    {t('rx.fill')}
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item value="cancel" color="red.fg" onSelect={() => actions.cancel(r)}>
                    <XCircleIcon />
                    {t('rx.cancel')}
                  </Menu.Item>
                </>
              )}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </chakra.span>
  );
}
