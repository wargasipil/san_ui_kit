import { chakra } from '@chakra-ui/react';
import { DetailPage, FactList, formatMoney, formatShortDate, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { Account } from '../data';
import { balanceOf, monthFlow, timeOf } from '../ledger';
import type { CashKey } from '../messages';
import type { CashStore } from '../useCashBank';
import { subLine } from '../words';

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): the balance now, the money in (green) and out (red) this month, then
// the plain facts of the account.
export function SummaryPanel({ account: a, store }: { account: Account; store: CashStore }) {
  const i18n = useT<CashKey>();
  const { t, n, lang } = i18n;
  const flow = monthFlow(store.txns, a.id, store.today.year, store.today.month);
  const none = '–';
  const checked = t('cash.fact.checkedValue', {
    date: formatShortDate(a.checked.date, lang),
    diff: formatMoney(a.checked.difference, lang),
  });
  const facts = [
    { id: 'type', label: t('cash.fact.type'), value: t(`cash.kind.${a.type}` as CashKey) },
    a.type === 'cash'
      ? { id: 'place', label: t('cash.fact.place'), value: t(a.place === 'safe' ? 'cash.placeLong.safe' : 'cash.placeLong.shop') }
      : { id: 'provider', label: t(a.type === 'bank' ? 'cash.fact.bank' : 'cash.fact.provider'), value: a.provider ?? none },
    ...(a.number
      ? [
          {
            id: 'number',
            label: t(a.type === 'bank' ? 'cash.fact.number' : 'cash.fact.walletNumber'),
            value: <chakra.span fontFamily="mono">{a.number}</chakra.span>,
          },
        ]
      : []),
    ...(a.holder ? [{ id: 'holder', label: t('cash.fact.holder'), value: a.holder }] : []),
    ...(a.settlesTo ? [{ id: 'settles', label: t('cash.fact.settles'), value: subLine(a, store.byId, i18n) }] : []),
    { id: 'use', label: t('cash.fact.use'), value: t(`cash.use.${a.use}` as CashKey) },
    { id: 'checked', label: t(a.type === 'cash' ? 'cash.fact.counted' : 'cash.fact.checked'), value: checked },
  ];

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('cash.tile.balance')}
          value={formatMoney(balanceOf(a, store.txns), lang)}
          context={t('cash.tile.balanceAt', { time: timeOf(store.nowAt) })}
        />
        <SummaryTiles.Tile
          label={t('cash.tile.in')}
          value={formatMoney(flow.in, lang)}
          context={n('cash.tile.count', flow.inCount)}
          tone="good"
        />
        <SummaryTiles.Tile
          label={t('cash.tile.out')}
          value={formatMoney(flow.out, lang)}
          context={n('cash.tile.count', flow.outCount)}
          tone="danger"
        />
      </SummaryTiles.Root>
      <FactList align="start" items={facts} />
    </DetailPage.Panel>
  );
}
