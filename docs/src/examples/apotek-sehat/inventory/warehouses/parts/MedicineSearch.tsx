import { chakra, Stack } from '@chakra-ui/react';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { medicineOf, type StockItem } from '../data';
import type { WhKey } from '../messages';
import { findMedicines } from '../lines';
import { qtyText } from '../format';
import { stockOf } from '../stock';

export interface MedicineSearchProps {
  // items are the source warehouse's stock; null before it is chosen.
  items: readonly StockItem[] | null;
  // taken are the SKUs already on the form.
  taken: readonly string[];
  onAdd(sku: string): void;
}

// MedicineSearch adds lines to the Move stock dialog: type a name or scan a
// code; up to five medicines the source has in stock show under the box, and
// Enter (a scanner ends with it) adds the first one.
export function MedicineSearch({ items, taken, onAdd }: MedicineSearchProps) {
  const i18n = useT<WhKey>();
  const { t } = i18n;
  const [query, setQuery] = useState('');
  const found = items ? findMedicines(items, query, taken) : [];
  const add = (sku: string) => {
    onAdd(sku);
    setQuery('');
  };

  return (
    <Stack gap="1.5" w="full">
      <SearchInput
        w="full"
        value={query}
        onValueChange={({ value }) => setQuery(value)}
        placeholder={t('wh.form.search')}
        aria-label={t('wh.form.search')}
        disabled={!items}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (found[0]) add(found[0].sku);
        }}
        data-testid="line-search"
      />
      {!items && (
        <chakra.span textStyle="xs" color="ink.muted">
          {t('wh.form.pickFirst')}
        </chakra.span>
      )}
      {items && query.trim() !== '' && (
        <chakra.ul
          aria-label={t('wh.form.results')}
          listStyleType="none"
          m="0"
          p="1"
          borderWidth="1px"
          borderColor="border"
          rounded="md"
          data-testid="line-results"
        >
          {found.length === 0 && (
            <chakra.li px="2" py="1.5" textStyle="sm" color="ink.muted">
              {t('wh.form.noMatch')}
            </chakra.li>
          )}
          {found.map((item) => (
            <chakra.li key={item.sku}>
              <chakra.button
                type="button"
                display="flex"
                w="full"
                justifyContent="space-between"
                gap="3"
                px="2"
                py="1.5"
                rounded="sm"
                textStyle="sm"
                textAlign="start"
                _hover={{ bg: 'bg.muted' }}
                onClick={() => add(item.sku)}
              >
                <chakra.span color="ink" truncate>
                  {medicineOf(item.sku).name}
                </chakra.span>
                <chakra.span color="ink.muted" whiteSpace="nowrap">
                  {qtyText(i18n, stockOf(item), item.sku)}
                </chakra.span>
              </chakra.button>
            </chakra.li>
          ))}
        </chakra.ul>
      )}
    </Stack>
  );
}
