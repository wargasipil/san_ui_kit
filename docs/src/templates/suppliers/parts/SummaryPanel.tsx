import { chakra, useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, FactList, formatMoney, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { Supplier } from '../data';
import { lastReceived } from '../medicines';
import { debtOf, yearBought } from '../ledger';
import type { SupKey } from '../messages';
import type { SupplierStore } from '../useSuppliers';
import { dateText, dayMonth, millions } from '../words';

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): what the shop owes this supplier (red when a bill is past due, amber
// when one is due soon), what it bought from it this year, the last restock,
// then the plain facts with the payment term and the bank account. Phones
// show the first two tiles.
export function SummaryPanel({ s, store }: { s: Supplier; store: SupplierStore }) {
  const i18n = useT<SupKey>();
  const { t, n, lang } = i18n;
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const debt = debtOf(s.code, store.bills, store.today);
  const bought = yearBought(store.orders, s.code, store.today.year);
  const restock = lastReceived(store.orders, s.code);
  const none = t('sup.none');
  const owedContext =
    debt.amount === 0
      ? t('sup.tile.owedNone')
      : debt.state === 'late'
        ? n('sup.tile.owedLate', debt.bills, { days: debt.lateDays })
        : n('sup.tile.owedDue', debt.bills, { date: dayMonth(debt.due!, lang) });

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('sup.tile.owed')}
          value={formatMoney(debt.amount, lang)}
          context={owedContext}
          tone={debt.state === 'late' ? 'danger' : debt.state === 'soon' ? 'warning' : undefined}
        />
        <SummaryTiles.Tile
          label={t('sup.tile.bought')}
          value={millions(bought.total, i18n)}
          context={n('sup.tile.boughtContext', bought.count)}
        />
        {!phone && (
          <SummaryTiles.Tile
            label={t('sup.tile.restock')}
            value={restock ? dateText(restock.received!, lang) : t('sup.tile.noRestock')}
            context={
              restock ? t('sup.tile.restockContext', { po: restock.no, n: restock.items }) : t('sup.tile.noRestockContext')
            }
          />
        )}
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'code', label: t('sup.fact.code'), value: <chakra.span fontFamily="mono">{s.code}</chakra.span> },
          { id: 'phone', label: t('sup.fact.phone'), value: s.phone || none },
          { id: 'email', label: t('sup.fact.email'), value: s.email || none },
          { id: 'address', label: t('sup.fact.address'), value: [s.address, s.city].filter(Boolean).join(', ') || none },
          { id: 'term', label: t('sup.fact.term'), value: t('sup.fact.termValue', { n: s.termDays }) },
          {
            id: 'account',
            label: t('sup.fact.account'),
            value: s.accountNo
              ? t('sup.fact.accountValue', { bank: s.bank || none, no: s.accountNo, holder: s.holder || s.name })
              : none,
          },
          {
            id: 'added',
            label: t('sup.fact.added'),
            value: t('sup.fact.addedBy', { date: dateText(s.added, lang), who: s.addedBy ?? t('sup.who.owner') }),
          },
        ]}
      />
    </DetailPage.Panel>
  );
}
