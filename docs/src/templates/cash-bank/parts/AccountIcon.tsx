import { chakra } from '@chakra-ui/react';
import type { AccountType } from '../data';
import { typeIcon } from '../typeIcons';

const boxOf = { sm: '7', md: '9' } as const;

// AccountIcon is an account's type as a flat Lucide icon in the brand colour
// on its soft square, leading a row, a card or a choice in a form.
export function AccountIcon({ type, size = 'md' }: { type: AccountType; size?: 'sm' | 'md' }) {
  const Icon = typeIcon[type];
  const box = boxOf[size];
  return (
    <chakra.span
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      boxSize={box}
      rounded="md"
      bg="brand.subtle"
      color="brand.fg"
      aria-hidden
    >
      <Icon size={size === 'md' ? 18 : 15} />
    </chakra.span>
  );
}
