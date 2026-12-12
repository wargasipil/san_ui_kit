import { SimpleGrid } from '@chakra-ui/react';
import { Stat, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function StatGrid() {
  const { t } = useT<DemoKey>();
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="4">
      <Stat label={t('demo.stat.runsToday')} value="1,284" delta="+12.5%" trend="up" />
      {/* Fewer failures is good: goodWhen="down" paints the drop green. */}
      <Stat label={t('status.failed')} value="7" delta="-3" trend="down" goodWhen="down" />
      <Stat label={t('demo.stat.medianDuration')} value="1.42" unit="s" delta="0%" trend="flat" />
      <Stat
        label={t('demo.table.cost')}
        value="48.2"
        unit={t('demo.stat.millionIdr')}
        delta="+9%"
        trend="up"
        goodWhen="down"
        help={t('demo.stat.vsLastWeek')}
      />
    </SimpleGrid>
  );
}
