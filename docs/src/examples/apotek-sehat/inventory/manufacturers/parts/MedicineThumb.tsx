import { chakra } from '@chakra-ui/react';
import { PillIcon } from 'lucide-react';

// MedicineThumb is a medicine's picture: a placeholder until the product has a photo.
export function MedicineThumb() {
  return (
    <chakra.span
      aria-hidden
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      boxSize="8"
      rounded="md"
      bg="brand.subtle"
      color="brand.fg"
    >
      <PillIcon size={14} />
    </chakra.span>
  );
}
