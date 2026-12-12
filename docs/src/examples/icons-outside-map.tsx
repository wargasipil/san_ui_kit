import { Button, HStack } from '@chakra-ui/react';
import { SanIcon, useT } from '@wargasipil/san-ui-kit';
import { KeyRoundIcon, SmartphoneIcon } from 'lucide-react';
import type { DemoKey } from '../demoMessages';

// A meaning the map does not have: any Lucide icon, imported from
// lucide-react, at Lucide's own stroke width (no strokeWidth, no fill).
export default function IconsOutsideMap() {
  const { t } = useT<DemoKey>();
  return (
    <HStack gap="2" wrap="wrap">
      <Button variant="outline" size="sm">
        <KeyRoundIcon />
        {t('demo.account.changePassword')}
      </Button>
      <Button variant="outline" size="sm">
        <SanIcon icon={SmartphoneIcon} size="inherit" />
        {t('demo.icons.devices')}
      </Button>
    </HStack>
  );
}
