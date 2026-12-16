import { Button, HStack, IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon, HistoryIcon, Trash2Icon } from 'lucide-react';
import type { BatchRow } from '../batches';
import { expiryOf, warehouseHref } from '../data';
import type { StkKey } from '../messages';

export interface BatchActions {
  // dispose asks first, then destroys the batch.
  dispose(r: BatchRow): void;
  // movements opens the batch's movements.
  movements(r: BatchRow): void;
}

// DisposeButton is the fast button of an expired batch: "Dispose of" in red.
// On phones it fills a row under the card. A click on it does not open the row.
export function DisposeButton({ r, actions, full = false }: { r: BatchRow; actions: BatchActions; full?: boolean }) {
  const { t } = useT<StkKey>();
  if (expiryOf(r.expiry) !== 'expired') return null;
  return (
    <Button
      size={full ? 'sm' : 'xs'}
      variant="outline"
      colorPalette="red"
      w={full ? 'full' : undefined}
      aria-label={t('stk.bat.disposeOf', { no: r.no })}
      onClick={(e) => {
        e.stopPropagation();
        actions.dispose(r);
      }}
      data-testid={`dispose-${r.no}`}
    >
      <Trash2Icon />
      {t('stk.bat.dispose')}
    </Button>
  );
}

// RowActions ends a batch's row: Dispose of on expired batches, then "..."
// with See movements and Move stock (in the warehouse's page).
export function RowActions({ r, actions }: { r: BatchRow; actions: BatchActions }) {
  const { t } = useT<StkKey>();
  return (
    <HStack gap="1" justify="flex-end">
      <DisposeButton r={r} actions={actions} />
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            variant="ghost"
            size="sm"
            color="brand.fg"
            aria-label={t('stk.bat.rowMenu', { no: r.no })}
            onClick={(e) => e.stopPropagation()}
            data-testid={`batch-menu-${r.no}`}
          >
            <icons.more />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="48" onClick={(e) => e.stopPropagation()}>
              <Menu.Item value="movements" onSelect={() => actions.movements(r)} data-testid="batch-movements">
                <HistoryIcon />
                {t('stk.bat.movements')}
              </Menu.Item>
              <Menu.Item value="move" asChild>
                <a href={warehouseHref(r.warehouse, 'moves')}>
                  <ArrowLeftRightIcon />
                  {t('stk.bat.move')}
                </a>
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </HStack>
  );
}
