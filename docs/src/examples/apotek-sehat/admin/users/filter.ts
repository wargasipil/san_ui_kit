import type { Branch, Role, User, UserStatus } from './data';

// The list's filter (guidelines section 6, rule 1): role, branch and status.
// Several choices in one part show users that match any of them; the parts
// together show users that match all. A branch shows its own staff and the
// staff who work at every branch. Pure functions, unit-tested in the docs tests.

export type StatusFilter = 'all' | UserStatus;
export const statusFilters: readonly StatusFilter[] = ['all', 'active', 'inactive'];

// filterBranches are the branches the filter offers (every real branch).
export const filterBranches: readonly Exclude<Branch, 'all'>[] = ['melati', 'kenanga'];

export interface UserFilter {
  roles: Role[];
  branches: Exclude<Branch, 'all'>[];
  status: StatusFilter;
}

export const noFilter: UserFilter = { roles: [], branches: [], status: 'all' };

export function applyFilter(list: readonly User[], f: UserFilter): User[] {
  return list.filter(
    (u) =>
      (f.roles.length === 0 || f.roles.includes(u.role)) &&
      (f.branches.length === 0 || u.branch === 'all' || f.branches.includes(u.branch)) &&
      (f.status === 'all' || u.status === f.status),
  );
}

// filterCount is how many filters are on (the Filter button shows it).
export const filterCount = (f: UserFilter) =>
  (f.roles.length > 0 ? 1 : 0) + (f.branches.length > 0 ? 1 : 0) + (f.status !== 'all' ? 1 : 0);
