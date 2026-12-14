import { useBreakpointValue } from '@chakra-ui/react';
import { formatMoney, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { ListTotals } from '../ledger';
import type { SupKey } from '../messages';

// ListTiles sit above the suppliers: what the shop owes in all and to how
// many suppliers, what is past due (red while there is any) and in how many
// bills, and the POs not fully received yet. Phones show the first two.
export function ListTiles({ totals }: { totals: ListTotals }) {
  const { t, n, lang } = useT<SupKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  return (
    <SummaryTiles.Root mb="5" aria-label={t('sup.tiles')} data-testid="sup-tiles">
      <SummaryTiles.Tile
        label={t('sup.tile.debt')}
        value={formatMoney(totals.debt, lang)}
        context={n('sup.tile.debtContext', totals.owing)}
      />
      <SummaryTiles.Tile
        label={t('sup.tile.late')}
        value={formatMoney(totals.late, lang)}
        context={n('sup.tile.lateContext', totals.lateBills)}
        tone={totals.late > 0 ? 'danger' : undefined}
      />
      {!phone && (
        <SummaryTiles.Tile label={t('sup.tile.open')} value={String(totals.openOrders)} context={t('sup.tile.openContext')} />
      )}
    </SummaryTiles.Root>
  );
}
