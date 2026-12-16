import { Link } from '@chakra-ui/react';
import { purchaseHref } from '../links';

// PoLink is a PO number that opens the PO's page in the Purchase orders
// example. A click on it does not open the row it sits in.
export function PoLink({ no }: { no: string }) {
  return (
    <Link href={purchaseHref(no)} fontFamily="mono" textStyle="sm" color="brand.fg" onClick={(e) => e.stopPropagation()}>
      {no}
    </Link>
  );
}
