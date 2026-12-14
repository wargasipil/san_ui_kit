import { DetailPage, FactList, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { Warehouse } from '../data';
import { dateText, millions, number } from '../format';
import type { StockCount } from '../history';
import type { WhKey } from '../messages';
import type { WarehouseCounts } from '../stock';

export interface SummaryPanelProps {
  w: Warehouse;
  counts: WarehouseCounts;
  lastCount?: StockCount;
}

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): tiles for what people open a warehouse for (how many medicines, the
// stock's value, how many are low or out, the batches expiring soon), then
// the plain facts. Phones show the four tiles two by two.
export function SummaryPanel({ w, counts: c, lastCount }: SummaryPanelProps) {
  const { t, lang } = useT<WhKey>();
  const i18n = { t, lang };

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('wh.tile.kinds')}
          value={number(c.kinds, lang)}
          context={t('wh.tile.kindsContext', { n: number(c.batches, lang) })}
        />
        <SummaryTiles.Tile label={t('wh.tile.value')} value={millions(i18n, c.value)} context={t('wh.tile.valueContext')} />
        <SummaryTiles.Tile
          label={t('wh.tile.attention')}
          value={number(c.attention, lang)}
          context={t('wh.tile.attentionContext', { low: number(c.low, lang), out: number(c.out, lang) })}
          tone={c.attention > 0 ? 'warning' : undefined}
        />
        <SummaryTiles.Tile
          label={t('wh.tile.soon')}
          value={number(c.soon, lang)}
          context={t('wh.tile.soonContext')}
          tone={c.soon > 0 ? 'warning' : undefined}
        />
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'kind', label: t('wh.fact.kind'), value: t(`wh.kind.${w.kind}`) },
          { id: 'address', label: t('wh.fact.address'), value: w.address },
          { id: 'keeper', label: t('wh.fact.keeper'), value: w.keeper },
          { id: 'main', label: t('wh.fact.main'), value: t(w.main ? 'wh.fact.isMain' : 'wh.fact.notMain') },
          {
            id: 'count',
            label: t('wh.fact.lastCount'),
            value: lastCount ? `${dateText(lastCount.date, lang)} · ${lastCount.no}` : t('wh.fact.noCount'),
          },
          { id: 'added', label: t('wh.fact.added'), value: dateText(w.added, lang) },
        ]}
      />
    </DetailPage.Panel>
  );
}
