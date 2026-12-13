import { Button, ButtonGroup } from '@chakra-ui/react';
import { useId } from 'react';
import type { Texts } from '../../../i18n/context';
import type { PeriodKind } from '../period';
import type { StatementTextName } from '../texts';

export const kindText = { day: 'kindDay', week: 'kindWeek', month: 'kindMonth', year: 'kindYear' } as const;

interface KindSwitchProps {
  kinds: readonly PeriodKind[];
  kind: PeriodKind;
  onChange(kind: PeriodKind): void;
  texts: Texts<StatementTextName>;
}

// KindSwitch chooses the kind of period (rule 4): Harian / Mingguan /
// Bulanan / Tahunan. The chosen one is filled in the brand's soft colour.
export function KindSwitch({ kinds, kind, onChange, texts }: KindSwitchProps) {
  const label = useId();
  return (
    <ButtonGroup size="sm" variant="outline" attached role="group" aria-labelledby={label} data-testid="statement-kind">
      <span id={label} hidden>
        {texts.text('period')}
      </span>
      {kinds.map((k) => (
        <Button
          key={k}
          aria-pressed={k === kind}
          colorPalette={k === kind ? 'brand' : 'gray'}
          variant={k === kind ? 'subtle' : 'outline'}
          onClick={() => onChange(k)}
          data-testid={`statement-kind-${k}`}
        >
          {texts.text(kindText[k])}
        </Button>
      ))}
    </ButtonGroup>
  );
}
