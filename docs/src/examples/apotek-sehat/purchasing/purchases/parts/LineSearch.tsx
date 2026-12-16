import { chakra, Stack } from '@chakra-ui/react';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { findBuyMedicine } from '../buying';
import type { PoKey } from '../messages';
import { countText } from '../words';

// LineSearch adds lines to Create PO: type a name or scan a barcode; up to
// six medicines show under the box, and Enter (a scanner ends with it) adds
// the first one.
export function LineSearch({ onAdd }: { onAdd(sku: string): void }) {
  const { t } = useT<PoKey>();
  const [query, setQuery] = useState('');
  const found = findBuyMedicine(query).slice(0, 6);
  const add = (sku: string) => {
    onAdd(sku);
    setQuery('');
  };
  return (
    <Stack gap="1.5" flex="1" minW="0">
      <SearchInput
        w="full"
        value={query}
        onValueChange={({ value }) => setQuery(value)}
        placeholder={t('po.addSearch')}
        aria-label={t('po.addSearch')}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (found[0]) add(found[0].sku);
        }}
        data-testid="po-line-search"
      />
      {query.trim() !== '' && (
        <chakra.ul
          aria-label={t('po.results')}
          listStyleType="none"
          m="0"
          p="1"
          borderWidth="1px"
          borderColor="border"
          rounded="md"
          data-testid="po-line-results"
        >
          {found.length === 0 && (
            <chakra.li px="2" py="1.5" textStyle="sm" color="ink.muted">
              {t('po.noMatch')}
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
                <chakra.span color="ink.muted" whiteSpace="nowrap">
                  {countText(t, m.stock, m.units[0])}
                </chakra.span>
              </chakra.button>
            </chakra.li>
          ))}
        </chakra.ul>
      )}
    </Stack>
  );
}
