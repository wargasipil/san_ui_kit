import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useStyles } from '../context';

export interface AppShellMainProps extends HTMLChakraProps<'main'> {
  ref?: Ref<HTMLElement>;
}

// Main is the content area (<main>); spacing is a bit tighter on phones and
// keeps clear of the bottom bar.
export function AppShellMain({ css, ...rest }: AppShellMainProps) {
  const styles = useStyles();
  return <chakra.main css={[styles.main, css]} {...rest} />;
}
