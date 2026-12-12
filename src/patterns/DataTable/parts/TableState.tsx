import type { ReactNode } from 'react';
import { EmptyState } from '../../../components/EmptyState';
import { icons } from '../../../icons';
import { useDataTable } from '../context';

// TableState is the empty or no-match state of the table (or of the phone
// cards); it shows exactly when no row matches (sortedCount is 0) and renders
// nothing otherwise. `empty` replaces the default empty state (null: nothing,
// for an area left empty after a failed load). Loading has
// its own skeleton (SkeletonRows, SkeletonCards).
export function TableState({ empty }: { empty?: ReactNode }) {
  const { rows, sortedCount, query, texts } = useDataTable();
  if (rows.length === 0) {
    if (empty !== undefined) return empty;
    return (
      (
        <EmptyState.Root>
          <EmptyState.Indicator />
          <EmptyState.Title>{texts.text('empty')}</EmptyState.Title>
        </EmptyState.Root>
      )
    );
  }
  if (sortedCount === 0) {
    return (
      <EmptyState.Root size="sm">
        <EmptyState.Indicator>
          <icons.noResults />
        </EmptyState.Indicator>
        <EmptyState.Title>{texts.text('noMatch', { q: query.trim() })}</EmptyState.Title>
        <EmptyState.Description>{texts.text('noMatchHint')}</EmptyState.Description>
      </EmptyState.Root>
    );
  }
  return null;
}
