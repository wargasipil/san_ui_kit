import { chakra } from '@chakra-ui/react';
import { initialsOf } from '../words';

// Initials stands for a supplier's logo: its initials in a soft brand square
// (an app shows the real logo when it has one).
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
