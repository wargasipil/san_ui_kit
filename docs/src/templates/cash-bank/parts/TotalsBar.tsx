import { chakra, Flex } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import { accountTypes } from '../data';
import type { Totals } from '../ledger';
import type { CashKey } from '../messages';

// TotalsBar sits above the accounts: all the shop's money in big figures,
// then the sum of each type (cash, bank, digital wallets).
export function TotalsBar({ totals }: { totals: Totals }) {
  const { t, lang } = useT<CashKey>();
  return (
    <Flex
      as="section"
      aria-label={t('cash.totals')}
      wrap="wrap"
      align="flex-end"
      columnGap={{ base: '6', md: '10' }}
      rowGap="3"
      px={{ base: '4', md: '5' }}
      py="4"
      mb="5"
      bg="surface"
      borderWidth="1px"
      borderColor="border"
      rounded="lg"
      fontVariantNumeric="tabular-nums"
      data-testid="cash-totals"
    >
      <chakra.div flexBasis={{ base: '100%', md: 'auto' }}>
        <chakra.div textStyle="xs" color="ink.muted">
          {t('cash.total')}
        </chakra.div>
        <chakra.div textStyle={{ base: '2xl', md: '3xl' }} fontWeight="bold" color="ink" lineHeight="1.2">
          {formatMoney(totals.total, lang)}
        </chakra.div>
      </chakra.div>
      {accountTypes.map((type) => (
        <chakra.div key={type}>
          <chakra.div textStyle="xs" color="ink.muted">
            {t(`cash.kind.${type}` as CashKey)}
          </chakra.div>
          <chakra.div textStyle={{ base: 'sm', md: 'md' }} fontWeight="semibold" color="ink">
            {formatMoney(totals.byType[type], lang)}
          </chakra.div>
        </chakra.div>
      ))}
    </Flex>
  );
}
