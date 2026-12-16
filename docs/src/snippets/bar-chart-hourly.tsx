import { Button, Stack } from '@chakra-ui/react';
import { BarChart, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Sales per hour of a shift; the switch shows the skeleton bars.
const hours = ['09', '10', '11', '12', '13', '14', '15'];
const today = [210_000, 340_000, 300_000, 420_000, 510_000, 400_000, 520_000];
const before = [260_000, 300_000, 320_000, 350_000, 380_000, 380_000, 420_000];

export default function BarChartHourly() {
  const { t } = useT<DemoKey>();
  const [loading, setLoading] = useState(false);
  const data = hours.map((label, i) => ({ label, value: today[i], compare: before[i] }));
  return (
    <Stack gap="3" w="full">
      <Button size="sm" variant="outline" alignSelf="flex-start" aria-pressed={loading} onClick={() => setLoading(!loading)}>
        {t('demo.chart.loading')}
      </Button>
      <BarChart label={t('demo.chart.hourly')} data={data} highlight={6} height={120} loading={loading} />
    </Stack>
  );
}
