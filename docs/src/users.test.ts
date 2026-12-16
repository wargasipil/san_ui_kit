import { describe, expect, it } from 'vitest';
import { can, canActivate, canDeactivate, newRoles, rights, rightsOf } from './examples/apotek-sehat/admin/users/access';
import { activityOf, kindRight, monthSales, startActivity } from './examples/apotek-sehat/admin/users/activity';
import { now, roles, startSessions, startUsers, today, type User } from './examples/apotek-sehat/admin/users/data';
import { applyFilter, filterCount, noFilter } from './examples/apotek-sehat/admin/users/filter';
import { checkForm, emailTaken, isEmail, nextId, readForm, type UserForm, userOf } from './examples/apotek-sehat/admin/users/form';
import { messages } from './examples/apotek-sehat/admin/users/messages';
import { firstName, initialsOf, seenText } from './examples/apotek-sehat/admin/users/words';

// The logic of the Users example (docs/src/examples/apotek-sehat/admin/users): the access
// matrix, the activity that only uses rights the role has, the dialog's
// email checks, and the owner who cannot be deactivated.

const list = startUsers;
const byId = (id: string) => list.find((u) => u.id === id)!;
const form = (f: Partial<UserForm>): UserForm => ({
  name: 'Nadia Puspita',
  email: 'nadia@apoteksehat.example',
  role: 'cashier',
  branch: 'melati',
  invite: true,
  password: '',
  ...f,
});

describe('the access matrix', () => {
  it('has the seven rights and the four roles of the mockup, in order', () => {
    expect(rights).toEqual(['sell', 'discount', 'costPrice', 'editMedicine', 'receivePO', 'finance', 'manageUsers']);
    expect(roles).toEqual(['owner', 'admin', 'pharmacist', 'cashier']);
  });
  it('gives the owner every right and the cashier only selling', () => {
    expect(rightsOf('owner')).toEqual([...rights]);
    expect(rightsOf('cashier')).toEqual(['sell']);
  });
  it('gives the admin and the pharmacist the rights of the mockup', () => {
    expect(rightsOf('admin')).toEqual(['sell', 'discount', 'costPrice', 'editMedicine', 'receivePO']);
    expect(rightsOf('pharmacist')).toEqual(['sell', 'discount', 'receivePO']);
  });
  it('lets every role sell, and only the owner see the money and manage users', () => {
    for (const r of roles) expect(can(r, 'sell'), r).toBe(true);
    expect(roles.filter((r) => can(r, 'finance'))).toEqual(['owner']);
    expect(roles.filter((r) => can(r, 'manageUsers'))).toEqual(['owner']);
  });
  it('ranks the roles: each one has every right of the role after it', () => {
    for (let i = 0; i + 1 < roles.length; i++) {
      for (const right of rightsOf(roles[i + 1])) expect(can(roles[i], right), `${roles[i]} ${right}`).toBe(true);
    }
  });
});

describe('the owner and the account status', () => {
  it('has exactly one owner, active, for every branch', () => {
    const owners = list.filter((u) => u.role === 'owner');
    expect(owners).toHaveLength(1);
    expect(owners[0].status).toBe('active');
    expect(owners[0].branch).toBe('all');
  });
  it('never deactivates the owner', () => {
    expect(canDeactivate(byId('U-01'))).toBe(false);
    expect(canDeactivate({ role: 'owner', status: 'active' })).toBe(false);
  });
  it('deactivates other active accounts and activates inactive ones', () => {
    expect(canDeactivate(byId('U-02'))).toBe(true);
    expect(canDeactivate(byId('U-05'))).toBe(false);
    expect(canActivate(byId('U-05'))).toBe(true);
    expect(canActivate(byId('U-02'))).toBe(false);
  });
  it('offers no owner role in the dialog, and keeps the owner an owner on edit', () => {
    expect(newRoles).not.toContain('owner');
    const owner = byId('U-01');
    expect(userOf(form({ role: 'admin', branch: 'melati' }), owner)).toMatchObject({ role: 'owner', branch: 'all' });
  });
  it('lists the five people of the mockup, one of them inactive and one online', () => {
    expect(list).toHaveLength(5);
    expect(list.filter((u) => u.status === 'inactive').map((u) => u.id)).toEqual(['U-05']);
    expect(list.filter((u) => u.online).map((u) => u.id)).toEqual(['U-01']);
  });
  it('signs an inactive account in on no device', () => {
    for (const u of list.filter((x) => x.status === 'inactive')) expect(startSessions.filter((s) => s.user === u.id)).toEqual([]);
    expect(startSessions.filter((s) => s.current)).toHaveLength(1);
  });
});

