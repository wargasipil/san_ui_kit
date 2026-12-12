import { chakra, SegmentGroup } from '@chakra-ui/react';
import { useId } from 'react';
import { icons } from '../../../icons';
import { type Texts, useT } from '../../../i18n/context';
import { isLang } from '../../../i18n/translate';
import { langCode } from '../helpers';
import { useAccountStyles } from '../styles';
import type { AccountTextName } from '../types';

// LanguageSetting is the Language row of the Account page: ID / EN
// (SanProvider's language).
export function LanguageSetting({ texts }: { texts: Texts<AccountTextName> }) {
  const styles = useAccountStyles();
  const { lang, setLang } = useT();
  const id = useId();
  return (
    <chakra.div css={styles.row} data-testid="account-language">
      <chakra.span css={styles.rowIcon} aria-hidden>
        <icons.language />
      </chakra.span>
      <chakra.span css={styles.rowLabel} id={id}>
        {texts.text('language')}
      </chakra.span>
      <SegmentGroup.Root
        size="sm"
        css={styles.choice}
        value={lang}
        aria-labelledby={id}
        onValueChange={(e) => isLang(e.value) && setLang(e.value)}
      >
        <SegmentGroup.Indicator />
        <SegmentGroup.Items items={(['id', 'en'] as const).map((l) => ({ value: l, label: langCode(l) }))} />
      </SegmentGroup.Root>
    </chakra.div>
  );
}
