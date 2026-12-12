import { Button, HStack, Stack } from '@chakra-ui/react';
import { StepBar, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// A three-step flow: the bar fills up to the current step.
export default function StepBarBasic() {
  const { t } = useT<DemoKey>();
  const [step, setStep] = useState(2);
  return (
    <Stack gap="4" maxW="sm">
      <StepBar count={3} value={step} />
      <HStack>
        <Button size="sm" variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
          {t('page.back')}
        </Button>
        <Button size="sm" variant="outline" disabled={step === 3} onClick={() => setStep(step + 1)}>
          {t('demo.step.next')}
        </Button>
      </HStack>
    </Stack>
  );
}
