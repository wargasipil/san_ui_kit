import { Button, chakra, Dialog } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import type { ImportStep } from '../logic';

export interface ImportFooterProps {
  step: ImportStep;
  busy: boolean;
  // main is the step's solid button (MainButton).
  main: ReactNode;
  // note is the muted line under the buttons of the check step.
  note?: ReactNode;
  onTemplate?(): void;
  // onErrorsDownload is set when the check has wrong rows.
  onErrorsDownload?(): void;
  onReportDownload?(): void;
  onBack(): void;
  onAgain(): void;
}

// Footer ends the dialog on desktop. Left, the step's outline download
// (template / wrong rows / report); right, the quiet way back (Cancel, Back)
// or "Import another file" (outline), then the solid main button. While the
// file is checked or the rows imported, every button but the busy one is locked.
export function ImportFooter(props: ImportFooterProps) {
  const { step, busy, main, note, onTemplate, onErrorsDownload, onReportDownload, onBack, onAgain } = props;
  const { styles, texts } = useImportUi();
  const download =
    step === 'pick'
      ? onTemplate && { label: texts.text('template'), run: onTemplate, id: 'import-template' }
      : step === 'check'
        ? onErrorsDownload && { label: texts.text('errorsDownload'), run: onErrorsDownload, id: 'import-errors-download' }
        : onReportDownload && { label: texts.text('report'), run: onReportDownload, id: 'import-report' };
  return (
    <Dialog.Footer css={styles.footer}>
      <chakra.div css={styles.footerRow}>
        {download && (
          <Button variant="outline" size="sm" disabled={busy} onClick={download.run} data-testid={download.id}>
            <icons.download />
            {download.label}
          </Button>
        )}
        <chakra.div css={styles.footerEnd}>
          {step === 'pick' && (
            <Dialog.ActionTrigger asChild>
              <Button variant="ghost" disabled={busy} data-testid="import-cancel">
                {texts.text('cancel')}
              </Button>
            </Dialog.ActionTrigger>
          )}
          {step === 'check' && (
            <Button variant="ghost" disabled={busy} onClick={onBack} data-testid="import-back">
              {texts.text('back')}
            </Button>
          )}
          {step === 'done' && (
            <Button variant="outline" onClick={onAgain} data-testid="import-again">
              {texts.text('again')}
            </Button>
          )}
          {main}
        </chakra.div>
      </chakra.div>
      {note && (
        <chakra.p css={styles.note} data-testid="import-note">
          {note}
        </chakra.p>
      )}
    </Dialog.Footer>
  );
}
