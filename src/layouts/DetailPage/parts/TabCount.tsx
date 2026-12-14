import { chakra } from '@chakra-ui/react';
import { useT } from '../../../i18n/context';
import { useDetail, useStyles } from '../context';
import { countTone, type DetailTab, tabCountText } from '../tabs';

// TabCount is a tab's count on the right of the rail tab or the chip: gray,
// or amber when something inside needs action (a screen reader hears "4,
// needs action"), in the reader's number format (1.284 in Indonesian).
// `place` names its test id: tab-count-x or chip-count-x.
export function TabCount({ tab, place }: { tab: DetailTab; place: 'tab' | 'chip' }) {
  const styles = useStyles();
  const { texts } = useDetail();
  const { lang } = useT();
  const tone = countTone(tab);
  if (tone === null) return null;
  return (
    <chakra.span css={styles.count} data-tone={tone} data-testid={`${place}-count-${tab.value}`}>
      {tab.count !== undefined && tabCountText(tab.count, lang)}
      {tone === 'action' && <chakra.span srOnly>, {texts.text('needsAction')}</chakra.span>}
    </chakra.span>
  );
}
