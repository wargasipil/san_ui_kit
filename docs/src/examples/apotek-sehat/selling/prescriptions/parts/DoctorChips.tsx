import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { RxPageKey } from '../messages';

// DoctorChips show the doctor filter while it is on, removable, with "Clear
// all" (from md on; phones show the count on the filter button instead).
export function DoctorChips({ doctor, onClear }: { doctor: string | null; onClear(): void }) {
  const { t } = useT<RxPageKey>();
  if (!doctor) return null;
  const label = t('rx.chipDoctor', { value: doctor });
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      <Tag.Root size="lg" colorPalette="brand" variant="subtle" rounded="md">
        <Tag.Label>{label}</Tag.Label>
        <Tag.EndElement>
          <Tag.CloseTrigger aria-label={t('rx.chipRemove', { name: label })} onClick={onClear} />
        </Tag.EndElement>
      </Tag.Root>
      <Button size="xs" variant="ghost" color="ink.muted" onClick={onClear}>
        {t('rx.clearAll')}
      </Button>
    </HStack>
  );
}
