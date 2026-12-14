import { BusyButton } from '../../../components/BusyButton';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import type { ImportStep } from '../logic';
import type { ImportDialogAction } from '../types';

export interface ImportMainButtonProps {
  step: ImportStep;
  // canNext: a file is picked (Continue); count: the rows Import saves.
  canNext: boolean;
  count: number;
  // runLabel is "Import 48 medicines".
  runLabel: string;
  reading: boolean;
  importing: boolean;
  busy: boolean;
  doneAction?: ImportDialogAction;
  onNext(): void;
  onRun(): void;
  onClose(): void;
  size?: 'md' | 'lg';
}

// MainButton is the step's one solid button: Continue (busy while the app
// checks the file), "Import 48 medicines" (busy while it imports), then the
// app's done action ("View medicines", or Done, which closes). The desktop
// footer and the phone's bottom bar both show it.
export function ImportMainButton(props: ImportMainButtonProps) {
  const { step, canNext, count, runLabel, reading, importing, busy, doneAction, onNext, onRun, onClose, size } = props;
  const { texts } = useImportUi();
  if (step === 'pick') {
    return (
      <BusyButton
        colorPalette="brand"
        size={size}
        busy={reading}
        disabled={!canNext || busy}
        busyLabel={texts.text('reading')}
        onClick={onNext}
        data-testid="import-next"
      >
        {texts.text('next')}
      </BusyButton>
    );
  }
  if (step === 'check') {
    return (
      <BusyButton
        colorPalette="brand"
        size={size}
        busy={importing}
        disabled={count === 0 || busy}
        busyLabel={texts.text('running')}
        onClick={onRun}
        data-testid="import-run"
      >
        <icons.upload />
        {runLabel}
      </BusyButton>
    );
  }
  return (
    <BusyButton colorPalette="brand" size={size} onClick={doneAction?.onClick ?? onClose} data-testid="import-done">
      {doneAction?.label ?? texts.text('done')}
    </BusyButton>
  );
}
