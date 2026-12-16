import { type Column, type I18n, isoDate, StatusBadge } from '@wargasipil/san-ui-kit';
import { type Agreement, agreementStatus, buyMedicineOf } from '../../shared/buying/data';
import { agrTone } from './filter';
import type { AgrPageKey } from './messages';
import { OverLine, PriceCell } from './parts/PriceCell';
import { type AgrActions, RowMenu } from './parts/RowMenu';
import { money, periodText, statusText, unitText } from './words';

export type AgrColumn = 'medicine' | 'unit' | 'price' | 'line' | 'period' | 'status' | 'actions';

interface ColumnsOptions extends Pick<I18n<AgrPageKey>, 't' | 'lang'> {
  actions: AgrActions;
  phone: boolean;
}

// columnsOf gives the agreements table: the medicine, the unit, the agreed
// price (with the red "last bought" line when the last purchase cost more),
// the period, the status and the "...". On phones a card shows the medicine
// with the price at the end of the title line, then "Box · 1 Jan – 31 Dec
// 2026" with the red line under it, the status badge and the "...".
export function columnsOf({ t, lang, actions, phone }: ColumnsOptions): Column<Agreement, AgrColumn>[] {
  // On a phone card "Box · 1 Jan – 31 Dec 2026" is the meta line, without a
  // label; the period column itself stays (hidden) so the filter sheet can
  // sort by it under its name.
  const line: Column<Agreement, AgrColumn>[] = phone
    ? [
        {
          key: 'line',
          header: '',
          sortable: false,
          cell: (a) => (
            <>
              {unitText(t, a.unit)} · {periodText(a, lang)}
              <OverLine a={a} />
            </>
          ),
          card: 'meta',
        },
      ]
    : [];
  return [
    { key: 'medicine', header: t('agr.col.medicine'), value: (a) => buyMedicineOf(a.sku).name, card: 'title' },
    { key: 'unit', header: t('agr.col.unit'), value: (a) => unitText(t, a.unit), card: 'hidden', width: '7rem' },
    {
      key: 'price',
      header: t('agr.col.price'),
      value: (a) => a.price,
      numeric: true,
      cell: (a) => (phone ? money(a.price, lang) : <PriceCell a={a} />),
      card: 'value',
    },
    ...line,
    {
      key: 'period',
      header: t('agr.col.period'),
      value: (a) => isoDate(a.from),
      cell: (a) => periodText(a, lang),
      card: phone ? 'hidden' : 'meta',
    },
    {
      key: 'status',
      header: t('agr.col.status'),
      value: (a) => statusText(t, a),
      cell: (a) => <StatusBadge status={agrTone(agreementStatus(a))} label={statusText(t, a)} size="sm" />,
      card: 'badge',
      width: '9rem',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      cell: (a) => <RowMenu a={a} actions={actions} />,
      card: 'badge',
      width: '3.5rem',
    },
  ];
}

