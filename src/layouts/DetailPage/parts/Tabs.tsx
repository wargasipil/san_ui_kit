import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useStyles } from '../context';
import { Chips } from './Chips';
import { Rail } from './Rail';

export interface DetailPageTabsProps extends HTMLChakraProps<'div'> {
  ref?: Ref<HTMLDivElement>;
}

// Tabs lays out the tabs (Root's `tabs`) and the content: from `md` on the
// rail on the left of the panels, on phones the row of chips above them.
// Its children are the DetailPage.Panel of each tab; only the selected one
// renders.
export function DetailPageTabs({ children, css, ...rest }: DetailPageTabsProps) {
  const styles = useStyles();
  return (
    <chakra.div css={[styles.body, css]} data-testid="detail-tabs" {...rest}>
      <Chips />
      <Rail />
      <chakra.div css={styles.content}>{children}</chakra.div>
    </chakra.div>
  );
}
