import { chakra, Text } from '@chakra-ui/react';
import { type Column, formatShortDate, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { rxTone } from './filter';
import type { RxPageKey } from './messages';
import { GivenCell } from './parts/GivenCell';
import { type RxActions, RxRowActions } from './parts/RxRowActions';
import { customerOf, givenOf, type Rx, rxStatus } from './selling';

export type RxColumn = 'no' | 'patient' | 'doctor' | 'issued' | 'given' | 'status' | 'actions';

interface ColumnsOptions extends Pick<I18n<RxPageKey>, 't' | 'lang'> {
  actions: RxActions;
}

// columnsOf gives the prescriptions table: the number, the patient, the
// doctor, the issue date with "valid until" under it, how much has been
// given (a bar and "2/3 items"), the status, and on active ones the fast
// button Fill. Phones use phoneColumnsOf (the mockup's prescription
// cards).
export function columnsOf({ t, lang, actions }: ColumnsOptions): Column<Rx, RxColumn>[] {
  const status = (r: Rx) => t(`rx.status.${rxStatus(r)}`);
  return [
    {
      key: 'no',
      header: t('rx.col.no'),
      value: (r) => r.no,
      descFirst: true,
      cell: (r) => (
        <chakra.span fontFamily="mono" textStyle="sm">
          {r.no}
        </chakra.span>
      ),
      card: 'meta',
      width: '7rem',
    },
    { key: 'patient', header: t('rx.col.patient'), value: (r) => customerOf(r.patient)?.name ?? r.patient, card: 'title' },
    { key: 'doctor', header: t('rx.col.doctor'), value: (r) => r.doctor, card: 'meta' },
    {
      key: 'issued',
      header: t('rx.col.issued'),
      value: (r) => `${r.issued.year}-${String(r.issued.month).padStart(2, '0')}-${String(r.issued.day).padStart(2, '0')}`,
      cell: (r) => (
        <chakra.span display="block">
          <Text textStyle="sm">{formatShortDate(r.issued, lang)}</Text>
          <Text textStyle="xs" color="ink.muted">
            {t('rx.validUntil', { date: formatShortDate(r.validUntil, lang) })}
          </Text>
        </chakra.span>
      ),
      card: 'meta',
      descFirst: true,
    },
    {
      key: 'given',
      header: t('rx.col.given'),
      value: (r) => {
        const g = givenOf(r);
        return g.total ? g.given / g.total : 0;
      },
      cell: (r) => <GivenCell rx={r} />,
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
      key: 'actions',
      header: '',
      sortable: false,
      cell: (r) => <RxRowActions r={r} actions={actions} />,
      card: 'badge',
      width: '7rem',
    },
  ];
}
