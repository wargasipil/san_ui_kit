import { Badge, Box, chakra, Flex, HStack, IconButton, Text } from '@chakra-ui/react';
import { notify, SearchInput, useT } from '@wargasipil/san-ui-kit';
import { PlusIcon, ScanBarcodeIcon, WarehouseIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { findMedicines } from '../cart';
import { catalog, frequent, warehouse } from '../data';
import type { SellKey } from '../textsEn';
import { money, unitText } from '../words';

export interface PhoneSearchProps {
  onAdd(sku: string): void;
  onExit(): void;
}

// PhoneSearch is the cashier on a phone above its cart bar: a top bar with
// close (leave the cashier), "Cashier" and the warehouse, the search box full
// width with the camera scan button, and the results (the often sold ones
// while nothing is typed), each with its + button.
export function PhoneSearch({ onAdd, onExit }: PhoneSearchProps) {
  const { t, lang } = useT<SellKey>();
  const [q, setQ] = useState('');
  const shown = q.trim() ? findMedicines(q).found : catalog.filter((m) => frequent.includes(m.sku));
  return (
    <>
      <Flex as="header" align="center" gap="2" px="2" h="12" bg="surface" borderBottomWidth="1px" borderColor="border" position="sticky" top="0" zIndex="docked">
        <IconButton variant="ghost" aria-label={t('sell.exit')} onClick={onExit} data-testid="pos-exit">
          <XIcon />
        </IconButton>
        <Text as="h1" fontWeight="bold">
          {t('sell.title')}
        </Text>
        <Badge ms="auto" me="2" variant="subtle" colorPalette="brand" rounded="full">
          <WarehouseIcon />
          {warehouse}
        </Badge>
      </Flex>
      <Box p="3">
        <HStack gap="2">
          <SearchInput
            flex="1"
            size="lg"
            value={q}
            onValueChange={({ value }) => setQ(value)}
            placeholder={t('sell.search')}
            data-testid="pos-search"
          />
          <IconButton
            size="lg"
            colorPalette="brand"
            variant="subtle"
            aria-label={t('sell.scan')}
            onClick={() => notify(t('sell.scan'), 'info', t('sell.scanHint'))}
          >
            <ScanBarcodeIcon />
          </IconButton>
        </HStack>
        {!q.trim() && (
          <Text textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase" mt="4" mb="2">
            {t('sell.often')}
          </Text>
        )}
        {q.trim() && shown.length === 0 && (
          <Text mt="4" color="ink.muted">
            {t('sell.noMatch', { q: q.trim() })}
          </Text>
        )}
        <chakra.ul mt={q.trim() ? '3' : '0'} bg="surface" borderWidth="1px" borderColor="border" rounded="lg" overflow="hidden" data-testid="pos-results">
          {shown.map((m) => (
            <Flex as="li" key={m.sku} align="center" gap="3" px="3" py="2.5" borderBottomWidth="1px" borderColor="border" _last={{ borderBottomWidth: '0' }}>
              <Box flex="1" minW="0">
                <HStack gap="2">
                  <Text fontWeight="semibold" textStyle="sm" truncate>
                    {m.name}
                  </Text>
                  {m.rx && (
                    <Badge colorPalette="orange" variant="subtle" size="sm">
                      {t('sell.rxShort')}
                    </Badge>
                  )}
                </HStack>
                <Text textStyle="xs" color="ink.muted">
                  {unitText(t, m.unit).charAt(0).toUpperCase() + unitText(t, m.unit).slice(1)} · {t('sell.stock', { n: m.stock, unit: '' }).trim()}
                </Text>
              </Box>
              <Text fontWeight="bold" textStyle="sm" fontVariantNumeric="tabular-nums">
                {money(m.price, lang)}
              </Text>
              <IconButton
                size="md"
                variant="subtle"
                colorPalette="brand"
                aria-label={t('sell.add', { name: m.name })}
                onClick={() => onAdd(m.sku)}
                data-testid={`add-${m.sku}`}
              >
                <PlusIcon />
              </IconButton>
            </Flex>
          ))}
        </chakra.ul>
      </Box>
    </>
  );
}
