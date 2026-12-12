import { chakra, Table } from '@chakra-ui/react';
import { SanSkeleton } from '../../../loading';
import { useSlotStyles } from '../../../theme/recipe';
import type { loadingAreaRecipe } from '../../../loading/SanSkeleton.recipe';
import { useDataTable } from '../context';
import { cardRoles } from '../logic';

// SkeletonRows stand in for the table's rows while they load (guidelines
// section 6, "Loading", rules 1-2): grey lines in each column's place, a
// pill for badge columns, short lines at the end of numeric ones; screen
// readers hear "Loading…" and after 10 s the slow-connection line shows.

// The widths of the lines, row by row, so the rows do not look stamped.
const widths = ['70%', '55%', '80%', '60%', '65%', '50%'];

export function SkeletonRows() {
  const { columns, selectable, pageSize, load, texts } = useDataTable();
  const area = useSlotStyles<typeof loadingAreaRecipe>('sanLoadingArea');
  const roles = cardRoles(columns);
  const count = Math.min(pageSize, 6);
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Table.Row key={i} data-testid="skeleton-row">
          {selectable && (
            <Table.Cell>
              <SanSkeleton shape="block" boxSize="4" />
            </Table.Cell>
          )}
          {columns.map((c, j) => (
            <Table.Cell key={c.key} textAlign={c.numeric ? 'end' : undefined} w={c.width}>
              {i === 0 && j === 0 && (
                <chakra.span role="status" srOnly>
                  {texts.text('loading')}
                </chakra.span>
              )}
              {roles.get(c.key) === 'badge' ? (
                <SanSkeleton shape="pill" display="inline-block" />
              ) : (
                <SanSkeleton
                  display="inline-block"
                  maxW="12rem"
                  w={c.numeric ? '3rem' : widths[(i + j) % widths.length]}
                />
              )}
            </Table.Cell>
          ))}
        </Table.Row>
      ))}
      {load.slow && (
        <Table.Row>
          <Table.Cell colSpan={columns.length + (selectable ? 1 : 0)}>
            <chakra.p css={area.note} role="status" data-testid="loading-slow">
              {texts.text('slow')}
            </chakra.p>
          </Table.Cell>
        </Table.Row>
      )}
    </>
  );
}
