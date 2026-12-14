import { useT } from '@wargasipil/san-ui-kit';
import { type Grain, grains } from '../figures';
import type { AnaKey } from '../messages';
import { Segmented } from './Segmented';

// GrainSwitch is Day / Week / Month: what one bar or row of the period stands for.
export function GrainSwitch({ grain, onGrain }: { grain: Grain; onGrain(g: Grain): void }) {
  const { t } = useT<AnaKey>();
  return (
    <Segmented
      label={t('ana.grain')}
      value={grain}
      items={grains.map((g) => ({ value: g, label: t(`ana.grain.${g}`) }))}
      onChange={onGrain}
      data-testid="grain"
    />
  );
}
