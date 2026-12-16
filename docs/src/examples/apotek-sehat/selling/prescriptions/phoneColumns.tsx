import { Button, chakra } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import { rxTone } from './filter';
import type { RxPageKey } from './messages';
import type { RxActions } from './parts/RxRowActions';
import { customerOf, dayMonth, givenOf, type Rx, rxStatus } from './selling';

export type RxPhoneColumn = 'patient' | 'no' | 'line' | 'status' | 'given' | 'fill';

// phoneColumnsOf gives a prescription's card on phones (the accepted
// mockup): the patient with the status on the right, the doctor and the
// date under it with "1/3 given" on the right, and on active ones the
// full-width Fill at the cashier. The "..." stays on the prescription's
// page. The number sorts (hidden column).
export function phoneColumnsOf({ t, lang }: Pick<I18n<RxPageKey>, 't' | 'lang'>, actions: RxActions): Column<Rx, RxPhoneColumn>[] {
  const status = (r: Rx) => t(`rx.status.${rxStatus(r)}`);
  return [
    { key: 'patient', header: t('rx.col.patient'), value: (r) => customerOf(r.patient)?.name ?? r.patient, card: 'title' },
    { key: 'no', header: t('rx.col.no'), value: (r) => r.no, descFirst: true, card: 'hidden' },
    {
      key: 'line',
      header: '',
      sortable: false,
      cell: (r) => (
        <chakra.span color="ink.muted">{t('rx.cardLine', { doctor: r.doctor, date: dayMonth(r.issued, lang) })}</chakra.span>
      ),
      card: 'meta',
    },
    {
      key: 'status',
      header: t('rx.col.status'),
      value: status,
      cell: (r) => <StatusBadge status={rxTone(rxStatus(r))} label={status(r)} size="sm" />,
      card: 'badge',
    },
    {
      key: 'given',
      header: t('rx.col.given'),
      value: (r) => {
        const g = givenOf(r);
        return g.total ? g.given / g.total : 0;
      },
      cell: (r) => (
        <chakra.span textStyle="xs" color="ink.muted" whiteSpace="nowrap">
          {t('rx.givenCard', givenOf(r))}
        </chakra.span>
      ),
      card: 'badge',
    },
    {
      key: 'fill',
      header: '',
      sortable: false,
      cell: (r) =>
        rxStatus(r) === 'active' ? (
          <Button
            variant="outline"
            size="sm"
            w="full"
            onClick={() => actions.fill(r)}
            data-testid={`fill-${r.no}`}
          >
            <ShoppingCartIcon />
            {t('rx.fillAtCashier')}
          </Button>
        ) : null,
      card: 'action',
    },
  ];
}
