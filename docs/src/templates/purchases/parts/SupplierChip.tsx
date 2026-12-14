import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { supplierOf } from '../buying';
import type { PoKey } from '../messages';
import type { SupplierMenuProps } from './SupplierMenu';

// SupplierChip shows the supplier filter while it is on, removable, with
// "Clear all".
export function SupplierChip({ supplier, onSupplier }: SupplierMenuProps) {
  const { t } = useT<PoKey>();
  if (!supplier) return null;
  const label = t('po.chipSupplier', { name: supplierOf(supplier).name });
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      <Tag.Root size="lg" colorPalette="brand" variant="subtle" rounded="md">
        <Tag.Label>{label}</Tag.Label>
        <Tag.EndElement>
          <Tag.CloseTrigger aria-label={t('po.chipRemove', { name: label })} onClick={() => onSupplier(null)} />
        </Tag.EndElement>
      </Tag.Root>
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onSupplier(null)}>
        {t('po.clearAll')}
      </Button>
    </HStack>
  );
}
