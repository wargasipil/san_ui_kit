import { Button, ButtonGroup, Flex, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ProductKey } from '../messages';
import { type Role, roles } from '../roles';

interface RoleSwitchProps {
  role: Role;
  onChange(role: Role): void;
}

// RoleSwitch is the example's own control, not part of the page: it shows
// the page as each role sees it (a cashier sees no Edit, no "..." menu and
// no Manufacturers tab). An app takes the role from the signed-in user.
export function RoleSwitch({ role, onChange }: RoleSwitchProps) {
  const { t } = useT<ProductKey>();
  return (
    <Flex align="center" gap="2" wrap="wrap" mb="4" data-testid="role-switch">
      <Text textStyle="xs" color="ink.muted" id="role-switch-label">
        {t('product.role.label')}
      </Text>
      <ButtonGroup size="xs" variant="outline" attached role="group" aria-labelledby="role-switch-label">
        {roles.map((r) => (
          <Button
            key={r}
            aria-pressed={r === role}
            colorPalette={r === role ? 'brand' : 'gray'}
            variant={r === role ? 'subtle' : 'outline'}
            onClick={() => onChange(r)}
            data-testid={`role-${r}`}
          >
            {t(`product.role.${r}`)}
          </Button>
        ))}
      </ButtonGroup>
    </Flex>
  );
}
