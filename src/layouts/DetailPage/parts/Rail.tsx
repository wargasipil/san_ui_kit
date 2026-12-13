import { chakra } from '@chakra-ui/react';
import { useDetail, useStyles } from '../context';
import { TabCount } from './TabCount';

// Rail is the tab list from `md` on (rules 2 and 3): grouped tabs under small
// uppercase headings, a thin line down the list, the selected tab's piece of
// the line in brand. It is a navigation of the page's sections: buttons with
// aria-current, since headings are not allowed inside an ARIA tablist.
export function Rail() {
  const styles = useStyles();
  const { sections, value, select, texts, baseId } = useDetail();
  return (
    <chakra.nav css={styles.rail} aria-label={texts.text('sections')} data-testid="detail-rail">
      {sections.map((s, i) => {
        const headingId = `${baseId}-group-${i}`;
        return (
          <chakra.div key={s.heading ?? `top-${i}`} css={styles.railSection}>
            {s.heading && (
              <chakra.div id={headingId} css={styles.railHeading}>
                {s.heading}
              </chakra.div>
            )}
            <chakra.ul css={styles.railList} aria-labelledby={s.heading ? headingId : undefined}>
              {s.tabs.map((tab) => (
                <li key={tab.value}>
                  <chakra.button
                    type="button"
                    id={`${baseId}-tab-${tab.value}`}
                    css={styles.railTab}
                    aria-current={tab.value === value ? 'true' : undefined}
                    aria-controls={tab.value === value ? `${baseId}-panel` : undefined}
                    onClick={() => select(tab.value)}
                    data-testid={`tab-${tab.value}`}
                  >
                    {tab.icon}
                    <chakra.span css={styles.tabLabel}>{tab.label}</chakra.span>
                    <TabCount tab={tab} place="tab" />
                  </chakra.button>
                </li>
              ))}
            </chakra.ul>
          </chakra.div>
        );
      })}
    </chakra.nav>
  );
}
