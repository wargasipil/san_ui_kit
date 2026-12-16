import { chakra, useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, FactList, formatMoney, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { Customer } from '../data';
import { bpjsText, npwpText } from '../form';
import { dayOf, statsOf } from '../ledger';
import type { CustKey } from '../messages';
import type { CustomerStore } from '../useCustomers';
import { dateText } from '../words';

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): what the customer spent in twelve months (with the number of
// purchases and the average), the last purchase and what was in it, the
// regular medicines and how often they come back, then the plain facts.
// Phones show the first two tiles.
export function SummaryPanel({ c, store }: { c: Customer; store: CustomerStore }) {
  const { t, n, lang } = useT<CustKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const stats = statsOf(c.id, store.receipts, store.today);
  const none = t('cust.none');
  const mono = (text: string) => (text ? <chakra.span fontFamily="mono">{text}</chakra.span> : none);

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('cust.tile.spent')}
          value={formatMoney(stats.total, lang)}
          context={n('cust.tile.spentContext', stats.count, { avg: formatMoney(stats.average, lang) })}
        />
        <SummaryTiles.Tile
          label={t('cust.tile.last')}
          value={stats.last ? dateText(dayOf(stats.last.at), lang) : t('cust.tile.noLast')}
          context={stats.last ? stats.last.items.join(', ') : t('cust.tile.noLastContext')}
        />
        {!phone && (
          <SummaryTiles.Tile
            label={t('cust.tile.routine')}
            value={c.routine.length > 0 ? n('cust.tile.routineValue', c.routine.length) : t('cust.tile.noRoutine')}
            context={
              c.routine.length > 0 && c.returnDays
                ? t('cust.tile.routineContext', { n: c.returnDays })
                : t('cust.tile.noRoutineContext')
            }
          />
        )}
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'phone', label: t('cust.fact.phone'), value: c.phone || none },
          { id: 'bpjs', label: t('cust.fact.bpjs'), value: mono(bpjsText(c.bpjs)) },
          { id: 'npwp', label: t('cust.fact.npwp'), value: mono(npwpText(c.npwp)) },
          { id: 'address', label: t('cust.fact.address'), value: c.address || none },
          { id: 'note', label: t('cust.fact.note'), value: c.note || none },
          { id: 'added', label: t('cust.fact.added'), value: t('cust.fact.addedBy', { date: dateText(c.added, lang), who: c.addedBy }) },
        ]}
      />
    </DetailPage.Panel>
  );
}
