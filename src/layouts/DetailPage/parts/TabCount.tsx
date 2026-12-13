import { chakra } from '@chakra-ui/react';
import { useDetail, useStyles } from '../context';
import { countTone, type DetailTab } from '../tabs';

// TabCount is a tab's count on the right of the rail tab or the chip: gray,
// or amber when something inside needs action (a screen reader hears "4,
// needs action"). `place` names its test id: tab-count-x or chip-count-x.
export function TabCount({ tab, place }: { tab: DetailTab; place: 'tab' | 'chip' }) {
  const styles = useStyles();
  const { texts } = useDetail();
  const tone = countTone(tab);
  if (tone === null) return null;
  return (
    <chakra.span css={styles.count} data-tone={tone} data-testid={`${place}-count-${tab.value}`}>
      {tab.count}
      {tone === 'action' && <chakra.span srOnly>, {texts.text('needsAction')}</chakra.span>}
    </chakra.span>
  );
}
