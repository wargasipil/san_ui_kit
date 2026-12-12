import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { JobDialog, type JobDialogProps, type JobStatus, toast } from '@wargasipil/san-ui-kit';
import { useEffect, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { useStoryArgs, useStoryText } from '../../../fixtures/storyText';

// JobDialog: the blocking window of a long job. The app drives it; these
// stories run a pretend upload.

const MB = 1024 * 1024;
const lostConnection = Object.assign(new Error('Stopped at 48 MB of 120 MB: connection lost'), {
  code: 'NETWORK_ERROR',
});

interface DemoProps extends Omit<JobDialogProps, 'status'> {
  // fail makes the pretend job fail at 40 %.
  fail?: boolean;
  startRunning?: boolean;
}

function Upload(props: DemoProps) {
  const { fail = false, startRunning = true, onCancel, ...rest } = useStoryArgs(props);
  const { t, error } = useStoryText();
  const [status, setStatus] = useState<JobStatus>(startRunning ? 'running' : 'idle');
  const [sent, setSent] = useState(48 * MB);
  useEffect(() => {
    if (status !== 'running' || !fail) return;
    const t = setTimeout(() => setStatus('failed'), 600);
    return () => clearTimeout(t);
  }, [status, fail]);
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setSent(48 * MB);
          setStatus('running');
        }}
      >
        {t('story.job.uploadVideo')}
      </Button>
      <JobDialog
        progress={{ value: sent, total: 120 * MB, unit: 'bytes' }}
        secondsLeft={60}
        failedTitle={t('story.job.uploadFailed')}
        error={fail ? error(lostConnection) : undefined}
        {...rest}
        status={status}
        onCancel={
          onCancel &&
          (() => {
            onCancel();
            setStatus('idle');
          })
        }
      />
    </>
  );
}

const meta = {
  title: 'Patterns/JobDialog',
  component: Upload,
  args: { title: 'Uploading video…', onCancel: fn() },
} satisfies Meta<typeof Upload>;

export default meta;
type Story = StoryObj<typeof meta>;
const body = () => within(document.body);
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };

// Running: spinner and title, the note, "48 MB / 120 MB · 40%" and "~1 min left", Cancel.
export const Running: Story = {
  globals: desktop,
  play: async () => {
    const dialog = await body().findByTestId('job-dialog');
    await expect(dialog).toHaveTextContent('Uploading video…');
    await expect(dialog).toHaveTextContent('Do not close this page.');
    await expect(body().getByTestId('job-amount')).toHaveTextContent('48 MB / 120 MB · 40%');
    await expect(body().getByTestId('job-time-left')).toHaveTextContent('~1 min left');
    // (The window fades in.)
    await waitFor(() => expect(body().getByRole('button', { name: 'Cancel' })).toBeVisible());
  },
};

// Blocking: Escape does not close it while the job runs.
export const EscapeDoesNotClose: Story = {
  globals: desktop,
  play: async () => {
    await body().findByTestId('job-dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body().getByTestId('job-dialog')).toBeVisible());
    await expect(body().getByTestId('job-dialog')).toHaveAttribute('data-state', 'open');
  },
};

// Steps instead of an amount, on a phone.
export const Steps: Story = {
  args: {
    progress: undefined,
    step: { current: 2, total: 5, label: 'Encoding' },
    title: 'Publishing…',
    secondsLeft: undefined,
  },
  globals: phone,
  play: async () => {
    await body().findByTestId('job-dialog');
    await expect(body().getByTestId('job-amount')).toHaveTextContent('Step 2 of 5 · Encoding');
  },
};

export const CancelStops: Story = {
  globals: desktop,
  play: async ({ args }) => {
    await userEvent.click(await body().findByRole('button', { name: 'Cancel' }));
    await expect(args.onCancel).toHaveBeenCalledOnce();
    await waitFor(() => expect(body().queryByTestId('job-dialog')).toBeNull());
  },
};

// Failed: the window closes and an error toast says what failed, with
// the code, the time and "Try again".
export const Failed: Story = {
  args: { fail: true, onRetry: fn() },
  globals: desktop,
  play: async () => {
    await waitFor(() => expect(body().queryByTestId('job-dialog')).toBeNull(), { timeout: 3000 });
    const title = await body().findByText('Upload failed');
    await waitFor(() => expect(title).toBeVisible());
    await expect(body().getByTestId('toast-code')).toHaveTextContent(/^NETWORK_ERROR · \d\d:\d\d$/);
    await expect(body().getByRole('button', { name: 'Try again' })).toBeVisible();
    toast.dismiss();
  },
};
