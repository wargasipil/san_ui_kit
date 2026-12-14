import { Button, chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { BusyButton } from '../../../components/BusyButton';
import { notify } from '../../../components/Toast';
import { useTexts } from '../../../i18n/context';
import { icons } from '../../../icons';
import { useBusyAction } from '../../../loading';
import { useSettingsState, useSettingsStyles } from '../context';
import { type SettingsPageTranslations, settingsPageTexts } from '../texts';

export interface SettingsPageUnsavedBarProps extends HTMLChakraProps<'div'> {
  // count is the number of unsaved changes (countChanges); the bar shows
  // only while it is above 0.
  count: number;
  // onDiscard puts every setting back as saved.
  onDiscard(): void;
  // onSave saves the page. A promise keeps Save busy (a spinner only) and
  // Discard locked until it ends; a rejection shows an error toast with
  // "Try again". Validation answers show next to their fields instead.
  onSave(): void | Promise<void>;
  translations?: SettingsPageTranslations;
}

// UnsavedBar is the page's save bar: settings are saved per page, not per
// field. A dark bar with "2 unsaved changes" on the left, Discard and the
// solid Save on the right. From `md` on it ends the section's cards and
// sticks to the bottom while they scroll; on phones it is the page's bottom
// bar ("1 change", Discard, Save): give the page AppShell.Page
// bottomBar={count === 0} so the kit's bottom bar hides while it shows.
export function SettingsPageUnsavedBar({
  count,
  onDiscard,
  onSave,
  translations,
  css,
  ...rest
}: SettingsPageUnsavedBarProps) {
  const styles = useSettingsStyles();
  const page = useSettingsState();
  const own = useTexts(settingsPageTexts, translations);
  const texts = translations || !page ? own : page.texts;
  const action = useBusyAction(onSave);
  const busy = action.busy;

  const save = async () => {
    const result = await action.run();
    if (result.status === 'failed') {
      notify.failed({ title: texts.text('saveFailed'), error: result.error, onRetry: () => void save() });
    }
  };

  if (count <= 0 && !busy) return null;
  return (
    <>
      <chakra.div css={styles.barSpacer} aria-hidden="true" />
      <chakra.div css={[styles.bar, css]} role="region" aria-label={texts.count('unsaved', count)} data-testid="settings-unsaved-bar" {...rest}>
        <chakra.span css={styles.barText} role="status">
          <chakra.span css={styles.barLong}>{texts.count('unsaved', count)}</chakra.span>
          <chakra.span css={styles.barShort}>{texts.count('unsavedShort', count)}</chakra.span>
        </chakra.span>
        <chakra.div css={styles.barActions}>
          <Button variant="outline" css={styles.barDiscard} disabled={busy} onClick={onDiscard} data-testid="settings-discard">
            {texts.text('discard')}
          </Button>
          <BusyButton
            css={styles.barSave}
            busy={busy}
            busyLabel={texts.text('saving')}
            onClick={() => void save()}
            data-testid="settings-save"
          >
            <icons.copied aria-hidden="true" />
            {texts.text('save')}
          </BusyButton>
        </chakra.div>
      </chakra.div>
    </>
  );
}
