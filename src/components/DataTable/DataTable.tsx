import {
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  Flex,
  HStack,
  IconButton,
  Input,
  InputGroup,
  Pagination,
  Spinner,
  Table,
  Text,
} from '@chakra-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, SearchXIcon, Trash2Icon } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useT } from '../../i18n/context';
import { ConfirmDialog } from '../ConfirmDialog';
import { EmptyState } from '../EmptyState';
import {
  clampPage,
  filterRows,
  paginate,
  pageRange,
  pageSelection,
  pruneSelection,
  type RowKey,
  type SortState,
  type SortValue,
  toggleRow,
  togglePage,
} from './logic';
import { SortHeader, useSort } from './sort';

// DataTable<T>: column definitions, click-to-sort on every column, ~40 rows
// a page, a search box, optional row selection with bulk delete (both
// deletes ask first), and loading and empty states.

export interface Column<T, K extends string = string> {
  key: K;
  // header is the column's name; it also names the sort button.
  header: string;
  // value is what the column sorts by (and shows, when cell is not given).
  value?: (row: T) => SortValue;
  cell?: (row: T) => ReactNode;
  // sortable defaults to true when value is given.
  sortable?: boolean;
  // numeric right-aligns the column and sorts it largest first.
  numeric?: boolean;
  // descFirst overrides which direction a first click sorts in.
  descFirst?: boolean;
  width?: string;
}

export interface DataTableProps<T, K extends string = string> {
  rows: readonly T[];
  columns: readonly Column<T, K>[];
  rowKey(row: T): RowKey;
  // initialSort: { key, desc }. Without desc, numeric columns start largest first.
  initialSort?: { key: NoInfer<K>; desc?: boolean };
  pageSize?: number;
  // search enables the search box; it gets each row and the trimmed query.
  search?(row: T, query: string): boolean;
  searchPlaceholder?: string;
  selectable?: boolean;
  defaultSelected?: readonly RowKey[];
  onSelectionChange?(keys: RowKey[]): void;
  // onDeleteSelected and onDeleteAll show their buttons; each runs after a
  // confirm dialog, once, with every key (one call, so the app makes one request).
  onDeleteSelected?(keys: RowKey[], rows: T[]): void | Promise<void>;
  onDeleteAll?(): void | Promise<void>;
  loading?: boolean;
  // empty replaces the default empty state (no rows at all).
  empty?: ReactNode;
  // toolbar is extra content at the right of the toolbar (a Create button).
  toolbar?: ReactNode;
  // label names the table for screen readers.
  label?: string;
  onRowClick?(row: T): void;
  size?: 'sm' | 'md';
}

const isSortable = <T, K extends string>(c: Column<T, K>) => c.sortable ?? c.value !== undefined;
const isDescFirst = <T, K extends string>(c: Column<T, K> | undefined) => c?.descFirst ?? c?.numeric ?? false;

function defaultCell(v: SortValue): ReactNode {
  if (v == null) return '';
  if (v instanceof Date) return v.toLocaleString();
  return String(v);
}

