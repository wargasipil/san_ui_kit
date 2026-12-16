import { chakra } from '@chakra-ui/react';
import { StoreIcon, WarehouseIcon as ReserveIcon } from 'lucide-react';
import type { WarehouseKind } from '../data';

const boxOf = { sm: '7', md: '9' } as const;

// WarehouseIcon is a warehouse's type as a flat Lucide icon in the brand
// colour on its soft square (a shop or a reserve room), leading a row, a card
// or a choice in a form.
export function WarehouseIcon({ kind, size = 'md' }: { kind: WarehouseKind; size?: 'sm' | 'md' }) {
  const Icon = kind === 'store' ? StoreIcon : ReserveIcon;
  return (
    <chakra.span
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      boxSize={boxOf[size]}
      rounded="md"
      bg="brand.subtle"
      color="brand.fg"
      aria-hidden
    >
      <Icon size={size === 'md' ? 18 : 15} />
    </chakra.span>
  );
}
