import { chakra, Dialog, Portal, Spinner } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { BusyButton } from '../../components/BusyButton';
import { notify } from '../../components/Toast';
import { useTexts } from '../../i18n/context';
import { useLeaveWarning, useOnFailure, useStartedAt } from './hooks';
import { estimateSecondsLeft, type JobProgress as Amount, jobFraction, type JobStep } from './logic';
import { JobProgress } from './parts/JobProgress';
import { useJobDialogStyles } from './styles';
import { jobDialogTexts, type JobDialogTranslations } from './texts';

// JobDialog is the blocking window of a long job (an upload, a crawl, an
// export; guidelines section 6, "Loading", rule 4). The app runs the job
// and drives the window: it is open while `status` is 'running' and shows a
// spinner with the title ("Uploading video…"), the "Do not close this page."
// note, a bar with the amount or the step and the time left, and Cancel when
// the job can be stopped. Escape and clicks outside do not close it, and the
// browser asks before the page is closed or reloaded meanwhile.
//
// When `status` turns to 'failed' the window closes and an error toast says
// what failed, with the error's code, the time and "Try again" (rule 6).
// Its looks are Chakra's Dialog plus the `sanJobDialog` slot recipe.
//
//   <JobDialog status={status} title="Uploading video…" progress={{ value: sent, total: size, unit: 'bytes' }}
//     onCancel={() => upload.abort()} error={error} failedTitle="Upload failed" onRetry={start} />

export type JobStatus = 'idle' | 'running' | 'done' | 'failed';

export interface JobDialogProps {
  status: JobStatus;
  title: ReactNode;
  // note replaces "Do not close this page."
  note?: ReactNode;
  // progress is the amount done ("48 MB / 120 MB · 40%"); step is the step
  // running now ("Step 2 of 5"). Without either the bar moves on its own.
  progress?: Amount;
  step?: JobStep;
  // secondsLeft is the time left; without it the window estimates it from
  // the progress since the job started.
  secondsLeft?: number;
  // onCancel adds Cancel; it stays busy until the promise it returns settles.
  onCancel?(): unknown;
  cancelLabel?: string;
  // error is why the job failed (status 'failed'): its message and code show in the toast.
  error?: unknown;
  // failedTitle is the error toast's title (default "The job failed").
  failedTitle?: string;
  // onRetry adds "Try again" to the error toast.
  onRetry?(): void;
  translations?: JobDialogTranslations;
}

export function JobDialog({
  status,
  title,
  note,
  progress,
  step,
  secondsLeft,
  onCancel,
  cancelLabel,
  error,
  failedTitle,
  onRetry,
  translations,
}: JobDialogProps) {
  const styles = useJobDialogStyles();
  const texts = useTexts(jobDialogTexts, translations);
  const running = status === 'running';
  const startedAt = useStartedAt(running);
  const fraction = jobFraction(progress, step);
  const left = secondsLeft ?? estimateSecondsLeft(Date.now() - startedAt, fraction);

  useLeaveWarning(running);
  useOnFailure(status, () => notify.failed({ title: failedTitle ?? texts.text('failed'), error, onRetry }));

  return (
    <Dialog.Root
      open={running}
      role="alertdialog"
      placement="center"
      size="sm"
      closeOnEscape={false}
      closeOnInteractOutside={false}
      preventScroll
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content aria-busy data-testid="job-dialog">
            <Dialog.Body css={styles.body}>
              <chakra.div css={styles.header}>
                <Spinner size="md" css={styles.spinner} />
                <Dialog.Title css={styles.title}>{title}</Dialog.Title>
              </chakra.div>
              <Dialog.Description css={styles.note}>{note ?? texts.text('note')}</Dialog.Description>
              <JobProgress fraction={fraction} progress={progress} step={step} secondsLeft={left} texts={texts} />
            </Dialog.Body>
            {onCancel && (
              <Dialog.Footer css={styles.footer}>
                <BusyButton variant="outline" size="sm" onClick={onCancel} data-testid="job-cancel">
                  {cancelLabel ?? texts.text('cancel')}
                </BusyButton>
              </Dialog.Footer>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
