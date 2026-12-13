// The roles of the shop and what each may use (guidelines section 5,
// "Detail pages", rule 8: what a role cannot use is hidden, not disabled).
export const roles = ['owner', 'admin', 'pharmacist', 'cashier'] as const;
export type Role = (typeof roles)[number];

export interface Allowed {
  edit: boolean;
  archive: boolean;
  makers: boolean;
}

export function allowedFor(role: Role): Allowed {
  const staff = role !== 'cashier';
  return { edit: staff, archive: staff, makers: staff };
}
