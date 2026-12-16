import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { Session, User } from './data';
import type { UserForm } from './form';
import type { UserKey } from './messages';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import type { RowActions } from './parts/RowMenu';
import { UserDialog } from './parts/UserDialog';
import { useUsers } from './useUsers';

// The staff accounts of a pharmacy (the sidebar's Users), in one example:
//   - the list (guidelines section 6, rule 1): search by name or email,
//     Filter (role, branch, status), the open table with the latest sign-in
//     first; no fast button on the rows;
//   - the detail page (section 5, "Detail pages"): Summary, Access with the
//     read-only matrix of what each role may do and the password & sessions,
//     History with the activity;
//   - the dialog Add / Edit user (section 6, "Creating things"). After
//     adding, the user's page opens.
// Rights follow the role: to change what someone may do, change their role.
// Deactivating asks first and signs the person out everywhere; the owner's
// account cannot be deactivated. An app has a route for the list and one per
// user (/users/U-02); here a state switches between them.
export default function UsersPage() {
  const { t, n } = useT<UserKey>();
  const store = useUsers();
  const [shown, setShown] = useState<string | null>(() => exampleParam('id'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [dialog, setDialog] = useState<{ open: boolean; editing?: string }>({ open: false });
  const current = shown === null ? undefined : store.list.find((u) => u.id === shown);
  const editing = store.list.find((u) => u.id === dialog.editing);

  const open = (id: string) => {
    setShown(id);
    setTab('summary');
  };

  const actions: RowActions = {
    open: (u) => open(u.id),
    edit: (u) => setDialog({ open: true, editing: u.id }),
    reset: async (u) => {
      const ok = await confirm({
        title: t('user.reset.title', { name: u.name }),
        description: t('user.reset.text', { email: u.email }),
        confirmLabel: t('user.reset.confirm'),
        onConfirm: store.resetPassword,
      });
      if (ok) notify(t('user.reset.sent', { email: u.email }), 'success');
    },
    deactivate: async (u) => {
      const ok = await confirm({
        title: t('user.deactivate.title', { name: u.name }),
        description: t('user.deactivate.text'),
        confirmLabel: t('user.deactivate.confirm'),
        destructive: true,
        onConfirm: () => store.setStatus(u.id, 'inactive'),
      });
      if (ok) notify(t('user.deactivated', { name: u.name }), 'success');
    },
    // Activating loses nothing, so it does not ask.
    activate: async (u) => {
      await store.setStatus(u.id, 'active');
      notify(t('user.activated', { name: u.name }), 'success', t('user.activatedHint'));
    },
  };

  const signOut = async (u: User, s: Session) => {
    const ok = await confirm({
      title: t('user.ses.confirmTitle', { name: u.name, device: s.device }),
      description: t('user.ses.confirmText'),
      confirmLabel: t('user.ses.signOut'),
      destructive: true,
      onConfirm: () => store.signOut([s.id]),
    });
    if (ok) notify(t('user.ses.done', { device: s.device }), 'success');
  };

  const signOutAll = async (u: User) => {
    const ids = store.sessions.filter((s) => s.user === u.id && !s.current).map((s) => s.id);
    const ok = await confirm({
      title: n('user.ses.allTitle', ids.length, { name: u.name }),
      description: t('user.ses.allText'),
      confirmLabel: t('user.ses.signOutAll'),
      destructive: true,
      onConfirm: () => store.signOut(ids),
    });
    if (ok) notify(n('user.ses.allDone', ids.length), 'success');
  };

  // save sends the dialog's form; a new user's page opens after it.
  const save = async (form: UserForm) => {
    if (editing) {
      const saved = await store.update(editing.id, form);
      notify(t('user.saved', { name: saved.name }), 'success');
      open(saved.id);
      return;
    }
    const saved = await store.add(form);
    notify(t('user.added', { name: saved.name }), 'success', form.invite ? t('user.invited', { email: saved.email }) : undefined);
    open(saved.id);
  };

  return (
    <ShopFrame page="users" pages={['users']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          u={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{
            reset: () => actions.reset(current),
            edit: () => actions.edit(current),
            deactivate: () => actions.deactivate(current),
            activate: () => actions.activate(current),
          }}
          onSignOut={(s) => signOut(current, s)}
          onSignOutAll={() => signOutAll(current)}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView list={store.list} actions={actions} onAdd={() => setDialog({ open: true })} />
      )}
      <UserDialog
        open={dialog.open}
        onOpenChange={({ open: o }) => setDialog((d) => ({ ...d, open: o }))}
        list={store.list}
        editing={editing}
        onSave={save}
      />
    </ShopFrame>
  );
}
