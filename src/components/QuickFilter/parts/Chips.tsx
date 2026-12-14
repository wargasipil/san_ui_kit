import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type KeyboardEvent, useRef } from 'react';
import { useT } from '../../../i18n/context';
import type { useSlotStyles } from '../../../theme/recipe';
import { type QuickFilterItem, quickCountText, quickMove } from '../logic';
import type { quickFilterRecipe } from '../QuickFilter.recipe';

export interface ChipsProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue' | 'onChange'> {
  items: readonly QuickFilterItem[];
  shown: string | undefined;
  label: string;
  onPick(value: string): void;
  styles: ReturnType<typeof useSlotStyles<typeof quickFilterRecipe>>;
}

// Chips is QuickFilter's row of chips (from md on, or everywhere with
// phone="chips"): a radio group where Tab reaches the selected chip and the
// arrow keys move the selection.
export function Chips({ items, shown, label, onPick, styles, css, ...rest }: ChipsProps) {
  const { lang } = useT();
  const chips = useRef(new Map<string, HTMLButtonElement>());

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = quickMove(
      items.map((i) => i.value),
      shown,
      e.key,
    );
    if (next === null) return;
    e.preventDefault();
    onPick(next);
    chips.current.get(next)?.focus();
  };

  return (
    <chakra.div
      role="radiogroup"
      aria-label={label}
      css={[styles.root, css]}
      onKeyDown={onKeyDown}
      data-testid="quick-filter"
      {...rest}
    >
      {items.map((item) => {
        const checked = item.value === shown;
        const count = quickCountText(item.count, lang);
        return (
          <chakra.button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            css={styles.chip}
            ref={(el: HTMLButtonElement | null) => {
              if (el) chips.current.set(item.value, el);
              else chips.current.delete(item.value);
            }}
            onClick={() => onPick(item.value)}
            data-testid={`quick-${item.value}`}
          >
            {item.label}
            {count && (
              <chakra.span css={styles.count} data-tone={item.tone ?? 'plain'}>
                {count}
              </chakra.span>
            )}
          </chakra.button>
        );
      })}
    </chakra.div>
  );
}
