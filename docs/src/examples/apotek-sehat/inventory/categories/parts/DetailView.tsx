import { AppShell, DetailPage, SanIcon, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { FolderIcon, TagIcon } from 'lucide-react';
import { type MouseEvent, useMemo } from 'react';
import type { Category } from '../data';
import { type HeaderHandlers, headerActions, tabsOf } from '../detail';
import type { CatKey } from '../messages';
import { isGroup, medicinesOf, rowsOf, statsOf, subsOf } from '../tree';
import type { CategoryStore } from '../useCategories';
import { MedicinesPanel } from './MedicinesPanel';
import { SubsPanel } from './SubsPanel';
import { SummaryPanel } from './SummaryPanel';

export interface DetailViewProps {
  c: Category;
  store: CategoryStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  onOpen(id: string): void;
  onBack(): void;
}

// DetailView is one category's page (guidelines section 5, "Detail pages"):
// the header (a folder for a group, a tag for a sub-category, the name with
// "Prescription only" in amber when it needs one, "Sub-category of ..." or
// "Group · N sub-categories"; Edit solid, "..."), and the tabs: Summary,
// then Contents with the medicines and, on a group, its sub-categories.
export function DetailView({ c, store, tab, onTabChange, handlers, onOpen, onBack }: DetailViewProps) {
  const { t, n } = useT<CatKey>();
  const group = isGroup(c);
  const parent = store.list.find((p) => p.id === c.parent);
  const medicines = useMemo(() => medicinesOf(store.list, store.medicines, c.id), [store.list, store.medicines, c.id]);
  const subs = useMemo(() => subsOf(store.list, c.id), [store.list, c.id]);
  const subRows = useMemo(() => rowsOf(store.list, store.medicines).filter((r) => r.c.parent === c.id), [store.list, store.medicines, c.id]);
  const tabs = useMemo(() => tabsOf(t, { medicines: medicines.length, subs: group ? subs.length : null }), [t, medicines.length, group, subs.length]);
  const back = {
    label: t('cat.back'),
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => onTabChange(value)}>
        <DetailPage.Header
          back={back}
          media={<SanIcon icon={group ? FolderIcon : TagIcon} size="lg" color="brand.fg" />}
          title={c.name}
          status={c.rx ? <StatusBadge status="warning" label={t('cat.rx')} /> : undefined}
          subtitle={parent ? t('cat.subOf', { parent: parent.name }) : n('cat.groupLine', subs.length)}
          actions={headerActions(t, handlers)}
        />
        <DetailPage.Tabs>
          <SummaryPanel c={c} parent={parent} stats={statsOf(medicines)} onOpenParent={onOpen} />
          <MedicinesPanel c={c} medicines={medicines} subs={subs} />
          {group && (
            <SubsPanel group={c} subs={subRows} onOpen={(s) => onOpen(s.id)} onAddSub={() => handlers.addSub?.()} />
          )}
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
