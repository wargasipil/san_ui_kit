import { Box, chakra, HStack, Stack } from '@chakra-ui/react';
import { EmptyState, useT } from '@wargasipil/san-ui-kit';
import { ScanLineIcon } from 'lucide-react';
import { type CountLine, diffOf } from '../count';
import { medicineOf } from '../data';
import { number } from '../format';
import type { StkKey } from '../messages';
import { CountInput, inputId } from './CountInput';
import { DiffText } from './DiffText';

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export interface PhoneCountProps {
  // current is the item scanned last, open big; recent are the ones counted
  // before it in this visit, the newest first.
  current?: CountLine;
  recent: readonly CountLine[];
  onCount(key: string, counted: number | null): void;
}

// PhoneCount is the count sheet on a phone, made for walking the shelves:
// the scanned item opens big (System beside a large Counted field, the
// difference under it); the next scan keeps its number and opens the next
// one; the items counted so far are listed below.
export function PhoneCount({ current, recent, onCount }: PhoneCountProps) {
  const { t, lang } = useT<StkKey>();
  return (
    <Stack gap="4">
      {current ? (
        <Box bg="bg" borderWidth="2px" borderColor="brand.solid" rounded="xl" p="4" data-testid="count-current">
          <chakra.div fontWeight="semibold" textStyle="md">
            {medicineOf(current.sku).name}
          </chakra.div>
          <chakra.div textStyle="xs" color="ink.muted" mb="3">
            <chakra.span fontFamily="mono">{current.batch}</chakra.span> · {t('stk.cnt.shelf', { shelf: current.shelf })}
          </chakra.div>
          <HStack align="flex-end" gap="4">
            <Stack gap="0" flex="1">
              <chakra.span textStyle="xs" color="ink.muted">
                {t('stk.col.system')}
              </chakra.span>
              <chakra.span textStyle="2xl" fontWeight="bold" color="ink.muted">
                {number(current.system, lang)}
              </chakra.span>
              {diffOf(current) !== null && (
                <chakra.span textStyle="xs">
                  {t('stk.col.diff')} <DiffText line={current} />
                </chakra.span>
              )}
            </Stack>
            <Stack gap="1" flex="1.4">
              <chakra.label htmlFor={inputId(current)} textStyle="xs" color="ink.muted">
                {t('stk.col.counted')}
              </chakra.label>
              <CountInput key={current.key} line={current} onCount={onCount} big />
            </Stack>
          </HStack>
        </Box>
      ) : (
        <EmptyState.Root size="sm">
          <EmptyState.Indicator>
            <ScanLineIcon />
          </EmptyState.Indicator>
          <EmptyState.Title>{t('stk.cnt.scanFirst')}</EmptyState.Title>
          <EmptyState.Description>{t('stk.cnt.scanFirstHint')}</EmptyState.Description>
        </EmptyState.Root>
      )}
      {recent.length > 0 && (
        <Stack gap="2" data-testid="count-recent">
          <chakra.div textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase" letterSpacing="wide">
            {t('stk.cnt.recent')}
          </chakra.div>
          {recent.map((l) => (
            <HStack key={l.key} justify="space-between" bg="bg" borderWidth="1px" rounded="lg" px="3" py="2.5" gap="3">
              <chakra.span textStyle="sm" fontWeight="medium" truncate>
                {medicineOf(l.sku).name} · {l.batch}
              </chakra.span>
              <chakra.span textStyle="sm" flexShrink="0">
                {diffOf(l) === 0 ? (
                  <DiffText line={l} />
                ) : (
                  <chakra.span color="red.fg" fontWeight="semibold">
                    {number(l.counted ?? 0, lang)} ({signed(diffOf(l) ?? 0)})
                  </chakra.span>
                )}
              </chakra.span>
            </HStack>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
