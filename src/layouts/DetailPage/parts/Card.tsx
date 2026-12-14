import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import { DataTableSurface } from '../../../patterns/DataTable';
import { useStyles } from '../context';

export interface DetailPageCardProps extends Omit<HTMLChakraProps<'section'>, 'title'> {
  // title is the card's heading (an h2), none when left out.
  title?: ReactNode;
  // count sits small and muted after the title ("6 items").
  count?: ReactNode;
  // actions sit on the right of the title row (a button, a link).
  actions?: ReactNode;
  // label names the card for screen readers when it has no title.
  label?: string;
  ref?: Ref<HTMLElement>;
}

// Card is a white card of a detail page with its title row: a tab's panel
// is one (DetailPage.Panel), and a document page (DetailPage.Document) is
// made of them: the lines, the payment, the info. A DataTable or FactList
// inside draws no box of its own, so the card holds no second card.
export function DetailPageCard({ title, count, actions, label, children, css, id, ...rest }: DetailPageCardProps) {
  const styles = useStyles();
  const own = useId();
  const titleId = `${id ?? own}-title`;
  const heading = title !== undefined && title !== null;
  return (
    <chakra.section
      id={id}
      css={[styles.panel, css]}
      aria-labelledby={heading ? titleId : undefined}
      aria-label={heading ? undefined : label}
      data-testid="detail-card"
      {...rest}
    >
      {(heading || actions) && (
        <chakra.div css={styles.panelHeader} data-testid="panel-title-row">
          {heading && (
            <chakra.div css={styles.panelHeading}>
              <chakra.h2 id={titleId} css={styles.panelTitle}>
                {title}
              </chakra.h2>
              {count !== undefined && count !== null && (
                <chakra.span css={styles.panelCount} data-testid="panel-count">
                  {count}
                </chakra.span>
              )}
            </chakra.div>
          )}
          {actions && <chakra.div css={styles.panelActions}>{actions}</chakra.div>}
        </chakra.div>
      )}
      <DataTableSurface value="plain">{children}</DataTableSurface>
    </chakra.section>
  );
}
