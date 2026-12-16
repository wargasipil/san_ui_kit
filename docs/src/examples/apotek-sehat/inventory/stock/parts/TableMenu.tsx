import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import type { StkKey } from '../messages';

// TableMenu is the toolbar's "...": export the rows shown.
export function TableMenu({ onExport }: { onExport(): void }) {
  const { t } = useT<StkKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton size="sm" variant="outline" aria-label={t('stk.more')} data-testid="table-menu">
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="export" onSelect={onExport}>
              <DownloadIcon />
              {t('stk.export')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
