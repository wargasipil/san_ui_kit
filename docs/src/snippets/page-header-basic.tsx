import { Button } from '@chakra-ui/react';
import { icons, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function PageHeaderBasic() {
  const { t } = useT<DemoKey>();
  return (
    <PageHeader.Root>
      <PageHeader.Back href="#/page-header">{t('demo.header.allWorkflows')}</PageHeader.Back>
      <PageHeader.Title>{t('demo.run.nightlyImport')}</PageHeader.Title>
      <PageHeader.Description>{t('demo.header.description')}</PageHeader.Description>
      <PageHeader.Actions>
        <Button size="sm" variant="outline" onClick={() => notify(t('demo.header.exportStarted'), 'info')}>
          <icons.download />
          {t('demo.header.export')}
        </Button>
        <Button size="sm" colorPalette="brand" onClick={() => notify(t('demo.runStarted'), 'success')}>
          <icons.run />
          {t('demo.runNow')}
        </Button>
      </PageHeader.Actions>
    </PageHeader.Root>
  );
}
