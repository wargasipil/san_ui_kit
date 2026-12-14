import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { type OptionalColumn, optionalColumns } from '../columns';
import type { MfKey } from '../messages';

export interface TableMenuProps {
  hidden: ReadonlySet<OptionalColumn>;
  onToggleColumn(column: OptionalColumn): void;
  onExport(): void;
}

// TableMenu is the toolbar's "..." on the right (guidelines section 6, rule
// 1): which columns show, and the export. Desktop only: the phone filter
// sheet holds the export.
export function TableMenu({ hidden, onToggleColumn, onExport }: TableMenuProps) {
  const { t } = useT<MfKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} closeOnSelect={false}>
      <Menu.Trigger asChild>
        <IconButton
          size="sm"
          variant="outline"
          color="brand.fg"
          hideBelow="md"
          aria-label={t('mf.more')}
          data-testid="table-menu"
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{t('mf.columns')}</Menu.ItemGroupLabel>
              {optionalColumns.map((c) => (
                <Menu.CheckboxItem
                  key={c}
                  value={c}
                  checked={!hidden.has(c)}
                  onCheckedChange={() => onToggleColumn(c)}
                >
                  {t(`mf.col.${c}`)}
                  <Menu.ItemIndicator />
                </Menu.CheckboxItem>
              ))}
            </Menu.ItemGroup>
            <Menu.Separator />
            <Menu.Item value="export" closeOnSelect onSelect={onExport}>
              <icons.download />
              {t('mf.exportCsv')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
