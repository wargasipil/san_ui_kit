import { filterRows, type SortState } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { exampleParam } from '../../shared/links';
import { today } from './data';
import { buckets, compare, type DailyKey, dailyValue, type Grain } from './figures';
import { type Period, quickPeriod } from './period';
import {
  productRows,
  productValue,
  type ProductKey,
  searchProduct,
  searchUser,
  sortedRows,
  userRows,
  type UserKey,
  userValue,
} from './rows';
import { defaultModes, type Mode, type View, viewOf } from './view';

// The page's state: the view, the period (the last 14 days at first), days /
// weeks / months, chart or table per view, the hidden columns, the sort and
// the search of each table, and the numbers worked out from them. The sorted
// and searched rows are what the phone cards and the CSV show.

export interface Sorts {
  daily: SortState<DailyKey> | null;
  products: SortState<ProductKey> | null;
  users: SortState<UserKey> | null;
}

const firstSorts: Sorts = {
  daily: { key: 'date', desc: false },
  products: { key: 'value', desc: true },
  users: { key: 'sales', desc: true },
};

export function useAnalytics() {
  const [view, setView] = useState<View>(() => viewOf(exampleParam('view')));
  const [period, setPeriod] = useState<Period>(() => quickPeriod('last14', today));
  const [grain, setGrain] = useState<Grain>('day');
  const [modes, setModes] = useState<Record<View, Mode>>(defaultModes);
  const [hidden, setHidden] = useState<Record<View, string[]>>({ daily: [], products: [], users: [] });
  const [sorts, setSorts] = useState<Sorts>(firstSorts);
  const [queries, setQueries] = useState<Record<View, string>>({ daily: '', products: '', users: '' });

  const compared = useMemo(() => compare(period), [period]);
  const days = useMemo(() => buckets(period, grain), [period, grain]);
  const products = useMemo(() => productRows(period), [period]);
  const users = useMemo(() => userRows(period), [period]);
  const shown = useMemo(
    () => ({
      daily: sortedRows(days, sorts.daily, dailyValue),
      products: sortedRows(filterRows(products, queries.products, searchProduct), sorts.products, productValue),
      users: sortedRows(filterRows(users, queries.users, searchUser), sorts.users, userValue),
    }),
    [days, products, users, sorts, queries],
  );

  return {
    view,
    setView,
    period,
    setPeriod,
    grain,
    setGrain,
    mode: modes[view],
    setMode: (m: Mode) => setModes((all) => ({ ...all, [view]: m })),
    hidden: hidden[view],
    setHidden: (keys: string[]) => setHidden((all) => ({ ...all, [view]: keys })),
    sorts,
    setSort: <V extends View>(v: V, s: Sorts[V]) => setSorts((all) => ({ ...all, [v]: s })),
    queries,
    setQuery: (v: View, q: string) => setQueries((all) => ({ ...all, [v]: q })),
    compared,
    days,
    products,
    users,
    shown,
  };
}

export type AnalyticsState = ReturnType<typeof useAnalytics>;
