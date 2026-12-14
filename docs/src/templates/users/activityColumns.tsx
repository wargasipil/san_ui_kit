import { chakra } from '@chakra-ui/react';
import type { Column, I18n } from '@wargasipil/san-ui-kit';
import type { Activity } from './activity';
import type { UserKey } from './messages';
import { activityDetail, timeText } from './words';

export type ActivityColumn = 'at' | 'action' | 'detail';

// activityColumns are the Activity tab's columns (Detail pages rule 7): the
// time, the action and its detail (the receipt and amount, the order and
// supplier, the price change). On phones a card shows the action with the
// detail and the time.
export function activityColumns({ t, lang }: Pick<I18n<UserKey>, 't' | 'lang'>): Column<Activity, ActivityColumn>[] {
  return [
    {
      key: 'at',
      header: t('user.act.col.at'),
      value: (a) => a.at,
      cell: (a) => <chakra.span whiteSpace="nowrap">{timeText(a.at, lang)}</chakra.span>,
      descFirst: true,
      width: '13rem',
    },
    {
      key: 'action',
      header: t('user.act.col.action'),
      value: (a) => t(`user.act.kind.${a.kind}`),
      cell: (a) => (
        <chakra.span color="ink" fontWeight="medium" whiteSpace="nowrap">
          {t(`user.act.kind.${a.kind}`)}
        </chakra.span>
      ),
      card: 'title',
    },
    { key: 'detail', header: t('user.act.col.detail'), value: (a) => activityDetail(a, t, lang), sortable: false },
  ];
}
