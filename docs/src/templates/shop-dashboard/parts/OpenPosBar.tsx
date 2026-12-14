import { Box, Button } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import type { SdKey } from '../messages';

export interface OpenPosBarProps {
  href: string;
}

// OpenPosBar is the cashier's big Open cashier on a phone: a full-width
// solid button stuck just above the shell's bottom bar (the page keeps the
// bottom bar), with room left under the page so nothing hides behind it.
export function OpenPosBar({ href }: OpenPosBarProps) {
  const { t } = useT<SdKey>();
  return (
    <>
      <Box h="16" aria-hidden />
      <Box
        position="fixed"
        insetX="0"
        bottom="var(--san-bottom-bar-height)"
        zIndex="sticky"
        px="4"
        py="2"
        bg="page"
        data-testid="open-pos-bar"
      >
        <Button asChild colorPalette="brand" size="lg" w="full">
          <a href={href}>
            <ShoppingCartIcon />
            {t('sd.openPos')}
          </a>
        </Button>
      </Box>
    </>
  );
}
