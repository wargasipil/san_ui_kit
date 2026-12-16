import { textMatch, useT } from '@wargasipil/san-ui-kit';
import {
  batches,
  bulkPrices,
  discounts,
  makers,
  movements,
  restockPrices,
  sales,
  sellingPrices,
  stocktakes,
  units,
} from '../data';
import { makerColumns, openManufacturer, restockPriceColumns, saleColumns, sellingPriceColumns } from '../historyColumns';
import type { ProductKey } from '../messages';
import { bulkColumns, discountColumns, unitColumns } from '../priceColumns';
import { batchColumns, movementColumns, stocktakeColumns } from '../stockColumns';
import { ListPanel } from './ListPanel';

// ListPanels are the tabs that hold a related list, one DataTable each
// (rule 7). The Manufacturers panel renders only while its tab is in the
// list: a cashier's list leaves it out. Its rows open the manufacturer's
// page (the Manufacturers example).
export function ListPanels() {
  const ctx = useT<ProductKey>();
  const { t } = ctx;
  return (
    <>
      <ListPanel
        value="units"
        label={t('product.tab.units')}
        rows={units}
        columns={unitColumns(ctx)}
        rowKey={(u) => u.unit}
      />
      <ListPanel
        value="bulk"
        label={t('product.tab.bulk')}
        rows={bulkPrices}
        columns={bulkColumns(ctx)}
        rowKey={(b) => b.unit}
      />
      <ListPanel
        value="discounts"
        label={t('product.tab.discounts')}
        rows={discounts}
        columns={discountColumns(ctx)}
        rowKey={(d) => d.id}
      />
      <ListPanel
        value="batches"
        label={t('product.tab.batches')}
        rows={batches}
        columns={batchColumns(ctx)}
        rowKey={(b) => b.no}
        search={textMatch((b) => [b.no, b.supplier])}
      />
      <ListPanel
        value="movements"
        label={t('product.tab.movements')}
        rows={movements}
        columns={movementColumns(ctx)}
        rowKey={(m) => m.ref}
      />
      <ListPanel
        value="stocktakes"
        label={t('product.tab.stocktakes')}
        rows={stocktakes}
        columns={stocktakeColumns(ctx)}
        rowKey={(s) => s.counted}
      />
      <ListPanel
        value="selling-price"
        label={t('product.tab.sellingPrice')}
        rows={sellingPrices}
        columns={sellingPriceColumns(ctx)}
        rowKey={(p) => p.newPrice}
      />
      <ListPanel
        value="restock-price"
        label={t('product.tab.restockPrice')}
        rows={restockPrices}
        columns={restockPriceColumns(ctx)}
        rowKey={(p) => `${p.cost}-${p.supplier}`}
      />
      <ListPanel
        value="sales"
        label={t('product.tab.sales')}
        rows={sales}
        columns={saleColumns(ctx)}
        rowKey={(s) => s.invoice}
        search={textMatch((s) => [s.invoice])}
      />
      <ListPanel
        value="makers"
        label={t('product.tab.makers')}
        rows={makers}
        columns={makerColumns(ctx)}
        rowKey={(m) => m.code}
        onRowClick={openManufacturer}
      />
    </>
  );
}
