import { Button, chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon } from 'lucide-react';
import type { Warehouse } from '../data';
import type { WhKey } from '../messages';
import { RowMenu, type WarehouseActions } from './RowMenu';

// RowActions ends a warehouse's row: the fast button Move stock (the frequent
// step for a warehouse, guidelines section 5, "Actions", rule 3) and the "...".
export function RowActions({ w, actions }: { w: Warehouse; actions: WarehouseActions }) {
  const { t } = useT<WhKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      <Button
        size="xs"
        variant="outline"
        aria-label={t('wh.moveFrom', { name: w.name })}
        onClick={(e) => {
          e.stopPropagation();
          actions.move(w);
        }}
        data-testid={`move-${w.id}`}
      >
        <ArrowLeftRightIcon />
        {t('wh.move')}
      </Button>
      <RowMenu w={w} actions={actions} />
    </chakra.span>
  );
}
