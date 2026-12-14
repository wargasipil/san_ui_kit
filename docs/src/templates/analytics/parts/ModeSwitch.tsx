import { useT } from '@wargasipil/san-ui-kit';
import { ChartColumnIcon, Table2Icon } from 'lucide-react';
import type { AnaKey } from '../messages';
import type { Mode } from '../view';
import { Segmented } from './Segmented';

// ModeSwitch is Chart / Table.
export function ModeSwitch({ mode, onMode }: { mode: Mode; onMode(m: Mode): void }) {
  const { t } = useT<AnaKey>();
  return (
    <Segmented
      label={t('ana.mode')}
      value={mode}
      items={[
        { value: 'chart', label: t('ana.mode.chart'), icon: <ChartColumnIcon /> },
        { value: 'table', label: t('ana.mode.table'), icon: <Table2Icon /> },
      ]}
      onChange={onMode}
      data-testid="mode"
    />
  );
}
