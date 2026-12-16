import { Input } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { type CountLine, readCount } from '../count';
import { medicineOf } from '../data';
import type { StkKey } from '../messages';

export const SCAN_ID = 'count-scan';
export const inputId = (line: CountLine) => `count-${line.batch}-${line.sku}`;

export interface CountInputProps {
  line: CountLine;
  onCount(key: string, counted: number | null): void;
  // big is the phone's large field of the scanned item.
  big?: boolean;
}

// CountInput is the number counted on the shelf for one line: digits only,
// saved as it is typed; Enter goes back to the scan box for the next item.
export function CountInput({ line, onCount, big = false }: CountInputProps) {
  const { t } = useT<StkKey>();
  return (
    <Input
      id={inputId(line)}
      size={big ? 'xl' : 'sm'}
      w={big ? 'full' : '24'}
      h={big ? '16' : undefined}
      textAlign="right"
      fontWeight="semibold"
      textStyle={big ? '2xl' : undefined}
      inputMode="numeric"
      autoComplete="off"
      placeholder="—"
      value={line.counted === null ? '' : String(line.counted)}
      onChange={(e) => onCount(line.key, readCount(e.currentTarget.value))}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          document.getElementById(SCAN_ID)?.focus();
        }
      }}
      aria-label={t('stk.cnt.countOf', { name: medicineOf(line.sku).name, batch: line.batch })}
      data-testid={big ? 'count-big-input' : `count-input-${line.batch}`}
    />
  );
}
