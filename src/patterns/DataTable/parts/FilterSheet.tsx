import { Button, chakra, Drawer, IconButton, Portal } from '@chakra-ui/react';
import { type ReactNode, useEffect, useState } from 'react';
import { CountBadge } from '../../../components/CountBadge';
import { useIsPhone } from '../../../dates/hooks';
import { icons } from '../../../icons';
import { useTexts } from '../../../i18n/context';
import { useDataTable } from '../context';
import { type DataTableFilterSheetTranslations, filterSheetTexts } from '../texts';
import { FilterSheetSection } from './FilterSheetSection';
import { SheetSort } from './SheetSort';

// DataTableFilterSheetAction is one row of the sheet's More section: what the
// desktop toolbar's "..." menu holds (Columns, Export CSV).
export interface DataTableFilterSheetAction {
  value: string;
  label: string;
  icon?: ReactNode;
  onSelect?(): void;
}

export interface DataTableFilterSheetProps {
  // count is the number of filters on (the period counts when it is not the
  // default); the button's badge shows it, nothing at 0.
  count?: number;
  // onReset shows "Reset" in the footer: put every filter back.
  onReset?(): void;
  actions?: readonly DataTableFilterSheetAction[];
  // children are the app's sections (DataTable.FilterSheetSection): period, filters.
  children?: ReactNode;
  // sort adds the Sort section built from the sortable columns (default true).
  sort?: boolean;
  translations?: DataTableFilterSheetTranslations;
}

// FilterSheet is a phone list's one filter button (sliders icon, a badge with
// the number of filters on), meant right after DataTable.Search in the
// toolbar. It opens a bottom sheet "Filter & sort": the app's sections, the
// Sort section, the More actions, then Reset and Done. Filters apply as the
// user taps (no Apply step). It renders nothing from md on, where the
// desktop toolbar shows; while it shows, the cards draw no sort menu.
export function FilterSheet({ count = 0, onReset, actions, children, sort = true, translations }: DataTableFilterSheetProps) {
  const phone = useIsPhone();
  const { styles, setFilterSheet } = useDataTable();
  const texts = useTexts(filterSheetTexts, translations);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!phone) return;
    setFilterSheet(true);
    return () => setFilterSheet(false);
  }, [phone, setFilterSheet]);

  if (!phone) return null;
  const name = count > 0 ? `${texts.text('filterSort')}, ${texts.count('filtersOn', count)}` : texts.text('filterSort');
  return (
    <Drawer.Root placement="bottom" open={open} onOpenChange={(e) => setOpen(e.open)} lazyMount unmountOnExit>
      <Drawer.Trigger asChild>
        <IconButton variant="outline" aria-label={name} css={styles.filterButton} data-testid="filter-sheet-button">
          <icons.filters aria-hidden />
          <CountBadge count={count} placement="corner" />
        </IconButton>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content css={styles.sheet} data-testid="filter-sheet">
            <chakra.div css={styles.sheetHandle} aria-hidden />
            <chakra.div css={styles.sheetHeader}>
              <Drawer.Title css={styles.sheetTitle}>{texts.text('title')}</Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <IconButton variant="ghost" aria-label={texts.text('close')} css={styles.sheetClose}>
                  <icons.close aria-hidden />
                </IconButton>
              </Drawer.CloseTrigger>
            </chakra.div>
            <chakra.div css={styles.sheetBody}>
              {children}
              {sort && <SheetSort texts={texts} />}
              {actions && actions.length > 0 && (
                <FilterSheetSection title={texts.text('more')} data-testid="sheet-actions">
                  <chakra.div css={styles.sheetOptions}>
                    {actions.map((a) => (
                      <chakra.button
                        key={a.value}
                        type="button"
                        css={styles.sheetOption}
                        onClick={() => {
                          setOpen(false);
                          a.onSelect?.();
                        }}
                        data-testid={`sheet-action-${a.value}`}
                      >
                        {a.icon}
                        <chakra.span css={styles.sheetOptionLabel}>{a.label}</chakra.span>
                      </chakra.button>
                    ))}
                  </chakra.div>
                </FilterSheetSection>
              )}
            </chakra.div>
            <chakra.div css={styles.sheetFooter}>
              {onReset && (
                <Button variant="ghost" size="lg" onClick={onReset} data-testid="filter-sheet-reset">
                  {texts.text('reset')}
                </Button>
              )}
              <Drawer.ActionTrigger asChild>
                <Button colorPalette="brand" size="lg" data-testid="filter-sheet-done">
                  {texts.text('done')}
                </Button>
              </Drawer.ActionTrigger>
            </chakra.div>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
