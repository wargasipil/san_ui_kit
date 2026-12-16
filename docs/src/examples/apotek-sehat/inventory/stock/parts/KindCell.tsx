import { chakra, HStack, Link } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { exampleHref, type Movement, purchaseHref, warehouseHref } from '../data';
import { groupOf } from '../movementFilter';
import type { StkKey } from '../messages';

// hrefOf is where a movement's document opens: a sale (or the sale a return
// came from) in the Orders example, a purchase order in the Purchase orders
// example, a move or a stock count on the warehouse's page.
export function hrefOf(m: Movement): string | undefined {
  if (m.ref === '') return undefined;
  if (m.kind === 'sale' || m.kind === 'return') return exampleHref('orders', { no: m.ref });
  if (m.kind === 'receipt') return purchaseHref(m.ref);
  if (m.kind === 'count') return warehouseHref(m.warehouse, 'counts');
  return warehouseHref(m.warehouse, 'moves');
}

// KindCell is a movement's type with its document as a link: "Sale
// J-2612-0194", "Receipt PO-2612-009", "Move PS-2612-013", "Disposed of".
export function KindCell({ m }: { m: Movement }) {
  const { t } = useT<StkKey>();
  const href = hrefOf(m);
  return (
    <HStack as="span" gap="1.5" wrap="wrap">
      <span>{t(`stk.kind.${groupOf(m.kind)}`)}</span>
      {href && (
        <Link href={href} color="brand.fg" onClick={(e) => e.stopPropagation()} data-testid={`doc-${m.ref}`}>
          <chakra.span fontFamily="mono" textStyle="xs">
            {m.ref}
          </chakra.span>
        </Link>
      )}
    </HStack>
  );
}
