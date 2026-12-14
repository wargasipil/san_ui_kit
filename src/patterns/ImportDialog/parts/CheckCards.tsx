import { chakra } from '@chakra-ui/react';
import { Fragment } from 'react';
import { useImportUi } from '../context';
import type { ImportColumn, ImportRow } from '../types';
import { cellText, ImportRowStatus } from './RowStatus';

export interface ImportCheckCardsProps {
  rows: readonly ImportRow[];
  columns: readonly ImportColumn[];
}

// CheckCards is the check step on phones: a card per row with the title
// column in bold (the status badge at its end for a new or changed row),
// then "row 4 · OMP-20 · Rp 9.5OO" muted, and for a wrong row the reason in
// red on a red-tinted card.
export function ImportCheckCards({ rows, columns }: ImportCheckCardsProps) {
  const { styles, texts } = useImportUi();
  const title = columns.find((c) => c.card === 'title') ?? columns[0];
  const meta = columns.filter((c) => c !== title && (c.card ?? 'meta') === 'meta');
  return (
    <chakra.ul css={styles.cards} listStyle="none" m="0" p="0" data-testid="import-cards">
      {rows.map((r) => (
        <chakra.li key={r.line} css={styles.card} data-status={r.status} data-testid={`import-card-${r.line}`}>
          <chakra.div css={styles.cardHead}>
            <chakra.span css={styles.cardTitle}>{title ? cellText(r.values[title.key]) : r.line}</chakra.span>
            {r.status !== 'error' && <ImportRowStatus row={r} />}
          </chakra.div>
          <chakra.span css={styles.cardMeta}>
            {texts.text('cardLine', { n: r.line })}
            {meta.map((c) => (
              <Fragment key={c.key}>
                {' · '}
                <chakra.span data-mono={c.mono ? '' : undefined}>{cellText(r.values[c.key])}</chakra.span>
              </Fragment>
            ))}
          </chakra.span>
          {r.status === 'error' && r.reason && <chakra.span css={styles.cardReason}>{r.reason}</chakra.span>}
        </chakra.li>
      ))}
    </chakra.ul>
  );
}
