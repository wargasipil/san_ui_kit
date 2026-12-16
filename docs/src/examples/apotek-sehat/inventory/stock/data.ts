// The stock this example works on (apotek-sehat/shared/stock: the warehouses,
// medicines, batches, movements and finished counts it shares with the
// Warehouses example) and the links to the other examples, gathered here so
// the page's parts import them from one place. In an app it is a module of
// its own.
export * from '../../shared/stock/counts';
export * from '../../shared/stock/data';
export * from '../../shared/stock/expiry';
export * from '../../shared/stock/movements';
export { exampleHref, exampleParam, purchaseHref, type StockPage, warehouseHref } from '../../shared/links';
