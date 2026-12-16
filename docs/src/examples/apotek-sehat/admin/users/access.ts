import type { Role, User } from './data';

// What each role may do (the read-only access matrix of a user's "Role &
// access" tab) and the rules on accounts that follow from it. A user's
// rights follow their role: an app keeps this table on its server and
// checks it on every request; the screens only hide what a role cannot use.

export const rights = ['sell', 'discount', 'costPrice', 'editMedicine', 'receivePO', 'finance', 'manageUsers'] as const;
export type Right = (typeof rights)[number];

const allowed: Record<Role, readonly Right[]> = {
  owner: rights,
  admin: ['sell', 'discount', 'costPrice', 'editMedicine', 'receivePO'],
  pharmacist: ['sell', 'discount', 'receivePO'],
  cashier: ['sell'],
};

// can says whether a role has a right.
export const can = (role: Role, right: Right) => allowed[role].includes(right);

// rightsOf lists a role's rights, in the matrix's order.
export const rightsOf = (role: Role) => rights.filter((r) => can(role, r));

// newRoles are the roles the Add / Edit dialog offers: the shop has one
// owner, made with the shop; ownership moves in the shop's settings.
export const newRoles: readonly Role[] = ['admin', 'pharmacist', 'cashier'];

// canDeactivate: an active account that is not the owner's (the shop would
// be left without anyone who can manage users).
export const canDeactivate = (u: Pick<User, 'role' | 'status'>) => u.role !== 'owner' && u.status === 'active';

// canActivate: a deactivated account comes back with its role and branch.
export const canActivate = (u: Pick<User, 'status'>) => u.status === 'inactive';
