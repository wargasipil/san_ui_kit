import { chakra, Dialog, IconButton } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import { useImportUi } from '../context';

export interface ImportPhoneBarProps {
  title: ReactNode;
  // back: the arrow goes back a step (the check step); otherwise it closes.
  back: boolean;
  busy: boolean;
  // onPress goes back a step or closes, as `back` says.
  onPress(): void;
}

// PhoneBar is the top bar of the full-screen import on phones: the back
// arrow and the title. On the check step the arrow goes back to the file;
// on the others it closes the window (nothing is saved before Import). It
// is locked while the file is checked or the rows imported.
export function ImportPhoneBar({ title, back, busy, onPress }: ImportPhoneBarProps) {
  const { styles, texts } = useImportUi();
  return (
    <chakra.div css={styles.bar} data-testid="import-bar">
      <IconButton
        variant="ghost"
        size="md"
        minW="11"
        minH="11"
        disabled={busy}
        aria-label={texts.text(back ? 'back' : 'close')}
        onClick={onPress}
        data-testid="import-bar-back"
      >
        <icons.back />
      </IconButton>
      <Dialog.Title css={styles.barTitle}>{title}</Dialog.Title>
    </chakra.div>
  );
}
