import { chakra, Dialog } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useImportUi } from '../context';
import type { ImportStep } from '../logic';
import { ImportSteps } from './Steps';

export interface ImportHeaderProps {
  title: ReactNode;
  step: ImportStep;
  // fileName follows the title from the check step on (" · daftar-obat.xlsx").
  fileName?: string;
}

// Header is the top of the dialog on desktop: the title with the file's name
// muted after it, then the numbered steps.
export function ImportHeader({ title, step, fileName }: ImportHeaderProps) {
  const { styles } = useImportUi();
  return (
    <Dialog.Header css={styles.header}>
      <Dialog.Title css={styles.title}>
        {title}
        {fileName && <chakra.span css={styles.fileName}> · {fileName}</chakra.span>}
      </Dialog.Title>
      <ImportSteps step={step} />
    </Dialog.Header>
  );
}
