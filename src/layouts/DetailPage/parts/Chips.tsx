import { chakra } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';
import { useDetail, useStyles } from '../context';
import { chipScrollLeft } from '../scroll';
import { TabCount } from './TabCount';

// Chips are the tabs on phones (rule 9): one row that scrolls sideways under
// the name, in the rail's order without the group headings, sticky under the
// top bar. The selected chip has the brand's soft fill and scrolls into view
// (also when a warning's link opens its tab).
export function Chips() {
  const styles = useStyles();
  const { tabs, value, select, texts, baseId } = useDetail();
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = row.current;
    const chip = el?.querySelector<HTMLElement>('[aria-current]');
    if (!el || !chip || el.clientWidth === 0) return;
    // The chip's place inside the row's scrolled content.
    const start = chip.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
    const left = chipScrollLeft({ start: el.scrollLeft, size: el.clientWidth }, { start, size: chip.offsetWidth });
    if (left === null) return;
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (typeof el.scrollTo === 'function') el.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
    else el.scrollLeft = left;
  }, [value]);

  return (
    <chakra.nav ref={row} css={styles.chips} aria-label={texts.text('sections')} data-testid="detail-chips">
      {tabs.map((tab) => (
        <chakra.button
          key={tab.value}
          type="button"
          id={`${baseId}-chip-${tab.value}`}
          css={styles.chip}
          aria-current={tab.value === value ? 'true' : undefined}
          onClick={() => select(tab.value)}
          data-testid={`chip-${tab.value}`}
        >
          {tab.label}
          <TabCount tab={tab} place="chip" />
        </chakra.button>
      ))}
    </chakra.nav>
  );
}
