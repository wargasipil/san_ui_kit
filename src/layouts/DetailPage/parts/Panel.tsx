import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useDetail, useStyles } from '../context';

export interface DetailPagePanelProps extends Omit<HTMLChakraProps<'section'>, 'title'> {
  // value is the tab the panel belongs to.
  value: string;
  // title is the panel's heading (an h2); the tab's label when not given,
  // none with null.
  title?: ReactNode;
  // actions sit on the right of the heading ("Add batch").
  actions?: ReactNode;
  ref?: Ref<HTMLElement>;
}

// Panel is one tab's content. It renders only while its tab is on show, and
// not at all when its tab is not in the list (a role that cannot open it).
export function DetailPagePanel({ value, title, actions, children, css, ...rest }: DetailPagePanelProps) {
  const styles = useStyles();
  const { tabs, value: shown, baseId } = useDetail();
  const tab = tabs.find((t) => t.value === value);
  if (!tab || shown !== value) return null;
  const heading = title === undefined ? tab.label : title;
  const titleId = `${baseId}-panel-title`;
  return (
    <chakra.section
      id={`${baseId}-panel`}
      css={[styles.panel, css]}
      aria-labelledby={heading !== null ? titleId : undefined}
      aria-label={heading === null ? tab.label : undefined}
      data-testid={`panel-${value}`}
      {...rest}
    >
      {(heading !== null || actions) && (
        <chakra.div css={styles.panelHeader}>
          {heading !== null && (
            <chakra.h2 id={titleId} css={styles.panelTitle}>
              {heading}
            </chakra.h2>
          )}
          {actions && <chakra.div css={styles.panelActions}>{actions}</chakra.div>}
        </chakra.div>
      )}
      {children}
    </chakra.section>
  );
}
