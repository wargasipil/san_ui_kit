import { chakra, Table } from '@chakra-ui/react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { dataTableRecipe } from './DataTable.recipe';
import { nextSort, type SortState, type SortValue, sortRows } from './logic';

// useSort and SortHeader make any Chakra table sortable: click a header to
// sort by it, click again to flip; unsorted headers show a faint up/down
// mark so they read as clickable. DataTable uses them; a custom table can too.

export function useSort<T, K extends string>(
  rows: readonly T[],
  initial: SortState<NoInfer<K>> | null,
  value: (row: T, key: K) => SortValue,
  descFirst: (key: K) => boolean = () => false,
) {
  const [sort, setSort] = useState<SortState<K> | null>(initial);
  const sorted = useMemo(() => sortRows(rows, sort, value), [rows, sort, value]);
  const toggle = useCallback((key: K) => setSort((s) => nextSort(s, key, descFirst(key))), [descFirst]);
  const header = (key: K, label: string, opts: { end?: boolean; width?: string } = {}) => (
    <SortHeader
      key={key}
      label={label}
      end={opts.end}
      width={opts.width}
      active={sort?.key === key}
      desc={sort?.desc ?? false}
      onClick={() => toggle(key)}
    />
  );
  return { sorted, sort, setSort, toggle, header };
}

export const sortHeaderTexts = { sortBy: 'table.sortBy' } as const satisfies Record<string, KitKey>;
export type SortHeaderTranslations = Translations<keyof typeof sortHeaderTexts>;

export interface SortHeaderProps {
  label: string;
  // children replaces the visible label (an icon); label still names it.
  children?: ReactNode;
  active: boolean;
  desc: boolean;
  end?: boolean;
  width?: string;
  onClick(): void;
  translations?: SortHeaderTranslations;
}

export function SortHeader({ label, children, active, desc, end, width, onClick, translations }: SortHeaderProps) {
  const texts = useTexts(sortHeaderTexts, translations);
  const styles = useSlotStyles<typeof dataTableRecipe>('sanDataTable');
  const Icon = active ? (desc ? icons.sortDesc : icons.sortAsc) : icons.sort;
  return (
    <Table.ColumnHeader
      textAlign={end ? 'end' : undefined}
      w={width}
      aria-sort={active ? (desc ? 'descending' : 'ascending') : 'none'}
      data-testid="sort-header"
      css={styles.columnHeader}
    >
      <chakra.button
        type="button"
        onClick={onClick}
        title={texts.text('sortBy', { label })}
        css={styles.sortButton}
        data-end={end ? '' : undefined}
        data-active={active ? '' : undefined}
      >
        {children ?? label}
        <chakra.span css={styles.sortIcon} data-active={active ? '' : undefined} asChild>
          <Icon aria-hidden />
        </chakra.span>
      </chakra.button>
    </Table.ColumnHeader>
  );
}