describe('the activity', () => {
  it('only holds actions the person’s role may do (a cashier gives no discount)', () => {
    for (const a of startActivity) {
      const right = kindRight[a.kind];
      if (right) expect(can(byId(a.user).role, right), `${a.user} ${a.kind}`).toBe(true);
    }
    const cashierKinds = new Set(startActivity.filter((a) => byId(a.user).role === 'cashier').map((a) => a.kind));
    expect([...cashierKinds].sort()).toEqual(['sale', 'signIn']);
  });
  it('ends each person’s sign-ins at their last sign-in, and nothing after the clock', () => {
    for (const u of list) {
      const signIns = startActivity.filter((a) => a.user === u.id && a.kind === 'signIn');
      expect(signIns[0]?.at, u.id).toBe(u.lastSignIn);
    }
    expect(startActivity.every((a) => now >= a.at)).toBe(true);
  });
  it('is newest first, with unique ids, and the same on every run', () => {
    const ats = startActivity.map((a) => a.at);
    expect(ats).toEqual([...ats].sort().reverse());
    expect(new Set(startActivity.map((a) => a.id)).size).toBe(startActivity.length);
    expect(activityOf()).toEqual(startActivity);
  });
  it('sums a cashier’s sales of the month for the tile', () => {
    const sales = startActivity.filter((a) => a.user === 'U-02' && a.kind === 'sale' && a.at.startsWith('2026-12'));
    const m = monthSales(startActivity, 'U-02', today);
    expect(m.count).toBe(sales.length);
    expect(m.count).toBeGreaterThan(50);
    expect(m.total).toBe(sales.reduce((sum, a) => sum + a.amount!, 0));
  });
});

describe('the dialog', () => {
  it('reads an email in lower case', () => {
    const data = new FormData();
    data.set('name', ' Nadia ');
    data.set('email', 'Nadia@ApotekSehat.example');
    data.set('role', 'pharmacist');
    data.set('branch', 'kenanga');
    expect(readForm(data)).toEqual({ name: 'Nadia', email: 'nadia@apoteksehat.example', role: 'pharmacist', branch: 'kenanga', invite: false, password: '' });
  });
  it('wants a name and an email', () => {
    expect(checkForm(form({ name: '', email: '' }), list)).toEqual({
      name: { key: 'user.err.nameRequired' },
      email: { key: 'user.err.emailRequired' },
    });
  });
  it('checks the email’s form', () => {
    for (const ok of ['nadia@apoteksehat.example', 'a.b@shop.co.id']) expect(isEmail(ok), ok).toBe(true);
    for (const bad of ['nadia', 'nadia@', '@shop.com', 'nadia@shop', 'na dia@shop.com', 'nadia@shop..com'])
      expect(isEmail(bad), bad).toBe(false);
    expect(checkForm(form({ email: 'nadia@shop' }), list).email).toEqual({ key: 'user.err.emailFormat' });
  });
  it('refuses an email another account uses, in any case, but not the user’s own', () => {
    expect(emailTaken(list, 'TIKA@apoteksehat.example')).toBe(true);
    expect(checkForm(form({ email: 'tika@apoteksehat.example' }), list).email).toEqual({ key: 'user.err.emailTaken' });
    const tika = byId('U-02');
    expect(checkForm(form({ email: tika.email }), list, tika)).toEqual({});
  });
  it('wants a temporary password that meets the rules only without an invitation', () => {
    expect(checkForm(form({ invite: true }), list)).toEqual({});
    expect(checkForm(form({ invite: false }), list).password).toEqual({ key: 'user.err.passwordRequired' });
    expect(checkForm(form({ invite: false, password: 'rahasia' }), list).password).toEqual({ key: 'user.err.passwordRules' });
    expect(checkForm(form({ invite: false, password: 'Rahasia2026' }), list)).toEqual({});
    // Editing never asks for a password (it is reset from the menu).
    expect(checkForm(form({ invite: false }), list, byId('U-02'))).toEqual({});
  });
  it('gives a new user the next id', () => {
    expect(nextId(list)).toBe('U-06');
  });
});

describe('the list', () => {
  const ids = (us: readonly User[]) => us.map((u) => u.id);
  it('filters by role, branch (with the all-branch staff) and status', () => {
    expect(ids(applyFilter(list, { ...noFilter, roles: ['cashier'] }))).toEqual(['U-02', 'U-03']);
    expect(ids(applyFilter(list, { ...noFilter, branches: ['kenanga'] }))).toEqual(['U-01', 'U-04', 'U-05']);
    expect(ids(applyFilter(list, { ...noFilter, status: 'inactive' }))).toEqual(['U-05']);
    expect(ids(applyFilter(list, { roles: ['admin', 'owner'], branches: [], status: 'active' }))).toEqual(['U-01']);
    expect(filterCount({ roles: ['admin'], branches: ['melati'], status: 'active' })).toBe(3);
    expect(filterCount(noFilter)).toBe(0);
  });
  it('words names and times', () => {
    expect(initialsOf('apt. Sari Wijayanti')).toBe('SW');
    expect(initialsOf('Tika Maharani')).toBe('TM');
    expect(firstName('apt. Sari Wijayanti')).toBe('Sari');
    expect(seenText('2026-12-13T09:41', 'id')).toBe('13 Des 09:41');
    expect(seenText('2026-10-02T16:45', 'id')).toBe('2 Okt 2026');
  });
  it('has its texts in both languages', () => {
    expect(Object.keys(messages.id).sort()).toEqual(Object.keys(messages.en).sort());
    expect(messages.id['user.description']).toBe('Akun staf dan peran yang menentukan hak akses masing-masing · {n} orang');
  });
});
