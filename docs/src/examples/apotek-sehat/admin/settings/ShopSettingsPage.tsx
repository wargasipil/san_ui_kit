import { AppShell, confirm, notify, PageHeader, SettingsPage, useT, useUnsavedGuard } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { analyticsHref, dashboardHref, exampleHref, exampleParam, settingsHref } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import type { BackupActions } from './backupColumns';
import type { Backup } from './data';
import { downloadBackup } from './download';
import type { SsetPageKey } from './messages';
import { BackupsSection } from './parts/BackupsSection';
import { BranchDialog } from './parts/BranchDialog';
import { BranchesSection } from './parts/BranchesSection';
import { GeneralSection } from './parts/GeneralSection';
import { PrintingSection } from './parts/PrintingSection';
import { RemoteSection } from './parts/RemoteSection';
import { UnitsSection } from './parts/UnitsSection';
import { UpdatesSection } from './parts/UpdatesSection';
import { backupTime } from './records';
import { sectionsOf } from './sections';
import { readSection, type SectionId } from './settings';
import { useShopSettings } from './useShopSettings';

// The pages of the menu this example links to; the others show a toast.
const links: Record<string, () => string> = {
  home: () => dashboardHref(),
  analytics: () => analyticsHref(),
  users: () => exampleHref('users', {}),
  warehouses: () => exampleHref('warehouses', {}),
};

// The shop's settings (System > Settings), for the owner and admins: the
// grouped section menu (phones: the list with each section's value), each
// section a stack of white cards, saved per page with the dark unsaved bar;
// leaving a section or the page with unsaved changes asks first. Backups
// ends with the danger card, whose Restore asks to type the shop's name.
// The open section sits in the URL (?section=backups).
export default function ShopSettingsPage() {
  const { t, lang } = useT<SsetPageKey>();
  const store = useShopSettings();
  const [section, setSection] = useState<SectionId | null>(() => readSection(exampleParam('section')));
  const [adding, setAdding] = useState(false);
  const guard = useUnsavedGuard(store.changes);
  const groups = useMemo(
    () => sectionsOf({ t, lang, saved: store.saved, branches: store.branches, backups: store.backups }),
    [t, lang, store.saved, store.branches, store.backups],
  );
  const shown: SectionId = section ?? 'general';

  const go = async (next: SectionId | null) => {
    if (!(await guard.ask())) return;
    store.discard();
    setSection(next);
    if (typeof history !== 'undefined') history.replaceState(null, '', settingsHref(next ?? undefined));
  };

  const leave = async (page: string) => {
    if (await guard.ask()) location.hash = links[page]();
  };

  const backups = useMemo<BackupActions>(
    () => ({
      download: (b: Backup) => notify(t('sset.bk.downloaded', { name: downloadBackup(b) }), 'success'),
      restore: (b: Backup) => {
        const time = backupTime(b.at, lang);
        void confirm({
          title: t('sset.bk.askTitle', { time }),
          description: t('sset.bk.askText'),
          destructive: true,
          confirmLabel: t('sset.bk.confirm'),
          confirmText: store.saved.appName,
          onConfirm: async () => {
            await new Promise((r) => setTimeout(r, 800));
            notify(t('sset.bk.restored', { time }), 'success');
          },
        });
      },
    }),
    [t, lang, store.saved.appName],
  );

  const backUp = async () => {
    const made = await store.backUp('Rina');
    notify(t('sset.bk.done'), 'success', backupTime(made.at, lang));
  };

  return (
    <ShopFrame page="settings" pages={Object.keys(links)} onNavigate={(p) => void leave(p)}>
      <AppShell.Page bottomBar={store.changes === 0}>
        <PageHeader.Root display={{ base: section ? 'none' : undefined, md: 'flex' }}>
          <PageHeader.Title>{t('sset.title')}</PageHeader.Title>
          <PageHeader.Description>{t('sset.description')}</PageHeader.Description>
        </PageHeader.Root>
        <SettingsPage.Root
          sections={groups}
          value={section}
          onValueChange={({ value }) => void go(readSection(value))}
          maxW={{ lg: '68rem' }}
        >
          {shown === 'general' && <GeneralSection store={store} />}
          {shown === 'branches' && <BranchesSection branches={store.branches} onAdd={() => setAdding(true)} />}
          {shown === 'units' && <UnitsSection store={store} />}
          {shown === 'printing' && <PrintingSection store={store} />}
          {shown === 'backups' && <BackupsSection store={store} actions={backups} onBackUp={backUp} />}
          {shown === 'remote' && <RemoteSection store={store} />}
          {shown === 'updates' && <UpdatesSection store={store} />}
          <SettingsPage.UnsavedBar
            count={store.changes}
            onDiscard={store.discard}
            onSave={async () => {
              if (await store.save()) notify(t('sset.saved'), 'success');
              else notify(t('sset.notSaved'), 'warning');
            }}
          />
        </SettingsPage.Root>
      </AppShell.Page>
      <BranchDialog
        open={adding}
        onOpenChange={(d) => setAdding(d.open)}
        branches={store.branches}
        onSave={(form) => {
          store.addBranch(form);
          notify(t('sset.br.added', { name: form.name.trim() }), 'success');
        }}
      />
    </ShopFrame>
  );
}
