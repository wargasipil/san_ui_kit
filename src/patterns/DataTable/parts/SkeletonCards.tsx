import { chakra } from '@chakra-ui/react';
import { LoadingArea, SanSkeleton } from '../../../loading';
import { useDataTable } from '../context';

// SkeletonCards stand in for the phone's cards while the rows load: a title
// line, a meta line and a badge pill per card, in the cards' own frame.

const widths = ['65%', '50%', '75%', '55%'];

export function SkeletonCards() {
  const { pageSize, load, texts, styles } = useDataTable();
  const count = Math.min(pageSize, 4);
  return (
    <LoadingArea
      slow={load.slow}
      label={texts.text('loading')}
      translations={{ slow: texts.text('slow') }}
      gap="2"
    >
      <chakra.ul css={styles.cardList}>
        {Array.from({ length: count }, (_, i) => (
          <chakra.li key={i} css={styles.card} data-testid="skeleton-card">
            <chakra.div css={styles.cardMain}>
              <SanSkeleton w={widths[i % widths.length]} />
              <SanSkeleton w="40%" textStyle="xs" />
            </chakra.div>
            <SanSkeleton shape="pill" />
          </chakra.li>
        ))}
      </chakra.ul>
    </LoadingArea>
  );
}
