import { type DetailTabTree, type I18n, todayOf, type WarningItem, type Ymd } from '@wargasipil/san-ui-kit';
import {
  ArrowLeftRightIcon,
  BarcodeIcon,
  BoxesIcon,
  ChartColumnIcon,
  ClipboardListIcon,
  FactoryIcon,
  LayersIcon,
  LayoutGridIcon,
  PercentIcon,
  ReceiptTextIcon,
  TagIcon,
  TruckIcon,
} from 'lucide-react';
import { batches, discounts, makers, units } from './data';
import { daysLeft, expiryLevel } from './format';
import type { ProductKey } from './messages';
import type { Allowed } from './roles';

type T = I18n<ProductKey>['t'];

// The page's tabs, grouped, the summary first. The rail and the phone's
// chips both show this one list; a tab the role cannot open is left out.
export function tabsFor(t: T, allowed: Allowed, today: Ymd = todayOf()): DetailTabTree {
  const expiring = batches.some((b) => expiryLevel(daysLeft(today, b.expiry)) !== null);
  return [
    { value: 'summary', label: t('product.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('product.tab.prices'),
      tabs: [
        { value: 'units', label: t('product.tab.units'), icon: <TagIcon />, count: units.length },
        { value: 'bulk', label: t('product.tab.bulk'), icon: <LayersIcon />, count: 2 },
        { value: 'discounts', label: t('product.tab.discounts'), icon: <PercentIcon />, count: discounts.length },
      ],
    },
    {
      label: t('product.tab.stock'),
      tabs: [
        {
          value: 'batches',
          label: t('product.tab.batches'),
          icon: <BoxesIcon />,
          count: batches.length,
          needsAction: expiring,
        },
        { value: 'movements', label: t('product.tab.movements'), icon: <ArrowLeftRightIcon /> },
        { value: 'stocktakes', label: t('product.tab.stocktakes'), icon: <ClipboardListIcon /> },
      ],
    },
    {
      label: t('product.tab.history'),
      tabs: [
        { value: 'selling-price', label: t('product.tab.sellingPrice'), icon: <ReceiptTextIcon /> },
        { value: 'restock-price', label: t('product.tab.restockPrice'), icon: <TruckIcon /> },
        { value: 'sales', label: t('product.tab.sales'), icon: <ChartColumnIcon /> },
      ],
    },
    {
      label: t('product.tab.other'),
      tabs: [
        ...(allowed.makers
          ? [{ value: 'makers', label: t('product.tab.makers'), icon: <FactoryIcon />, count: makers.length }]
          : []),
        { value: 'label', label: t('product.tab.label'), icon: <BarcodeIcon /> },
      ],
    },
  ];
}

// warningsOf lists what needs action: batches that expire soon, each linked
// to the Batches tab. Red under a month, amber under three months.
export function warningsOf(t: T, today: Ymd = todayOf()): WarningItem[] {
  return batches.flatMap((b): WarningItem[] => {
    const level = expiryLevel(daysLeft(today, b.expiry));
    if (level === null) return [];
    const key = level === 'urgent' ? 'product.warn.expiring' : 'product.warn.expiringSoon';
    return [
      {
        id: b.no,
        severity: level,
        text: t(key, { qty: b.qty, batch: b.no }),
        linkLabel: t('product.warn.seeBatches'),
        tab: 'batches',
      },
    ];
  });
}
