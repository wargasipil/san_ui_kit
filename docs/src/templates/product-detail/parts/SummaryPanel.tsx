import { SimpleGrid } from '@chakra-ui/react';
import { DetailPage, FactList, SummaryTiles, todayOf, useT } from '@wargasipil/san-ui-kit';
import { batches, lastRestock, lastSoldAt, lastStocktake, onOrder, product, soldPerDay } from '../data';
import { dateText, daysLeft, expiryLevel, number, rupiah } from '../format';
import type { ProductKey } from '../messages';

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): four tiles that answer what people open the page for, then the plain
// facts. The warnings show in the bar above every tab.
export function SummaryPanel() {
  const { t, lang } = useT<ProductKey>();
  const today = todayOf();
  const stock = batches.reduce((n, b) => n + b.qty, 0);
  const sold = soldPerDay.reduce((n, x) => n + x, 0);
  const perDay = sold / soldPerDay.length;
  const nearest = [...batches].sort((a, b) => daysLeft(today, a.expiry) - daysLeft(today, b.expiry))[0];
  const nearestLevel = expiryLevel(daysLeft(today, nearest.expiry));
  const margin = Math.round(((product.price - product.cost) / product.price) * 100);

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('product.tile.stock')}
          value={number(stock, lang)}
          context={t('product.tile.stockLasts', { days: Math.round(stock / perDay) })}
        />
        <SummaryTiles.Tile
          label={t('product.tile.expiry')}
          value={dateText(nearest.expiry, lang)}
          context={t('product.tile.expiryContext', { qty: nearest.qty })}
          tone={nearestLevel === 'urgent' ? 'danger' : nearestLevel === 'soon' ? 'warning' : 'neutral'}
        />
        <SummaryTiles.Tile
          label={t('product.tile.price')}
          value={rupiah(product.price)}
          context={t('product.tile.priceContext', { cost: rupiah(product.cost), margin })}
        />
        <SummaryTiles.Tile
          label={t('product.tile.sold')}
          value={number(sold, lang)}
          context={t('product.tile.soldContext', { perDay: Math.round(perDay) })}
          chart={<SummaryTiles.Sparkline values={soldPerDay} label={t('product.tile.soldChart')} />}
        />
      </SummaryTiles.Root>
      <SimpleGrid columns={{ base: 1, lg: 2 }} gap="3">
        <FactList
          title={t('product.facts.title')}
          items={[
            { id: 'cost', label: t('product.facts.costPrice'), value: rupiah(product.cost) },
            {
              id: 'restock',
              label: t('product.facts.lastRestock'),
              value: `${dateText(lastRestock.date, lang)} · ${lastRestock.supplier}`,
            },
            {
              id: 'stocktake',
              label: t('product.facts.lastStocktake'),
              value: `${dateText(lastStocktake.date, lang)} · ${lastStocktake.difference}`,
            },
            { id: 'sold', label: t('product.facts.lastSold'), value: t('product.facts.today', { time: lastSoldAt }) },
            { id: 'unit', label: t('product.facts.baseUnit'), value: t('product.tablet') },
            { id: 'barcode', label: t('product.facts.barcode'), value: product.barcode },
          ]}
        />
        <FactList
          title={t('product.order.title')}
          items={onOrder.map((o) => ({
            id: o.ref,
            label: `${o.ref} · ${o.supplier}`,
            value: t('product.order.line', { qty: number(o.qty, lang) }),
          }))}
        />
      </SimpleGrid>
    </DetailPage.Panel>
  );
}
