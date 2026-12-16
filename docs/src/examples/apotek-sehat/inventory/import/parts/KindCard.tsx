import { Button, chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { BoxesIcon, PillIcon, TruckIcon, UploadIcon, UsersIcon } from 'lucide-react';
import type { ImportKind } from '../kinds';
import type { ImpKey } from '../messages';

const kindIcons = { products: PillIcon, stock: BoxesIcon, customers: UsersIcon, suppliers: TruckIcon };

export interface KindCardProps {
  kind: ImportKind;
  count: number;
  // current: this kind's records show under the cards.
  current: boolean;
  onShow(): void;
  onImport(): void;
}

// KindCard is one import of the shop: what it brings in, how many records
// the shop has, and its button that opens the import dialog. Phones show the
// cards two by two, without the hint, the button full width.
export function KindCard({ kind, count, current, onShow, onImport }: KindCardProps) {
  const { t, lang } = useT<ImpKey>();
  const Icon = kindIcons[kind];
  return (
    <chakra.div
      bg="surface"
      borderWidth="1px"
      borderColor={current ? 'brand.solid' : 'border'}
      rounded="lg"
      p={{ base: '3', md: '4' }}
      display="flex"
      flexDirection="column"
      gap="2"
      data-testid={`kind-${kind}`}
      data-current={current ? '' : undefined}
    >
      <chakra.button
        type="button"
        onClick={onShow}
        display="flex"
        alignItems="center"
        gap="2"
        textAlign="start"
        fontWeight="semibold"
        cursor="pointer"
        aria-pressed={current}
      >
        <chakra.span display="flex" p="1.5" rounded="md" bg="brand.subtle" color="brand.fg">
          <Icon size={16} />
        </chakra.span>
        {t(`imp.kind.${kind}` as ImpKey)}
      </chakra.button>
      <chakra.p color="ink.muted" fontSize="sm">
        {t('imp.count', { n: count.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US') })}
      </chakra.p>
      <chakra.p color="ink.muted" fontSize="sm" flex="1" hideBelow="md">
        {t(`imp.hint.${kind}` as ImpKey)}
      </chakra.p>
      <Button
        size="sm"
        variant="outline"
        alignSelf={{ base: 'stretch', md: 'start' }}
        mt="auto"
        onClick={onImport}
        data-testid={`import-${kind}`}
      >
        <UploadIcon />
        {t(`imp.open.${kind}` as ImpKey)}
      </Button>
    </chakra.div>
  );
}
