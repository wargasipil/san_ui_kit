import { Flex } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { FinKey } from '../messages';
import { Choice } from './Choice';

export type Role = 'owner' | 'admin';
export type View = 'screen' | 'print';

interface ExampleBarProps {
  role: Role;
  onRole(role: Role): void;
  view: View;
  onView(view: View): void;
}

// ExampleBar holds the example's own controls, not part of the page: view
// the page as the owner or an admin (an admin has no Reopen), and switch to
// the paper copy that Download PDF prints. An app takes the role from the
// signed-in user.
export function ExampleBar({ role, onRole, view, onView }: ExampleBarProps) {
  const { t } = useT<FinKey>();
  return (
    <Flex align="center" gap="2" wrap="wrap" mb="4" data-testid="example-bar">
      <Choice
        label={t('fin.role.label')}
        options={[
          { value: 'owner', label: t('fin.role.owner') },
          { value: 'admin', label: t('fin.role.admin') },
        ]}
        value={role}
        onChange={onRole}
        testId="role"
      />
      <Choice
        label={t('fin.view.label')}
        options={[
          { value: 'screen', label: t('fin.view.screen') },
          { value: 'print', label: t('fin.view.print') },
        ]}
        value={view}
        onChange={onView}
        testId="view"
      />
    </Flex>
  );
}
