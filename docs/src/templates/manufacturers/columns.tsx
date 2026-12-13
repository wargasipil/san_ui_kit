import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { cityOf, type Manufacturer } from './data';
import { number } from './format';
import type { MfKey } from './messages';
import { ContactCell } from './parts/ContactCell';
import { MakerLogo } from './parts/MakerLogo';
import { NameCell } from './parts/NameCell';
import { type RowActions, RowMenu } from './parts/RowMenu';

export type MfColumn = 'name' | 'city' | 'contact' | 'medicines' | 'status' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['city', 'contact', 'medicines', 'status'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<MfKey>, 't' | 'lang'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // phone: the cards' layout, one card per manufacturer.
  phone: boolean;
}

export const statusBadge = (m: Manufacturer, t: I18n<MfKey>['t']) => (
  <StatusBadge
    status={m.status === 'active' ? 'passed' : 'skipped'}
    size="sm"
    label={t(m.status === 'active' ? 'mf.status.active' : 'mf.status.archived')}
  />
);

// columnsOf gives the list's columns (guidelines section 6, rule 1): the logo
// and name with the code under it lead, every column sorts, the "..." menu
// ends the row. On phones a card shows the name with "code · city" and the
// medicine count, and the "..." menu.
export function columnsOf({ t, lang, actions, hidden, phone }: ColumnsOptions): Column<Manufacturer, MfColumn>[] {
  const menu: Column<Manufacturer, MfColumn> = {
    key: 'actions',
    // The "..." column has no heading (the menu button names itself).
    header: '',
    cell: (m) => <RowMenu m={m} actions={actions} />,
    sortable: false,
    width: '3rem',
    card: 'badge',
  };
  if (phone) {
    return [
      {
        key: 'name',
        header: t('mf.col.name'),
        value: (m) => m.name,
        cell: (m) => (
          <NameCell
            picture={<MakerLogo name={m.name} size="md" />}
            name={m.name}
            strong
            mono={false}
            lines={[
              [m.code, cityOf(m.address)].filter(Boolean).join(' · '),
              t('mf.medicineCount', { n: number(m.medicineCount, lang) }),
            ]}
          />
        ),
        card: 'title',
      },
      { key: 'medicines', header: t('mf.col.medicines'), value: (m) => m.medicineCount, numeric: true, card: 'hidden' },
      menu,
    ];
  }
  const all: Column<Manufacturer, MfColumn>[] = [
    {
      key: 'name',
      header: t('mf.col.name'),
      value: (m) => m.name,
      cell: (m) => <NameCell picture={<MakerLogo name={m.name} />} name={m.name} lines={[m.code]} />,
    },
    { key: 'city', header: t('mf.col.city'), value: (m) => cityOf(m.address) },
    {
      key: 'contact',
      header: t('mf.col.contact'),
      value: (m) => m.phone,
      cell: (m) => <ContactCell m={m} none={t('mf.fact.none')} />,
    },
    {
      key: 'medicines',
      header: t('mf.col.medicines'),
      value: (m) => m.medicineCount,
      cell: (m) => number(m.medicineCount, lang),
      numeric: true,
    },
    { key: 'status', header: t('mf.col.status'), value: (m) => m.status, cell: (m) => statusBadge(m, t) },
    menu,
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}
