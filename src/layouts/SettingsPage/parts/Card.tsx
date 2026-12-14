import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import { DataTableSurface } from '../../../patterns/DataTable';
import { useSettingsStyles } from '../context';

export interface SettingsPageCardProps extends Omit<HTMLChakraProps<'section'>, 'title'> {
  // title is the card's heading (an h2).
  title?: ReactNode;
  // description is the muted line under the title ("Shown on receipts").
  description?: ReactNode;
  // actions sit on the right of the title row (a button: "Back up now").
  actions?: ReactNode;
  // tone="danger" marks the danger zone: a red border and a red title, for
  // actions that replace or delete a lot (restore from a backup).
  tone?: 'default' | 'danger';
  // label names the card for screen readers when it has no title.
  label?: string;
  ref?: Ref<HTMLElement>;
}

// Card is one white card of a settings section: the title row, then its rows
// (SettingsPage.Row) or any content; a DataTable inside draws no box of its
// own. It also builds a one-column page of cards without Root (a profile).
export function SettingsPageCard({
  title,
  description,
  actions,
  tone = 'default',
  label,
  children,
  css,
  id,
  ...rest
}: SettingsPageCardProps) {
  const styles = useSettingsStyles();
  const own = useId();
  const titleId = `${id ?? own}-title`;
  const heading = title !== undefined && title !== null;
  return (
    <chakra.section
      id={id}
      css={[styles.card, css]}
      data-tone={tone}
      aria-labelledby={heading ? titleId : undefined}
      aria-label={heading ? undefined : label}
      data-testid="settings-card"
      {...rest}
    >
      {(heading || description || actions) && (
        <chakra.div css={styles.cardHeader}>
          <chakra.div css={styles.cardHeading}>
            {heading && (
              <chakra.h2 id={titleId} css={styles.cardTitle}>
                {title}
              </chakra.h2>
            )}
            {description && <chakra.p css={styles.cardDescription}>{description}</chakra.p>}
          </chakra.div>
          {actions && <chakra.div css={styles.cardActions}>{actions}</chakra.div>}
        </chakra.div>
      )}
      <DataTableSurface value="plain">
        <chakra.div css={styles.cardBody} data-card-body="">
          {children}
        </chakra.div>
      </DataTableSurface>
    </chakra.section>
  );
}
