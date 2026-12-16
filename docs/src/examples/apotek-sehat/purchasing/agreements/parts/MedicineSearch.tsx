import { chakra, Stack } from '@chakra-ui/react';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { findBuyMedicine } from '../buying';
import type { AgrPageKey } from '../messages';

// MedicineSearch adds lines to the form: type a name or scan a barcode; up
// to six matches show under the box, and Enter (a scanner ends with it) adds
// the first one.
export function MedicineSearch({ onAdd }: { onAdd(sku: string): void }) {
  const { t } = useT<AgrPageKey>();
  const [query, setQuery] = useState('');
  const found = findBuyMedicine(query).slice(0, 6);
  const add = (sku: string) => {
    onAdd(sku);
    setQuery('');
  };

  return (
    <Stack gap="1.5" w="full" mb="2">
      <SearchInput
        w="full"
        value={query}
        onValueChange={({ value }) => setQuery(value)}
        placeholder={t('agr.search')}
        aria-label={t('agr.search')}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (found[0]) add(found[0].sku);
        }}
        data-testid="line-search"
      />
      {query.trim() !== '' && (
        <chakra.ul
          aria-label={t('agr.results')}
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
              {t('agr.noMatch')}
            </chakra.li>
          )}
          {found.map((m) => (
            <chakra.li key={m.sku}>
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
                onClick={() => add(m.sku)}
              >
                <chakra.span color="ink" truncate>
                  {m.name}
                </chakra.span>
                <chakra.span color="ink.muted" fontFamily="mono" whiteSpace="nowrap">
                  {m.sku}
                </chakra.span>
              </chakra.button>
            </chakra.li>
          ))}
        </chakra.ul>
      )}
    </Stack>
  );
}
