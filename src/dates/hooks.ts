import { useBreakpointValue } from '@chakra-ui/react';
import { useCallback, useRef, useState } from 'react';
import type { OpenedBy } from './parts/PickerField';

// Hooks the four pickers share.

// useIsPhone is true below the md breakpoint, where pickers open as a bottom sheet.
export function useIsPhone(): boolean {
  return useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
}

// useControllable keeps a value the app may control (value + onChange) or leave to the picker (defaultValue).
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: (v: T) => void,
): [T, (v: T) => void] {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = useCallback(
    (v: T) => {
      if (!controlled) setOwn(v);
      onChange(v);
    },
    [controlled, onChange],
  );
  return [controlled ? value : own, set];
}

export interface PickerOpen {
  open: boolean;
  // focusInside is true when the picker opened from its button or the keyboard.
  focusInside: boolean;
  show(by: OpenedBy): void;
  hide(): void;
}

// usePickerOpen keeps whether the popup or sheet is open, and how it was opened.
export function usePickerOpen(defaultOpen = false, onOpenChange?: (details: { open: boolean }) => void): PickerOpen {
  const [open, setOpen] = useState(defaultOpen);
  const by = useRef<OpenedBy>('button');
  const change = onOpenChange;
  return {
    open,
    focusInside: by.current !== 'input',
    show: (how) => {
      by.current = how;
      if (!open) change?.({ open: true });
      setOpen(true);
    },
    hide: () => {
      if (open) change?.({ open: false });
      setOpen(false);
    },
  };
}

// focusedDay finds the calendar day the keyboard is on, inside the popup or sheet with that id.
export function focusedDay(popupId: string): HTMLElement | null {
  const root = document.getElementById(popupId);
  return (
    root?.querySelector<HTMLElement>('[data-part="table-cell-trigger"][tabindex="0"]') ??
    root?.querySelector<HTMLElement>('[data-part="table-cell-trigger"]') ??
    null
  );
}

// focusedOption finds the chosen hour (or the first one) in the popup or sheet with that id.
export function focusedOption(popupId: string): HTMLElement | null {
  return document.getElementById(popupId)?.querySelector<HTMLElement>('[role="option"][tabindex="0"]') ?? null;
}
