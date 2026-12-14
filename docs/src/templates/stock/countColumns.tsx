import { chakra, Stack } from '@chakra-ui/react';
import type { Column } from '@wargasipil/san-ui-kit';
import { type CountLine } from './count';
import { medicineOf } from './data';
import { number, type Words } from './format';
import { CountInput } from './parts/CountInput';
import { DiffText } from './parts/DiffText';

export type CntColumn = 'medicine' | 'system' | 'counted' | 'diff';

// countColumns gives the count sheet: the medicine with its batch and shelf
// under it, what the system says, the number counted (typed in the row) and
// the difference as it is typed.
export function countColumns(o: Words & { onCount(key: string, counted: number | null): void }): Column<CountLine, CntColumn>[] {
  const { t, lang } = o;
  return [
    {
      key: 'medicine',
      header: t('stk.col.medBatch'),
      value: (l) => medicineOf(l.sku).name,
      cell: (l) => (
        <Stack as="span" gap="0">
          <chakra.span color="ink" fontWeight="medium">
            {medicineOf(l.sku).name}
          </chakra.span>
          <chakra.span textStyle="xs" color="ink.muted">
            <chakra.span fontFamily="mono">{l.batch}</chakra.span> · {t('stk.cnt.shelf', { shelf: l.shelf })}
          </chakra.span>
        </Stack>
      ),
      card: 'title',
    },
    { key: 'system', header: t('stk.col.system'), value: (l) => l.system, cell: (l) => number(l.system, lang), numeric: true },
    {
      key: 'counted',
      header: t('stk.col.counted'),
      value: (l) => l.counted ?? -1,
      cell: (l) => <CountInput line={l} onCount={o.onCount} />,
      width: '8rem',
    },
    {
      key: 'diff',
      header: t('stk.col.diff'),
      value: (l) => (l.counted === null ? -1e9 : l.counted - l.system),
      cell: (l) => <DiffText line={l} />,
      numeric: true,
      card: 'badge',
    },
  ];
}
