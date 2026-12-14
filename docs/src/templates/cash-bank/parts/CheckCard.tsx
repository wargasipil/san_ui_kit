import { chakra, type HTMLChakraProps } from '@chakra-ui/react';

// CheckCard holds the lines of a check (reconciling, counting) on the
// surface colour, with a border, like the summary's facts.
export function CheckCard(props: HTMLChakraProps<'div'>) {
  return <chakra.div bg="surface" borderWidth="1px" borderColor="border" rounded="lg" px={{ base: '3', md: '4' }} py="1" mb="4" {...props} />;
}