export function DataTable<T, K extends string = string>({
  rows,
  columns,
  rowKey,
  initialSort,
  pageSize = 40,
  search,
  searchPlaceholder,
  selectable,
  defaultSelected,
  onSelectionChange,
  onDeleteSelected,
  onDeleteAll,
  loading,
  empty,
  toolbar,
  label,
  onRowClick,
  size = 'sm',
}: DataTableProps<T, K>) {
  const { t, n } = useT();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<RowKey>>(() => new Set(defaultSelected));
  const [asking, setAsking] = useState<'selected' | 'all' | null>(null);

  const byKey = useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);
  const value = useCallback((row: T, key: K) => byKey.get(key)?.value?.(row), [byKey]);
  const descFirst = useCallback((key: K) => isDescFirst(byKey.get(key)), [byKey]);
  const start = initialSort
    ? { key: initialSort.key, desc: initialSort.desc ?? isDescFirst(byKey.get(initialSort.key)) }
    : null;

  const filtered = useMemo(() => filterRows(rows, query, search), [rows, query, search]);
  const { sorted, sort, toggle } = useSort<T, K>(filtered, start, value, descFirst);
  const current = clampPage(page, sorted.length, pageSize);
  const pageRows = useMemo(() => paginate(sorted, current, pageSize), [sorted, current, pageSize]);
  const pageKeys = useMemo(() => pageRows.map(rowKey), [pageRows, rowKey]);
  const range = pageRange(current, pageSize, sorted.length);

  // Rows deleted elsewhere leave the selection.
  useEffect(() => {
    setSelected((s) => pruneSelection(s, rows.map(rowKey)));
  }, [rows, rowKey]);

  const updateSelected = (next: ReadonlySet<RowKey>) => {
    setSelected(next);
    onSelectionChange?.([...next]);
  };

  const sortBy = (key: K) => {
    toggle(key);
    setPage(1);
  };

  const pageState = pageSelection(selected, pageKeys);
  const selectedRows = useMemo(() => rows.filter((r) => selected.has(rowKey(r))), [rows, selected, rowKey]);
  const colCount = columns.length + (selectable ? 1 : 0);
  const showDeleteSelected = selectable && onDeleteSelected;
  const showToolbar = search || showDeleteSelected || onDeleteAll || toolbar || loading;

  let body: ReactNode;
  if (loading && rows.length === 0) {
    body = (
      <Table.Row>
        <Table.Cell colSpan={colCount} py="10">
          <HStack justify="center" gap="2" color="ink.muted" role="status">
            <Spinner size="sm" color="brand.fg" />
            <Text>{t('table.loading')}</Text>
          </HStack>
        </Table.Cell>
      </Table.Row>
    );
  } else if (rows.length === 0) {
    body = (
      <Table.Row>
        <Table.Cell colSpan={colCount}>{empty ?? <EmptyState title={t('table.empty')} />}</Table.Cell>
      </Table.Row>
    );
  } else if (sorted.length === 0) {
    body = (
      <Table.Row>
        <Table.Cell colSpan={colCount}>
          <EmptyState
            size="sm"
            icon={<SearchXIcon />}
            title={t('table.noMatch', { q: query.trim() })}
            description={t('table.noMatchHint')}
          />
        </Table.Cell>
      </Table.Row>
    );
  } else {
    body = pageRows.map((row, i) => {
      const key = pageKeys[i];
      const isSelected = selected.has(key);
      return (
        <Table.Row
          key={key}
          data-selected={isSelected ? '' : undefined}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          cursor={onRowClick ? 'pointer' : undefined}
          data-testid="data-row"
        >
          {selectable && (
            <Table.Cell w="10" onClick={(e) => e.stopPropagation()}>
              <Checkbox.Root
                size="sm"
                colorPalette="brand"
                checked={isSelected}
                onCheckedChange={() => updateSelected(toggleRow(selected, key))}
                data-testid="row-checkbox"
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label srOnly>{t('table.selectRow')}</Checkbox.Label>
              </Checkbox.Root>
            </Table.Cell>
          )}
          {columns.map((c) => (
            <Table.Cell key={c.key} textAlign={c.numeric ? 'end' : undefined} w={c.width}>
              {c.cell ? c.cell(row) : defaultCell(c.value?.(row))}
            </Table.Cell>
          ))}
        </Table.Row>
      );
    });
  }

  return (
    <Box data-testid="data-table">
      {showToolbar && (
        <Flex gap="2" mb="3" align="center" wrap="wrap">
          {search && (
            <InputGroup startElement={<SearchIcon size={16} />} flex="1" minW="12rem" maxW="sm">
              <Input
                size="sm"
                type="search"
                value={query}
                placeholder={searchPlaceholder ?? t('table.searchPlaceholder')}
                aria-label={t('table.search')}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                data-testid="table-search"
              />
            </InputGroup>
          )}
          {loading && rows.length > 0 && (
            <HStack gap="1" role="status">
              <Spinner size="sm" color="brand.fg" />
              <Text srOnly>{t('table.loading')}</Text>
            </HStack>
          )}
          <HStack gap="2" ms="auto" wrap="wrap">
            {selectable && selected.size > 0 && (
              <Text fontSize="sm" color="ink.muted" data-testid="selected-count">
                {t('table.selected', { n: selected.size })}
              </Text>
            )}
            {selectable && selected.size > 0 && (
              <Button size="sm" variant="ghost" onClick={() => updateSelected(new Set())}>
                {t('table.clearSelection')}
              </Button>
            )}
            {showDeleteSelected && (
              <Button
                size="sm"
                variant="outline"
                colorPalette="red"
                disabled={selected.size === 0}
                onClick={() => setAsking('selected')}
                data-testid="delete-selected"
              >
                <Trash2Icon />
                {t('table.deleteSelected', { n: selected.size })}
              </Button>
            )}
            {onDeleteAll && (
              <Button
                size="sm"
                variant="outline"
                colorPalette="red"
                disabled={rows.length === 0}
                onClick={() => setAsking('all')}
                data-testid="delete-all"
              >
                {t('table.deleteAll')}
              </Button>
            )}
            {toolbar}
          </HStack>
        </Flex>
      )}
      <Table.ScrollArea borderWidth="1px" borderColor="border" rounded="md" bg="surface">
        <Table.Root
          size={size}
          interactive={!!onRowClick}
          aria-label={label}
          aria-busy={loading || undefined}
          css={{ fontVariantNumeric: 'tabular-nums' }}
        >
          <Table.Header>
            <Table.Row bg="bg.subtle">
              {selectable && (
                <Table.ColumnHeader w="10">
                  <Checkbox.Root
                    size="sm"
                    colorPalette="brand"
                    checked={pageState === 'all' ? true : pageState === 'some' ? 'indeterminate' : false}
                    disabled={pageKeys.length === 0}
                    onCheckedChange={() => updateSelected(togglePage(selected, pageKeys))}
                    data-testid="select-page"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label srOnly>{t('table.selectPage')}</Checkbox.Label>
                  </Checkbox.Root>
                </Table.ColumnHeader>
              )}
              {columns.map((c) =>
                isSortable(c) ? (
                  <SortHeader
                    key={c.key}
                    label={c.header}
                    end={c.numeric}
                    width={c.width}
                    active={sort?.key === c.key}
                    desc={sort?.desc ?? false}
                    onClick={() => sortBy(c.key)}
                  />
                ) : (
                  <Table.ColumnHeader key={c.key} textAlign={c.numeric ? 'end' : undefined} w={c.width}>
                    {c.header}
                  </Table.ColumnHeader>
                ),
              )}
            </Table.Row>
          </Table.Header>
          <Table.Body>{body}</Table.Body>
        </Table.Root>
      </Table.ScrollArea>
      {sorted.length > 0 && (
        <Pagination.Root
          count={sorted.length}
          pageSize={pageSize}
          page={current}
          onPageChange={(e) => setPage(e.page)}
          mt="3"
          translations={{
            rootLabel: t('table.pages'),
            prevTriggerLabel: t('table.prev'),
            nextTriggerLabel: t('table.next'),
            itemLabel: ({ page: p, totalPages }) =>
              t(totalPages > 1 && p === totalPages ? 'table.lastPageItem' : 'table.pageItem', { page: p }),
          }}
        >
          <Flex justify="space-between" align="center" gap="2" wrap="wrap">
            <Text fontSize="sm" color="ink.muted" data-testid="table-range">
              {t('table.range', range)}
            </Text>
            {sorted.length > pageSize && (
              <ButtonGroup variant="ghost" size="sm">
                <Pagination.PrevTrigger asChild>
                  <IconButton aria-label={t('table.prev')}>
                    <ChevronLeftIcon />
                  </IconButton>
                </Pagination.PrevTrigger>
                <Pagination.Items
                  render={(p) => <IconButton variant={{ base: 'ghost', _selected: 'outline' }}>{p.value}</IconButton>}
                />
                <Pagination.NextTrigger asChild>
                  <IconButton aria-label={t('table.next')}>
                    <ChevronRightIcon />
                  </IconButton>
                </Pagination.NextTrigger>
              </ButtonGroup>
            )}
          </Flex>
        </Pagination.Root>
      )}
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        destructive
        title={
          asking === 'all' ? t('table.deleteAllTitle') : n('table.deleteSelectedTitle', selected.size)
        }
        message={
          asking === 'all'
            ? t('table.deleteAllMessage', { n: rows.length })
            : n('table.deleteSelectedMessage', selected.size)
        }
        onConfirm={async () => {
          if (asking === 'all') await onDeleteAll?.();
          else await onDeleteSelected?.([...selected], selectedRows);
          updateSelected(new Set());
        }}
      />
    </Box>
  );
}

export type { SortState };
