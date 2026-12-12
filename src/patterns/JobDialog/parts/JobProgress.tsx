import { chakra, Progress } from '@chakra-ui/react';
import type { Texts } from '../../../i18n/context';
import { amountParts, durationText, type JobProgress as Amount, type JobStep } from '../logic';
import type { JobDialogTextName } from '../texts';
import { useJobDialogStyles } from '../styles';

export interface JobProgressProps {
  fraction: number | null;
  progress?: Amount;
  step?: JobStep;
  secondsLeft: number | null;
  texts: Texts<JobDialogTextName>;
}

// JobProgress is the bar of the job's window with its line under it: the
// amount ("48 MB / 120 MB · 40%") or the step ("Step 2 of 5 · Encoding") on
// the left, the time left ("~1 min left") on the right. Without a known
// amount the bar moves on its own.
export function JobProgress({ fraction, progress, step, secondsLeft, texts }: JobProgressProps) {
  const styles = useJobDialogStyles();
  const stepText = step && texts.text('step', { n: step.current, total: step.total });
  const left = progress
    ? texts.text('amount', amountParts(progress))
    : stepText && (step?.label ? `${stepText} · ${step.label}` : stepText);
  const time = secondsLeft === null ? null : durationText(secondsLeft);
  return (
    <chakra.div css={styles.progress}>
      <Progress.Root
        value={fraction === null ? null : Math.round(fraction * 100)}
        size="sm"
        colorPalette="brand"
        data-testid="job-progress"
      >
        <Progress.Track css={styles.track}>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
      {(left || time) && (
        <chakra.div css={styles.progressLine}>
          <chakra.span data-testid="job-amount">{left}</chakra.span>
          {time && (
            <chakra.span data-testid="job-time-left">
              {texts.text('left', { time: texts.text(time.key, time.vars) })}
            </chakra.span>
          )}
        </chakra.div>
      )}
    </chakra.div>
  );
}
