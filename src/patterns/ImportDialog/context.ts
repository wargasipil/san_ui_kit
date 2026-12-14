import type { SystemStyleObject } from '@chakra-ui/react';
import { createContext, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { ImportDialogTextName } from './texts';

// The shared state of ImportDialog's parts: its looks (the slot styles of
// `sanImportDialog`), its texts and whether it is the phone's full-screen
// layout. ImportDialog provides it; every part reads it with useImportUi.

export type ImportLayout = 'dialog' | 'sheet';

export interface ImportUi {
  styles: Record<string, SystemStyleObject>;
  texts: Texts<ImportDialogTextName>;
  sheet: boolean;
}

export const ImportUiContext = createContext<ImportUi | null>(null);

export function useImportUi(): ImportUi {
  const ui = useContext(ImportUiContext);
  if (!ui) throw new Error('ImportDialog parts must be used inside ImportDialog');
  return ui;
}
