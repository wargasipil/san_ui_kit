import { chakra, Link, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface NameCellProps {
  // picture leads: the medicine's photo.
  picture: ReactNode;
  name: string;
  sku: string;
  // href links the name to the product's page.
  href: string;
}

// NameCell leads a medicine's row and card (guidelines section 6, rule 1):
// the picture, the name as a link to the product, and the SKU under it.
export function NameCell({ picture, name, sku, href }: NameCellProps) {
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      {picture}
      <Stack as="span" gap="0" minW="0">
        <Link href={href} color="ink" fontWeight="medium" truncate onClick={(e) => e.stopPropagation()}>
          {name}
        </Link>
        <chakra.span textStyle="xs" color="ink.muted" fontFamily="mono">
          {sku}
        </chakra.span>
      </Stack>
    </chakra.span>
  );
}
