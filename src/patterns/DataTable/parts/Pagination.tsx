import { ButtonGroup, chakra, IconButton, Pagination as ChakraPagination } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { useDataTable } from '../context';
import { pageRange } from '../logic';
import type { DataTablePartProps } from '../types';

// Pagination shows "1–40 of 95" and, with more than one page, the page buttons.
export function Pagination({ css, ...rest }: DataTablePartProps) {
  const { sortedCount, page, setPage, pageSize, texts, styles } = useDataTable();
  if (sortedCount === 0) return null;
  const range = pageRange(page, pageSize, sortedCount);
  return (
    <ChakraPagination.Root
      count={sortedCount}
      pageSize={pageSize}
      page={page}
      onPageChange={(e) => setPage(e.page)}
      translations={{
        rootLabel: texts.text('pages'),
        prevTriggerLabel: texts.text('prev'),
        nextTriggerLabel: texts.text('next'),
        itemLabel: ({ page: p, totalPages }) =>
          texts.text(totalPages > 1 && p === totalPages ? 'lastPageItem' : 'pageItem', { page: p }),
      }}
    >
      <chakra.div css={[styles.pagination, css]} {...rest}>
        <chakra.span css={styles.range} data-testid="table-range">
          {texts.text('range', range)}
        </chakra.span>
        {sortedCount > pageSize && (
          <ButtonGroup variant="ghost" size="sm">
            <ChakraPagination.PrevTrigger asChild>
              <IconButton aria-label={texts.text('prev')}>
                <icons.previous />
              </IconButton>
            </ChakraPagination.PrevTrigger>
            <ChakraPagination.Items
              render={(p) => <IconButton variant={{ base: 'ghost', _selected: 'outline' }}>{p.value}</IconButton>}
            />
            <ChakraPagination.NextTrigger asChild>
              <IconButton aria-label={texts.text('next')}>
                <icons.next />
              </IconButton>
            </ChakraPagination.NextTrigger>
          </ButtonGroup>
        )}
      </chakra.div>
    </ChakraPagination.Root>
  );
}
