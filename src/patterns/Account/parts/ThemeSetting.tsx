import { chakra, SegmentGroup } from '@chakra-ui/react';
import { useId } from 'react';
import { icons } from '../../../icons';
import { type Texts } from '../../../i18n/context';
import { isColorModeSetting } from '../../../theme/colorMode';
import { useColorMode } from '../../../theme/colorModeContext';
import { useAccountStyles } from '../styles';
import type { AccountTextName } from '../types';

// ThemeSetting is the Theme row of the Account page: its label, then a
// full-width segmented control Light / Dark / System (SanProvider's mode).
export function ThemeSetting({ texts }: { texts: Texts<AccountTextName> }) {
  const styles = useAccountStyles();
  const { setting, setColorMode } = useColorMode();
  const id = useId();
  const items = [
    { value: 'light', icon: <icons.themeLight aria-hidden />, label: texts.text('light') },
    { value: 'dark', icon: <icons.themeDark aria-hidden />, label: texts.text('dark') },
    { value: 'system', icon: <icons.themeSystem aria-hidden />, label: texts.text('system') },
  ];
  return (
    <chakra.div css={styles.row} data-testid="account-theme">
      <chakra.span css={styles.rowIcon} aria-hidden>
        <icons.themeLight />
      </chakra.span>
      <chakra.span css={styles.rowLabel} id={id}>
        {texts.text('theme')}
      </chakra.span>
      <SegmentGroup.Root
        size="sm"
        css={[styles.segment, styles.choice]}
        value={setting}
        aria-labelledby={id}
        onValueChange={(e) => isColorModeSetting(e.value) && setColorMode(e.value)}
      >
        <SegmentGroup.Indicator />
        <SegmentGroup.Items
          items={items.map((i) => ({
            value: i.value,
            label: (
              <>
                {i.icon}
                {i.label}
              </>
            ),
          }))}
        />
      </SegmentGroup.Root>
    </chakra.div>
  );
}
