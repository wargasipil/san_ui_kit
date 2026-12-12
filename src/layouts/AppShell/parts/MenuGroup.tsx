import { chakra } from '@chakra-ui/react';
import { type ReactNode, useId } from 'react';
import { useStyles } from '../context';
import type { NormalGroup } from '../menu';

// MenuGroup is a group of the menu with its heading (groups keep their
// headings in the sidebar, the drawer and the search results).
export function MenuGroup({ group, children }: { group: NormalGroup; children: ReactNode }) {
  const styles = useStyles();
  const id = useId();
  return (
    <chakra.div css={styles.group} role={group.label ? 'group' : undefined} aria-labelledby={group.label ? id : undefined}>
      {group.label && (
        <chakra.div id={id} css={styles.groupLabel}>
          {group.label}
        </chakra.div>
      )}
      {children}
    </chakra.div>
  );
}
