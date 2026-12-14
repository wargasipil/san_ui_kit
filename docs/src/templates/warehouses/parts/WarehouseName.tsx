import { chakra, Stack } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { Warehouse } from '../data';
import type { WhKey } from '../messages';
import { MainBadge } from './MainBadge';
import { WarehouseIcon } from './WarehouseIcon';

export interface WarehouseNameProps {
  w: Warehouse;
  // lines are the small muted lines under the name ("Shop · Jl. Melati 12, Depok").
  lines: readonly ReactNode[];
}

// WarehouseName leads a row and a card (guidelines section 6, rule 1): the
// type's icon, the name with "Main" on the main warehouse, and the type and
// address under it.
export function WarehouseName({ w, lines }: WarehouseNameProps) {
  const { t } = useT<WhKey>();
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      <WarehouseIcon kind={w.kind} />
      <Stack as="span" gap="0" minW="0">
        <chakra.span display="flex" alignItems="center" gap="2" minW="0">
          <chakra.span color="ink" fontWeight="medium" truncate>
            {w.name}
          </chakra.span>
          {w.main && <MainBadge label={t('wh.main')} />}
        </chakra.span>
        {lines.map((line, i) => (
          <chakra.span key={i} textStyle="xs" color="ink.muted" truncate>
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
