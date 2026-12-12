import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

// TimeColumn is one column of the time picker: the hours (00-23) or the
// minutes (every step). It is a listbox; the keyboard moves with the arrow
// keys, Home and End, Page Up and Page Down (5 rows), and picks with Enter
// or Space. Left and Right go to the other column (onSideKey). The chosen
// value is scrolled into the middle of the column when it shows.

export interface TimeColumnProps {
  label: string;
  // optionLabel is the screen-reader name of a value ("Hour 20").
  optionLabel(value: number): string;
  options: readonly number[];
  value: number | null;
  onSelect(value: number): void;
  onSideKey?(side: 'left' | 'right'): void;
  testId: string;
  styles: Record<'column' | 'columnLabel' | 'columnList' | 'option', SystemStyleObject>;
  // listRef lets the other column move the keyboard into this one.
  listRef?: (el: HTMLDivElement | null) => void;
}

const two = (n: number) => String(n).padStart(2, '0');

export function TimeColumn({
  label,
  optionLabel,
  options,
  value,
  onSelect,
  onSideKey,
  testId,
  styles,
  listRef,
}: TimeColumnProps) {
  const id = useId();
  const list = useRef<HTMLDivElement | null>(null);
  const selectedIndex = value === null ? -1 : options.indexOf(value);
  const [active, setActive] = useState(Math.max(0, selectedIndex));

  // Follow the value when it changes from outside (typing, another column).
  useEffect(() => {
    if (selectedIndex >= 0) setActive(selectedIndex);
  }, [selectedIndex]);

  // Scroll the chosen value into the middle of the column (the page itself does not move).
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (box && el) box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2;
  }, [selectedIndex]);

  const focusOption = (index: number) => {
    const next = Math.min(options.length - 1, Math.max(0, index));
    setActive(next);
    const el = list.current?.querySelector<HTMLElement>(`[data-index="${next}"]`);
    el?.focus();
    el?.scrollIntoView?.({ block: 'nearest' });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1,
      PageDown: active + 5,
      PageUp: active - 5,
      Home: 0,
      End: options.length - 1,
    };
    if (event.key in moves) focusOption(moves[event.key]);
    else if (event.key === 'Enter' || event.key === ' ') onSelect(options[active]);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      onSideKey?.(event.key === 'ArrowLeft' ? 'left' : 'right');
    } else return;
    event.preventDefault();
  };

  return (
    <chakra.div css={styles.column} data-testid={testId}>
      <chakra.div id={`${id}-label`} css={styles.columnLabel}>
        {label}
      </chakra.div>
      <chakra.div
        ref={(el: HTMLDivElement | null) => {
          list.current = el;
          listRef?.(el);
        }}
        role="listbox"
        aria-labelledby={`${id}-label`}
        css={styles.columnList}
        onKeyDown={onKeyDown}
      >
        {options.map((n, i) => (
          <chakra.div
            key={n}
            role="option"
            aria-selected={n === value}
            aria-label={optionLabel(n)}
            data-index={i}
            tabIndex={i === active ? 0 : -1}
            css={styles.option}
            onClick={() => {
              setActive(i);
              onSelect(n);
            }}
          >
            {two(n)}
          </chakra.div>
        ))}
      </chakra.div>
    </chakra.div>
  );
}
