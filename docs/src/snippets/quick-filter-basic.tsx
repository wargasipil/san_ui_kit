import { Box, Text } from '@chakra-ui/react';
import { QuickFilter, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

export default function QuickFilterBasic() {
  const { t } = useT<DemoKey>();
  const [status, setStatus] = useState('active');
  return (
    <Box>
      <QuickFilter
        label={t('demo.quick.label')}
        value={status}
        onValueChange={({ value }) => setStatus(value)}
        items={[
          { value: 'active', label: t('demo.quick.active'), count: 12 },
          { value: 'done', label: t('demo.quick.done'), count: 1284 },
          { value: 'expired', label: t('demo.quick.expired'), count: 9, tone: 'action' },
          { value: 'all', label: t('demo.quick.all') },
        ]}
      />
      <Text textStyle="sm" color="ink.muted">
        {t('demo.quick.shown', { value: status })}
      </Text>
    </Box>
  );
}
