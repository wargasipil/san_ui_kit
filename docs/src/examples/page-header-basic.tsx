import { Button } from '@chakra-ui/react';
import { notify, PageHeader } from '@wargasipil/san-ui-kit';
import { DownloadIcon, PlayIcon } from 'lucide-react';

export default function PageHeaderBasic() {
  return (
    <PageHeader
      back={{ href: '#/page-header', label: 'All workflows' }}
      title="Nightly import"
      description="Pulls the product feed every night at 02:00 and updates the shop."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => notify('Export started', 'info')}>
            <DownloadIcon />
            Export
          </Button>
          <Button size="sm" colorPalette="brand" onClick={() => notify('Run started', 'success')}>
            <PlayIcon />
            Run now
          </Button>
        </>
      }
    />
  );
}
