import { chakra } from '@chakra-ui/react';
import { type Column, DataTable, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import type { Rec } from '../data';
import { codeFields, type ImportKind, kindSpecs, numberFields } from '../kinds';
import type { ImpKey } from '../messages';
import { cellText } from '../texts';

export interface RecordListProps {
  kind: ImportKind;
  records: readonly Rec[];
}

// RecordList shows the shop's records of one kind, the ones the last import
// added first, each marked New or Updated. On phones: cards.
export function RecordList({ kind, records }: RecordListProps) {
  const { t, lang } = useT<ImpKey>();
  const columns = useMemo<Column<Rec>[]>(() => {
    const shown = kindSpecs[kind].shown.map(
      (id): Column<Rec> => ({
        key: id,
        header: t(`imp.col.${id}` as ImpKey),
        value: (r) => (numberFields.includes(id) ? Number((r.values[id] ?? '').replace(/[.,]/g, '')) : (r.values[id] ?? '')),
        cell: (r) => (
          <chakra.span fontFamily={codeFields.includes(id) ? 'mono' : undefined}>{cellText(id, r.values[id], lang)}</chakra.span>
        ),
        numeric: numberFields.includes(id),
        card: id === 'name' ? 'title' : 'meta',
        sortable: false,
      }),
    );
    const mark: Column<Rec> = {
      key: 'mark',
      header: t('imp.col.mark'),
      cell: (r) =>
        r.mark ? (
          <StatusBadge status={r.mark === 'new' ? 'passed' : 'info'} label={t(`imp.mark.${r.mark}` as ImpKey)} />
        ) : null,
      card: 'badge',
      sortable: false,
    };
    return [...shown, mark];
  }, [kind, t, lang]);

  return (
    <DataTable.Root<Rec>
      rows={records}
      columns={columns}
      rowKey={(r) => kindSpecs[kind].key.map((k) => r.values[k] ?? '').join('|')}
      label={t(`imp.kind.${kind}` as ImpKey)}
      pageSize={10}
    >
      <DataTable.Table />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}
