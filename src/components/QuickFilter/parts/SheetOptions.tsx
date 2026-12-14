import { chakra } from '@chakra-ui/react';
import { type KeyboardEvent, type Ref, useRef, useState } from 'react';
import { icons } from '../../../icons';
import { useT } from '../../../i18n/context';
import type { useSlotStyles } from '../../../theme/recipe';
import { type QuickFilterItem, quickCountText, quickMove } from '../logic';
import type { quickFilterRecipe } from '../QuickFilter.recipe';

export interface SheetOptionsProps {
  items: readonly QuickFilterItem[];
  shown: string | undefined;
  label: string;
  onPick(value: string): void;
  styles: ReturnType<typeof useSlotStyles<typeof quickFilterRecipe>>;
  ref?: Ref<HTMLDivElement>;
}

// SheetOptions is the list inside the phone's status sheet: one 44 px row per
// item (label, count, a check on the current one). It is a radio group: Tab
// reaches the current row, the arrow keys (and Home / End) move between rows,
// Enter, Space or a tap picks one.
export function SheetOptions({ items, shown, label, onPick, styles, ref }: SheetOptionsProps) {
  const { lang } = useT();
  const [focus, setFocus] = useState(shown);
  const rows = useRef(new Map<string, HTMLButtonElement>());

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = quickMove(
      items.map((i) => i.value),
      focus,
      e.key,
    );
    if (next === null) return;
    e.preventDefault();
    setFocus(next);
    rows.current.get(next)?.focus();
  };

  return (
    <chakra.div ref={ref} role="radiogroup" aria-label={label} css={styles.list} onKeyDown={onKeyDown}>
      {items.map((item) => {
        const checked = item.value === shown;
        const count = quickCountText(item.count, lang);
        return (
          <chakra.button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={item.value === focus ? 0 : -1}
            css={styles.row}
            ref={(el: HTMLButtonElement | null) => {
              if (el) rows.current.set(item.value, el);
              else rows.current.delete(item.value);
            }}
            onFocus={() => setFocus(item.value)}
            onClick={() => onPick(item.value)}
            data-testid={`quick-option-${item.value}`}
          >
            <chakra.span css={styles.rowLabel}>{item.label}</chakra.span>
            {count && ' '}
            {count && (
              <chakra.span css={styles.rowCount} data-tone={item.tone ?? 'plain'}>
                {count}
              </chakra.span>
            )}
            <chakra.span css={styles.rowCheck} data-off={checked ? undefined : ''} asChild>
              <icons.copied aria-hidden />
            </chakra.span>
          </chakra.button>
        );
      })}
    </chakra.div>
  );
}
