import { chakra } from '@chakra-ui/react';
import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react';
import { quickMove } from '../../../components/QuickFilter/logic';
import { icons } from '../../../icons';
import { useDataTable } from '../context';

export interface SheetChoiceOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface SheetChoiceProps {
  options: readonly SheetChoiceOption[];
  value: string | undefined;
  onChange(value: string): void;
  // label names the group for screen readers.
  label: string;
  // look: 'rows' (44 px rows with a check on the chosen one) or 'segment'
  // (equal halves side by side, the chosen one raised).
  look?: 'rows' | 'segment';
  testIdPrefix: string;
}

// SheetChoice is a pick-one list inside DataTable.FilterSheet (the sort
// column, the sort order). It is a radio group: Tab reaches the chosen
// option, the arrow keys (and Home / End) choose the next one, and a change
// applies at once.
export function SheetChoice({ options, value, onChange, label, look = 'rows', testIdPrefix }: SheetChoiceProps) {
  const { styles } = useDataTable();
  const [focus, setFocus] = useState(value ?? options[0]?.value);
  const els = useRef(new Map<string, HTMLButtonElement>());
  const tabStop = options.some((o) => o.value === value) ? value : focus;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = quickMove(
      options.map((o) => o.value),
      tabStop,
      e.key,
    );
    if (next === null) return;
    e.preventDefault();
    setFocus(next);
    onChange(next);
    els.current.get(next)?.focus();
  };

  return (
    <chakra.div
      role="radiogroup"
      aria-label={label}
      css={look === 'rows' ? styles.sheetOptions : styles.sheetSegment}
      onKeyDown={onKeyDown}
    >
      {options.map((o) => {
        const checked = o.value === value;
        return (
          <chakra.button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={o.value === tabStop ? 0 : -1}
            css={look === 'rows' ? styles.sheetOption : undefined}
            ref={(el: HTMLButtonElement | null) => {
              if (el) els.current.set(o.value, el);
              else els.current.delete(o.value);
            }}
            onClick={() => onChange(o.value)}
            data-testid={`${testIdPrefix}-${o.value}`}
          >
            {o.icon}
            {look === 'rows' ? <chakra.span css={styles.sheetOptionLabel}>{o.label}</chakra.span> : o.label}
            {look === 'rows' && (
              <chakra.span css={styles.sheetOptionCheck} data-off={checked ? undefined : ''} asChild>
                <icons.copied aria-hidden />
              </chakra.span>
            )}
          </chakra.button>
        );
      })}
    </chakra.div>
  );
}
