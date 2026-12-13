import { type DetailActions, type I18n, icons, notify } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, PrinterIcon } from 'lucide-react';
import type { ProductKey } from './messages';
import type { Allowed } from './roles';

type T = I18n<ProductKey>['t'];

// headerActions are the page's actions (guidelines section 5, "Detail
// pages", rule 1): Edit is the solid main action, Print barcode an outline
// button, Archive (red) in the "..." menu. A role that may not edit or
// archive gets neither: they are left out, not disabled. Editing is not part
// of this example, so Edit and Archive only say so.
export function headerActions(t: T, allowed: Allowed): DetailActions {
  const later = () => notify(t('product.editLater'), 'info', t('product.editLaterHint'));
  return {
    main: allowed.edit ? { value: 'edit', label: t('product.edit'), icon: <icons.edit />, onSelect: later } : undefined,
    others: [
      {
        value: 'print',
        label: t('product.printBarcode'),
        icon: <PrinterIcon />,
        onSelect: () => notify(t('product.printing'), 'info'),
      },
    ],
    more: allowed.archive
      ? [{ value: 'archive', label: t('product.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: later }]
      : [],
  };
}
