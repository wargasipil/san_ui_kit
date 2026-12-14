import { chakra } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';
import { useFormPage } from '../context';
import { NavLabel } from './NavLabel';

// NavChips is the section list on phones: one row of chips that scrolls
// sideways and stays under the form's top bar. The chip of the section in
// view is soft brand and scrolls into view; a section with errors is red
// with its count (as DetailPage's chips, rule 9).
export function NavChips() {
  const { sections, active, goTo, texts, styles } = useFormPage();
  const row = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    // Scroll the row sideways only: scrollIntoView would also move the page.
    const el = row.current;
    const chip = el?.querySelector<HTMLElement>('[aria-current]');
    if (!el || !chip) return;
    // The row is sticky, so it is the chip's offsetParent.
    const left = chip.offsetLeft;
    if (left < el.scrollLeft || left + chip.offsetWidth > el.scrollLeft + el.clientWidth) {
      el.scrollTo?.({ left: Math.max(0, left - 16) });
    }
  }, [active]);
  return (
    <chakra.nav ref={row} css={styles.chips} aria-label={texts.text('sections')} data-testid="form-page-nav">
      <chakra.ul css={styles.chipList}>
        {sections.map((s) => (
          <li key={s.id}>
            <chakra.button
              type="button"
              css={styles.chip}
              aria-current={s.id === active ? 'location' : undefined}
              data-errors={s.errors > 0 ? '' : undefined}
              onClick={() => goTo(s.id)}
              data-testid={`form-page-nav-${s.id}`}
            >
              <NavLabel section={s} short />
            </chakra.button>
          </li>
        ))}
      </chakra.ul>
    </chakra.nav>
  );
}
