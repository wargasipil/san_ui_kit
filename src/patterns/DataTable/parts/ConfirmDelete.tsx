import { ConfirmDialog } from '../../ConfirmDialog';
import { useDataTable } from '../context';

export interface ConfirmDeleteProps {
  // asking is the delete being confirmed, or null while the dialog is shut.
  asking: 'selected' | 'all' | null;
  onClose(): void;
  onConfirm(): Promise<void>;
}

// ConfirmDelete is the dialog that asks before Delete selected or Delete all.
export function ConfirmDelete({ asking, onClose, onConfirm }: ConfirmDeleteProps) {
  const { rows, selected, texts } = useDataTable();
  return (
    <ConfirmDialog
      open={asking !== null}
      onOpenChange={({ open }) => !open && onClose()}
      destructive
      title={asking === 'all' ? texts.text('deleteAllTitle') : texts.count('deleteSelectedTitle', selected.size)}
      description={
        asking === 'all'
          ? texts.text('deleteAllMessage', { n: rows.length })
          : texts.count('deleteSelectedMessage', selected.size)
      }
      onConfirm={onConfirm}
    />
  );
}
