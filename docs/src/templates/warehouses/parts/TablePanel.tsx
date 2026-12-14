import { Button, HStack } from '@chakra-ui/react';
import { type Column, DataTable, DetailPage, EmptyState, SearchInput } from '@wargasipil/san-ui-kit';
import { ArrowRightIcon, InboxIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';

export interface TablePanelProps<T, K extends string> {
  // value is the tab the panel belongs to.
  value: string;
  // count sits small and muted after the tab's title ("1,284 medicines").
  count?: ReactNode;
  rows: readonly T[];
  columns: readonly Column<T, K>[];
  rowKey(row: T): string;
  // search, with its box beside the title (placeholder and label).
  search?(row: T, query: string): boolean;
  searchLabel?: string;
  defaultSort?: { key: K; desc?: boolean };
  label: string;
  empty: { title: string; hint: string };
  // link opens the page that shows the whole list (the stock example), at
  // the end of the panel's title row.
  link?: { label: string; href: string; testId: string };
}

// TablePanel is a tab that holds one list (guidelines section 5, "Detail
// pages", rule 7): the tab's white card with its title, count, search box
// and link to the full page, and the open DataTable inside it, sorting on
// every column, 40 rows a page.
export function TablePanel<T, K extends string>(p: TablePanelProps<T, K>) {
  const [query, setQuery] = useState('');
  return (
    <DetailPage.Panel
      value={p.value}
      count={p.count}
      actions={
        ((p.search && p.rows.length > 0) || p.link) && (
          <HStack gap="2" w={{ base: 'full', md: 'auto' }}>
            {p.search && p.rows.length > 0 && (
              <SearchInput
                size="sm"
                w={{ base: 'full', md: '60' }}
                value={query}
                onValueChange={({ value }) => setQuery(value)}
                placeholder={p.searchLabel}
                aria-label={p.searchLabel}
              />
            )}
            {p.link && (
              <Button asChild size="sm" variant="outline" flexShrink="0">
                <a href={p.link.href} data-testid={p.link.testId}>
                  {p.link.label}
                  <ArrowRightIcon />
                </a>
              </Button>
            )}
          </HStack>
        )
      }
    >
      <DataTable.Root<T, K>
        rows={p.rows}
        columns={p.columns}
        rowKey={p.rowKey}
        search={p.search}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        defaultSort={p.defaultSort}
        label={p.label}
        size="sm"
      >
        <DataTable.Table
          empty={
            p.rows.length === 0 ? (
              <EmptyState.Root size="sm">
                <EmptyState.Indicator>
                  <InboxIcon />
                </EmptyState.Indicator>
                <EmptyState.Title>{p.empty.title}</EmptyState.Title>
                <EmptyState.Description>{p.empty.hint}</EmptyState.Description>
              </EmptyState.Root>
            ) : undefined
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
