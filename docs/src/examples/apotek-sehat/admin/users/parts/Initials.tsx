import { chakra } from '@chakra-ui/react';
import { initialsOf } from '../words';

// Initials stands for a user's picture: their initials in a soft brand
// square, as on the customers' pages.
export function Initials({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <chakra.span
      aria-hidden
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      boxSize={size === 'sm' ? '8' : size === 'md' ? '10' : 'full'}
      rounded="md"
      bg="brand.subtle"
      color="brand.fg"
      fontWeight="bold"
      textStyle={size === 'sm' ? 'xs' : size === 'md' ? 'sm' : 'lg'}
    >
      {initialsOf(name)}
    </chakra.span>
  );
}
