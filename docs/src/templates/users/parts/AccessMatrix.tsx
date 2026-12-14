import { Table } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { can, rights } from '../access';
import { type Role, roles } from '../data';
import type { UserKey } from '../messages';
import { RightMark } from './RightMark';

// The matrix's headings look like the open DataTable's: small, uppercase,
// muted.
const heading = {
  textStyle: 'xs',
  fontWeight: 'semibold',
  textTransform: 'uppercase',
  letterSpacing: 'wider',
  whiteSpace: 'nowrap',
} as const;

// AccessMatrix is the read-only table of what each role may do: a row per
// right, a column per role, a check or a dash in each cell. The person's
// own role column is tinted in the brand's soft colour, its heading in the
// brand colour. It scrolls sideways when the screen is narrow.
export function AccessMatrix({ role }: { role: Role }) {
  const { t } = useT<UserKey>();
  const mine = (r: Role) => r === role;
  return (
    <Table.ScrollArea borderWidth="1px" borderColor="border" rounded="lg" bg="surface" data-testid="access-matrix">
      <Table.Root size="sm" minW="lg" aria-label={t('user.access.label')} css={{ '& :is(td, th)': { borderColor: 'border' } }}>
        <Table.Header>
          <Table.Row bg="transparent">
            <Table.ColumnHeader {...heading} color="ink.muted" py="3">
              {t('user.access.right')}
            </Table.ColumnHeader>
            {roles.map((r) => (
              <Table.ColumnHeader
                key={r}
                {...heading}
                textAlign="center"
                color={mine(r) ? 'brand.fg' : 'ink.muted'}
                bg={mine(r) ? 'brand.subtle' : undefined}
                aria-current={mine(r) ? 'true' : undefined}
                data-testid={`matrix-role-${r}`}
              >
                {t(`user.role.${r}`)}
              </Table.ColumnHeader>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rights.map((right) => (
            <Table.Row key={right} bg="transparent">
              <Table.Cell color="ink" py="2.5">
                {t(`user.right.${right}`)}
              </Table.Cell>
              {roles.map((r) => (
                <Table.Cell key={r} textAlign="center" bg={mine(r) ? 'brand.subtle' : undefined}>
                  <RightMark yes={can(r, right)} />
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  );
}
