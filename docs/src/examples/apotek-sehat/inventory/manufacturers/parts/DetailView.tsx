import { chakra } from '@chakra-ui/react';
import { AppShell, type DetailActions, type DetailTabTree, DetailPage, icons, type I18n, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArchiveRestoreIcon, LayoutGridIcon, PillIcon } from 'lucide-react';
import { type MouseEvent, useMemo, useState } from 'react';
import { statusBadge } from '../columns';
import { cityOf, initialsOf, type Manufacturer } from '../data';
import type { MfKey } from '../messages';
import { MedicinesPanel } from './MedicinesPanel';
import type { RowActions } from './RowMenu';
import { SummaryPanel } from './SummaryPanel';

type T = I18n<MfKey>['t'];

// The tabs (Detail pages rules 2 and 3): the summary, then the Products
// group with the medicines and their count.
const tabsOf = (t: T, m: Manufacturer): DetailTabTree => [
  { value: 'summary', label: t('mf.tab.summary'), icon: <LayoutGridIcon /> },
  {
    label: t('mf.tab.products'),
    tabs: [{ value: 'medicines', label: t('mf.tab.medicines'), icon: <PillIcon />, count: m.medicineCount }],
  },
];

// The header's actions (Detail pages rule 1): Edit is the solid main action;
// Archive sits in the "..." menu, red (it asks first); an archived
// manufacturer offers Restore there instead.
const actionsOf = (t: T, m: Manufacturer, a: RowActions): DetailActions => ({
  main: { value: 'edit', label: t('mf.edit'), icon: <icons.edit />, onSelect: () => a.edit(m) },
  more:
    m.status === 'active'
      ? [{ value: 'archive', label: t('mf.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: () => a.archive(m) }]
      : [{ value: 'restore', label: t('mf.row.restore'), icon: <ArchiveRestoreIcon />, onSelect: () => a.restore(m) }],
});

export interface DetailViewProps {
  m: Manufacturer;
  actions: RowActions;
  onBack(): void;
}

// DetailView is one manufacturer's page (guidelines section 5, "Detail
// pages"): the header across the top, the rail of tabs on the left (chips on
// phones), the tab's panel.
export function DetailView({ m, actions, onBack }: DetailViewProps) {
  const { t } = useT<MfKey>();
  const [tab, setTab] = useState('summary');
  const tabs = useMemo(() => tabsOf(t, m), [t, m]);
  const back = {
    label: t('mf.back'),
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => setTab(value)}>
        <DetailPage.Header
          back={back}
          media={
            <chakra.span fontWeight="bold" textStyle="lg">
              {initialsOf(m.name)}
            </chakra.span>
          }
          title={m.name}
          status={statusBadge(m, t)}
          subtitle={[m.code, cityOf(m.address)].filter(Boolean).join(' · ')}
          actions={actionsOf(t, m, actions)}
        />
        <DetailPage.Tabs>
          <SummaryPanel m={m} />
          <MedicinesPanel m={m} />
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
