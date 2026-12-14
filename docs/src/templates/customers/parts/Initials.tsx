import { chakra } from '@chakra-ui/react';
import { initialsOf } from '../words';

// Initials stands for a customer's picture: its initials in a soft brand square
// (a person has no logo; a business may show its own).
export function Initials({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  return (
    <chakra.span
      aria-hidden
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      boxSize={size === 'sm' ? '8' : '10'}
      rounded="md"
      bg="brand.subtle"
      color="brand.fg"
      fontWeight="bold"
      textStyle={size === 'sm' ? 'xs' : 'sm'}
    >
      {initialsOf(name)}
    </chakra.span>
  );
}
