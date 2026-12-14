import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import {
  firstErrorSection,
  type FormPageLayout,
  type FormPageSection,
  orderSections,
  pickActive,
  removeSection,
  upsertSection,
} from './logic';

// useSections is FormPage.Root's list of sections: each Section registers
// itself (so Nav needs no props), the scroll-spy that follows the section in
// view (IntersectionObserver), going to a section from the list, and going
// to the first section with errors after a save that returned false.

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// A click in the list scrolls smoothly; the spy waits this long, so the
// sections passed on the way do not light up.
const SPY_PAUSE_MS = 900;

export function useSections(layout: FormPageLayout, root: RefObject<HTMLElement | null>) {
  const [sections, setSections] = useState<readonly FormPageSection[]>([]);
  const [active, setActive] = useState<string | undefined>(undefined);
  const elements = useRef(new Map<string, HTMLElement>());
  const latest = useRef(sections);
  latest.current = sections;
  const pausedUntil = useRef(0);

  const before = useCallback((a: string, b: string) => {
    const x = elements.current.get(a);
    const y = elements.current.get(b);
    return !!x && !!y && (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  }, []);

  const register = useCallback(
    (section: FormPageSection, el: HTMLElement | null) => {
      if (el) elements.current.set(section.id, el);
      setSections((list) => orderSections(upsertSection(list, section), before));
    },
    [before],
  );

  const unregister = useCallback((id: string) => {
    elements.current.delete(id);
    setSections((list) => removeSection(list, id));
  }, []);

  // goTo scrolls to a section and moves the focus into it: to its first
  // field with an error when toError, else to its title.
  const goTo = useCallback((id: string, toError = false) => {
    const el = elements.current.get(id);
    if (!el) return;
    pausedUntil.current = Date.now() + SPY_PAUSE_MS;
    setActive(id);
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    const field = toError ? el.querySelector<HTMLElement>('[aria-invalid="true"]') : null;
    (field ?? el.querySelector<HTMLElement>('[data-section-title]'))?.focus({ preventScroll: true });
  }, []);

  // focusFirstError goes to the first section with errors; false when none has any.
  const focusFirstError = useCallback(() => {
    const id = firstErrorSection(latest.current);
    if (id) goTo(id, true);
    return id !== undefined;
  }, [goTo]);

  const ids = sections.map((s) => s.id).join('\n');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !ids) return;
    const order = ids.split('\n');
    const visible = new Set<string>();
    const scroller = layout === 'phone' ? root.current : null;
    const atBottom = () => {
      const el = scroller ?? document.documentElement;
      const top = scroller ? scroller.scrollTop : scrollY;
      const height = scroller ? scroller.clientHeight : innerHeight;
      return top > 0 && top + height >= el.scrollHeight - 2;
    };
    const update = () => {
      if (Date.now() < pausedUntil.current) return;
      setActive((current) => pickActive(order, visible, current, atBottom()));
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.sectionId;
          if (!id) continue;
          if (e.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        update();
      },
      // The reading band: from 15% under the top of the screen to 45% from the top.
      { rootMargin: '-15% 0px -55% 0px' },
    );
    for (const id of order) {
      const el = elements.current.get(id);
      if (el) io.observe(el);
    }
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener('scroll', update, { passive: true });
    return () => {
      io.disconnect();
      target.removeEventListener('scroll', update);
    };
  }, [ids, layout, root]);

  return { sections, register, unregister, active: active ?? sections[0]?.id, goTo, focusFirstError };
}
