import { Box, chakra, Input, InputGroup, Kbd, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ScanBarcodeIcon } from 'lucide-react';
import { type KeyboardEvent, type Ref, useId, useState } from 'react';
import { findMedicines } from '../cart';
import { catalog, frequent } from '../data';
import type { SellKey } from '../textsEn';
import { MedicineRow } from './MedicineRow';

export interface MedicineSearchProps {
  onAdd(sku: string): void;
  inputRef?: Ref<HTMLInputElement>;
}

// MedicineSearch is the cashier's big search box (F2) with its list: what
// matches the name, code or barcode, or the often sold ones while nothing is
// typed. The arrow keys move through the list and Enter adds the lit one; a
// scanned barcode (an exact code and Enter) goes straight into the cart.
export function MedicineSearch({ onAdd, inputRef }: MedicineSearchProps) {
  const { t } = useT<SellKey>();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const base = useId();
  const { found, exact } = findMedicines(query);
  const shown = query.trim() ? found : catalog.filter((m) => frequent.includes(m.sku));
  const pick = (sku: string) => {
    onAdd(sku);
    setQuery('');
    setAt(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setAt((i) => (shown.length ? (i + step + shown.length) % shown.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const m = exact ?? shown[at];
      if (m) pick(m.sku);
    } else if (e.key === 'Escape' && query) {
      e.stopPropagation();
      setQuery('');
      setAt(0);
    }
  };

  return (
    <Box>
      <InputGroup
        startElement={<ScanBarcodeIcon />}
        endElement={<Kbd size="sm">F2</Kbd>}
        css={{ '--input-height': 'sizes.14' }}
      >
        <Input
          ref={inputRef}
          size="xl"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={t('sell.search')}
          aria-label={t('sell.searchLabel')}
          role="combobox"
          aria-expanded={shown.length > 0}
          aria-controls={`${base}-list`}
          aria-activedescendant={shown[at] ? `${base}-${shown[at].sku}` : undefined}
          borderWidth="2px"
          borderColor="brand.solid"
          bg="surface"
          autoComplete="off"
          data-testid="pos-search"
        />
      </InputGroup>
      {!query.trim() && (
        <Text textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase" mt="4" mb="2">
          {t('sell.often')}
        </Text>
      )}
      {query.trim() && shown.length === 0 ? (
        <Text mt="4" color="ink.muted" data-testid="pos-no-match">
          {t('sell.noMatch', { q: query.trim() })}
        </Text>
      ) : (
        <chakra.ul
          id={`${base}-list`}
          role="listbox"
          aria-label={query.trim() ? t('sell.results') : t('sell.often')}
          mt={query.trim() ? '2' : '0'}
          borderWidth="1px"
          borderColor="border"
          rounded="lg"
          overflow="hidden"
          data-testid="pos-results"
        >
          {shown.map((m, i) => (
            <MedicineRow key={m.sku} m={m} id={`${base}-${m.sku}`} active={i === at} onPick={() => pick(m.sku)} onHover={() => setAt(i)} />
          ))}
        </chakra.ul>
      )}
      <Text textStyle="xs" color="ink.muted" mt="2">
        {t('sell.searchHint')}
      </Text>
    </Box>
  );
}
