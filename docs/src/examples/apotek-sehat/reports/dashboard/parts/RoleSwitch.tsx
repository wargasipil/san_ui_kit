import { Button, ButtonGroup, chakra, HStack } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { type Role, roles } from '../data';
import type { SdKey } from '../messages';

export interface RoleSwitchProps {
  value: Role;
  onChange(role: Role): void;
}

// RoleSwitch is the example's own switch between the owner's and the
// cashier's dashboard (the link's ?role=). An app shows the signed-in
// person's dashboard and has no such switch.
export function RoleSwitch({ value, onChange }: RoleSwitchProps) {
  const { t } = useT<SdKey>();
  return (
    <HStack gap="2" mb="4" data-testid="role-switch">
      <chakra.span textStyle="xs" color="ink.muted">
        {t('sd.role.label')}
      </chakra.span>
      <ButtonGroup size="xs" attached variant="outline">
        {roles.map((r) => (
          <Button
            key={r}
            bg={r === value ? 'brand.subtle' : 'surface'}
            color={r === value ? 'brand.fg' : 'ink'}
            aria-pressed={r === value}
            onClick={() => onChange(r)}
            data-testid={`role-${r}`}
          >
            {t(`sd.role.${r}`)}
          </Button>
        ))}
      </ButtonGroup>
    </HStack>
  );
}
