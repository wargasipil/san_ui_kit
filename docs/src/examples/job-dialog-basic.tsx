import { Button, HStack } from '@chakra-ui/react';
import { JobDialog, type JobStatus, notify, useT } from '@wargasipil/san-ui-kit';
import { useEffect, useRef, useState } from 'react';
import type { DemoKey } from '../demoMessages';

const MB = 1024 * 1024;
const SIZE = 120 * MB;

// A long job opens a blocking window until it ends: spinner and title, "Do
// not close this page.", the bar with the amount and the time left, and
// Cancel. The app runs the job and feeds the window; here a pretend upload
// sends 6 MB every 200 ms. "Upload and fail" stops at 40 %: the window
// closes and the error toast offers "Try again".
export default function JobDialogBasic() {
  const { t } = useT<DemoKey>();
  const [status, setStatus] = useState<JobStatus>('idle');
  const [sent, setSent] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const failAt = useRef<number | null>(null);

  useEffect(() => {
    if (status !== 'running') return;
    const timer = setInterval(() => setSent((s) => Math.min(SIZE, s + 6 * MB)), 200);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status !== 'running') return;
    if (failAt.current !== null && sent >= failAt.current) {
      setError(Object.assign(new Error(t('demo.upload.stopped')), { code: 'NETWORK_ERROR' }));
      setStatus('failed');
    } else if (sent >= SIZE) {
      setStatus('done');
      notify(t('demo.upload.done'), 'success');
    }
  }, [sent, status, t]);

  const start = (fail: boolean) => {
    failAt.current = fail ? 48 * MB : null;
    setSent(0);
    setError(null);
    setStatus('running');
  };

  return (
    <HStack gap="2" wrap="wrap">
      <Button colorPalette="brand" onClick={() => start(false)}>
        {t('demo.run.uploadVideo')}
      </Button>
      <Button variant="outline" onClick={() => start(true)}>
        {t('demo.upload.andFail')}
      </Button>
      <JobDialog
        status={status}
        title={t('demo.upload.uploading')}
        progress={{ value: sent, total: SIZE, unit: 'bytes' }}
        onCancel={() => setStatus('idle')}
        error={error}
        failedTitle={t('demo.upload.failed')}
        onRetry={() => start(false)}
      />
    </HStack>
  );
}
