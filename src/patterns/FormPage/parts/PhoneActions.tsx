import { chakra } from '@chakra-ui/react';
import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { useFormPage } from '../context';

export interface FormPagePhoneActionsProps {
  // summary is the summary line, above the buttons.
  summary?: ReactNode;
  // children are the buttons, one or two: the outline one first, Save last.
  children: ReactNode;
}

// The CSS variable the bar sets on its form (see styles/phone.ts).
const heightVar = '--san-form-bar-height';

// PhoneActions is the bottom bar of the full-screen form on phones
// (guidelines section 6, "Creating things", rule 4): stuck to the bottom,
// the summary line over one row of at most two buttons of equal width. It
// tells the form its height, so the form keeps that much room at its end.
export function PhoneActions({ summary, children }: FormPagePhoneActionsProps) {
  const { styles } = useFormPage();
  const el = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const bar = el.current;
    const form = bar?.closest('form');
    if (!bar || !form) return;
    const measure = () => form.style.setProperty(heightVar, `${bar.offsetHeight}px`);
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => {
      observer?.disconnect();
      form.style.removeProperty(heightVar);
    };
  }, []);
  return (
    <chakra.div ref={el} css={styles.actions} data-testid="form-page-actions">
      {summary}
      <chakra.div css={styles.actionsRow}>{children}</chakra.div>
    </chakra.div>
  );
}
