import { notify, useT, WarningBar } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function WarningBarBasic() {
  const { t } = useT<DemoKey>();
  return (
    <WarningBar
      w="full"
      items={[
        { id: 'backup', severity: 'soon', text: t('demo.warning.failed'), linkLabel: t('demo.warning.see') },
        { id: 'batches', severity: 'soon', text: t('demo.warning.soon'), linkLabel: t('demo.warning.see') },
        { id: 'expired', severity: 'urgent', text: t('demo.warning.expired'), linkLabel: t('demo.warning.see') },
      ]}
      onOpen={(w) => notify(t('demo.warning.opened', { id: w.id }), 'info')}
    />
  );
}
