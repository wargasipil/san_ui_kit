import { Button } from '@chakra-ui/react';
import { useDataTable, useT } from '@wargasipil/san-ui-kit';
import { ArchiveIcon } from 'lucide-react';
import type { MfKey } from '../messages';

// ArchiveSelected archives the selected manufacturers (the list's bulk
// action: manufacturers are archived, not deleted). It asks first, through
// onArchive, and clears the selection when that went through.
export function ArchiveSelected({ onArchive }: { onArchive(codes: string[]): Promise<boolean> }) {
  const { t } = useT<MfKey>();
  const { selected, setSelected, view } = useDataTable();
  if (selected.size === 0 || view === 'cards') return null;
  return (
    <Button
      size="sm"
      variant="outline"
      colorPalette="red"
      onClick={async () => {
        if (await onArchive([...selected].map(String))) setSelected(new Set());
      }}
      data-testid="archive-selected"
    >
      <ArchiveIcon />
      {t('mf.archiveSelected', { n: selected.size })}
    </Button>
  );
}
