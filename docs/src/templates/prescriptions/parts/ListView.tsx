import { Button, IconButton, Menu, Portal, useBreakpointValue } from '@chakra-ui/react';
import { AppShell, type Column, DataTable, EmptyState, icons, notify, PageHeader, QuickFilter, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon, FilterIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { columnsOf } from '../columns';
import { rxCounts, type RxQuick, rxQuicks, searchRx } from '../filter';
import type { RxPageKey } from '../messages';
import { phoneColumnsOf } from '../phoneColumns';
import { type Rx, rxStatus } from '../selling';
import { DoctorChips } from './DoctorChips';
import { PhoneFilters } from './PhoneFilters';
import type { RxActions } from './RxRowActions';

export interface ListViewProps {
  list: readonly Rx[];
  actions: RxActions;
  quick: RxQuick;
  onQuick(q: RxQuick): void;
  onAdd(): void;
}

// ListView is the Prescriptions page: the header with the solid New
// prescription, then the list's white card: search and Filter (by doctor)
// on the left, "..." on the right, the quick status chips (Active first, the
// list opens on it), the open table.
export function ListView({ list, actions, quick, onQuick, onAdd }: ListViewProps) {
  const { t, lang } = useT<RxPageKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [doctor, setDoctor] = useState<string | null>(null);
  const columns = useMemo<Column<Rx>[]>(
    () => (phone ? phoneColumnsOf({ t, lang }, actions) : columnsOf({ t, lang, actions })),
    [t, lang, actions, phone],
  );
  const byDoctor = useMemo(() => list.filter((r) => !doctor || r.doctor === doctor), [list, doctor]);
  const counts = rxCounts(byDoctor);
  const shown = useMemo(() => byDoctor.filter((r) => quick === 'all' || rxStatus(r) === quick), [byDoctor, quick]);
  const doctors = useMemo(() => [...new Set(list.map((r) => r.doctor))].sort(), [list]);
  const add = { value: 'add', label: t('rx.add'), icon: <icons.add />, onSelect: onAdd };
  const exportCsv = () => notify(t('rx.exported', { n: shown.length }), 'success');

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('rx.title')}</PageHeader.Title>
        <PageHeader.Description>{t('rx.description')}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={add} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<Rx>
        rows={shown}
        columns={columns}
        rowKey={(r) => r.no}
        search={searchRx}
        defaultSort={{ key: 'no', desc: true }}
        onRowClick={(r) => actions.open(r)}
        label={t('rx.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('rx.searchPlaceholder')} />
          <PhoneFilters doctors={doctors} doctor={doctor} onDoctor={setDoctor} onExport={exportCsv} />
          <Menu.Root positioning={{ placement: 'bottom-start' }}>
            <Menu.Trigger asChild>
              <Button size="sm" variant="outline" hideBelow="md" data-testid="filter">
                <FilterIcon />
                {t('rx.filter')}
                {doctor && ' · 1'}
              </Button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content minW="52">
                  <Menu.ItemGroup>
                    <Menu.ItemGroupLabel>{t('rx.filterDoctor')}</Menu.ItemGroupLabel>
                    <Menu.RadioItemGroup value={doctor ?? ''} onValueChange={({ value }) => setDoctor(value || null)}>
                      {['', ...doctors].map((d) => (
                        <Menu.RadioItem key={d} value={d}>
                          {d || t('rx.filterAny')}
                          <Menu.ItemIndicator />
                        </Menu.RadioItem>
                      ))}
                    </Menu.RadioItemGroup>
                  </Menu.ItemGroup>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
          <DataTable.Actions hideBelow="md">
            <Menu.Root positioning={{ placement: 'bottom-end' }}>
              <Menu.Trigger asChild>
                <IconButton size="sm" variant="outline" aria-label={t('rx.more')}>
                  <icons.more />
                </IconButton>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content>
                    <Menu.Item value="export" onSelect={exportCsv}>
                      <DownloadIcon />
                      {t('rx.export')}
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </DataTable.Actions>
        </DataTable.Toolbar>
        <DoctorChips doctor={doctor} onClear={() => setDoctor(null)} />
        <QuickFilter
          label={t('rx.quick')}
          value={quick}
          onValueChange={({ value }) => onQuick(value as RxQuick)}
          items={rxQuicks.map((q) => ({ value: q, label: t(`rx.status.${q}`), count: q === 'all' ? undefined : counts[q] }))}
        />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('rx.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('rx.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
