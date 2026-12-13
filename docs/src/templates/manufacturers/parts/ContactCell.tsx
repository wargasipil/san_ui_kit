import { chakra, Stack } from '@chakra-ui/react';
import { MailIcon, PhoneIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Manufacturer } from '../data';

// ContactCell shows a manufacturer's phone and email, one under the other,
// a dash when there is none.
export function ContactCell({ m, none }: { m: Pick<Manufacturer, 'phone' | 'email'>; none: string }) {
  const line = (icon: ReactNode, text: string) => (
    <chakra.span display="flex" alignItems="center" gap="1.5" textStyle="sm" color={text ? 'ink' : 'ink.muted'}>
      <chakra.span color="brand.fg" display="inline-flex" aria-hidden>
        {icon}
      </chakra.span>
      {text || none}
    </chakra.span>
  );
  return (
    <Stack gap="0.5">
      {line(<PhoneIcon size={13} />, m.phone)}
      {line(<MailIcon size={13} />, m.email)}
    </Stack>
  );
}
