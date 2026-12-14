import { chakra, Stack } from '@chakra-ui/react';
import { MapPinIcon, PhoneIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Supplier } from '../data';

// ContactCell shows where a supplier is and how to call it: the city with a
// map pin, the phone under it, a dash when there is none.
export function ContactCell({ s, none }: { s: Pick<Supplier, 'city' | 'phone'>; none: string }) {
  const line = (icon: ReactNode, text: string) => (
    <chakra.span display="flex" alignItems="center" gap="1.5" textStyle="sm" color={text ? 'ink' : 'ink.muted'}>
      <chakra.span color="ink.muted" display="inline-flex" aria-hidden>
        {icon}
      </chakra.span>
      {text || none}
    </chakra.span>
  );
  return (
    <Stack gap="0.5">
      {line(<MapPinIcon size={13} />, s.city)}
      {line(<PhoneIcon size={13} />, s.phone)}
    </Stack>
  );
}
