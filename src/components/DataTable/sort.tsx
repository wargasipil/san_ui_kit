import { chakra, Table } from '@chakra-ui/react';
import { ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from 'lucide-react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useT } from '../../i18n/context';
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

export interface SortHeaderProps {
  label: string;
  // children replaces the visible label (an icon); label still names it.
  children?: ReactNode;
  active: boolean;
  desc: boolean;
  end?: boolean;
  width?: string;
  onClick(): void;
}

const HeaderButton = chakra('button');

export function SortHeader({ label, children, active, desc, end, width, onClick }: SortHeaderProps) {
  const { t } = useT();
  const Icon = active ? (desc ? ChevronDownIcon : ChevronUpIcon) : ChevronsUpDownIcon;
  return (
    <Table.ColumnHeader
      textAlign={end ? 'end' : undefined}
      w={width}
      aria-sort={active ? (desc ? 'descending' : 'ascending') : 'none'}
      data-testid="sort-header"
      whiteSpace="nowrap"
    >
      <HeaderButton
        type="button"
        onClick={onClick}
        title={t('table.sortBy', { label })}
        display="inline-flex"
        alignItems="center"
        gap="1"
        font="inherit"
        color="inherit"
        cursor="pointer"
        userSelect="none"
        rounded="sm"
        flexDirection={end ? 'row-reverse' : undefined}
        focusRing="outside"
        _hover={{ color: 'ink' }}
      >
        {children ?? label}
        <Icon size={14} aria-hidden opacity={active ? 1 : 0.4} />
      </HeaderButton>
    </Table.ColumnHeader>
  );
}
