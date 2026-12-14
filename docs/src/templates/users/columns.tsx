import { chakra } from '@chakra-ui/react';
import type { Column, I18n } from '@wargasipil/san-ui-kit';
import type { User } from './data';
import type { UserKey } from './messages';
import { LastSeenCell } from './parts/LastSeenCell';
import { PersonCell } from './parts/PersonCell';
import { RoleBadge } from './parts/RoleBadge';
import { type RowActions, RowMenu } from './parts/RowMenu';
import { UserStatusBadge } from './parts/UserStatusBadge';
import { lastSeenKey } from './words';

export type UserColumn = 'name' | 'role' | 'branch' | 'last' | 'status' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['role', 'branch', 'last', 'status'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<UserKey>, 't'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // phone: the cards' layout, one card per user.
  phone: boolean;
}

// columnsOf gives the list's columns (guidelines section 6, rule 1): the
// initials and name with the email under it lead, then the role (a brand
// badge), the branch, the last sign-in (a green dot while the person is
// using the app), the status and the "...". On phones a card shows the name
// with the email, "role · branch" and the last sign-in under it, the status
// and the "...".
export function columnsOf({ t, actions, hidden, phone }: ColumnsOptions): Column<User, UserColumn>[] {
  const roleText = (u: User) => t(`user.role.${u.role}`);
  const branchText = (u: User) => t(`user.branch.${u.branch}`);
  const status: Column<User, UserColumn> = {
    key: 'status',
    header: t('user.col.status'),
    value: (u) => u.status,
    cell: (u) => <UserStatusBadge status={u.status} />,
    card: 'badge',
  };
  const menu: Column<User, UserColumn> = {
    key: 'actions',
    // The "..." column has no heading (the menu button names itself).
    header: '',
    cell: (u) => <RowMenu u={u} actions={actions} />,
    sortable: false,
    width: '3rem',
    card: 'badge',
  };
  if (phone) {
    return [
      {
        key: 'name',
        header: t('user.col.name'),
        value: (u) => u.name,
        cell: (u) => (
          <PersonCell u={u} size="md" lines={[u.email, `${roleText(u)} · ${branchText(u)}`, <LastSeenCell key="last" u={u} />]} />
        ),
        card: 'title',
      },
      { key: 'last', header: t('user.col.last'), value: lastSeenKey, card: 'hidden' },
      status,
      menu,
    ];
  }
  const all: Column<User, UserColumn>[] = [
    { key: 'name', header: t('user.col.name'), value: (u) => u.name, cell: (u) => <PersonCell u={u} lines={[u.email]} /> },
    { key: 'role', header: t('user.col.role'), value: roleText, cell: (u) => <RoleBadge role={u.role} /> },
    {
      key: 'branch',
      header: t('user.col.branch'),
      value: branchText,
      cell: (u) => <chakra.span whiteSpace="nowrap">{branchText(u)}</chakra.span>,
    },
    { key: 'last', header: t('user.col.last'), value: lastSeenKey, cell: (u) => <LastSeenCell u={u} />, descFirst: true },
    status,
    menu,
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}
