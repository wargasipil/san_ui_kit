import { HStack } from '@chakra-ui/react';
import { BackButton, notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function BackButtonBasic() {
  const { t } = useT<DemoKey>();
  return (
    <HStack gap="4">
      <BackButton onClick={() => notify(t('page.back'), 'info')} />
      <BackButton href="#/back-button" translations={{ label: t('demo.back.toRuns') }} />
    </HStack>
  );
}
