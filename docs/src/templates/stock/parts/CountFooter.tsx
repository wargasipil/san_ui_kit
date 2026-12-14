import { Button, chakra, HStack } from '@chakra-ui/react';
import { BusyButton, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import type { StkKey } from '../messages';

export interface CountFooterProps {
  onPause(): Promise<unknown>;
  onFinish(): void;
}

// CountFooter ends the count sheet's card on desktop: a bar at the bottom of
// the card ("Saved automatically", Pause, the solid Finish stock count). On
// phones the same two actions sit in the shell's bottom action bar
// (CountSheet's AppShell.PageActions).
export function CountFooter({ onPause, onFinish }: CountFooterProps) {
  const { t } = useT<StkKey>();
  return (
    <HStack
      justify="space-between"
      gap="3"
      mt="3"
      pt="3"
      borderTopWidth="1px"
      position="sticky"
      bottom="0"
      bg="bg"
      data-testid="count-bar"
    >
      <chakra.span textStyle="sm" color="ink.muted">
        {t('stk.cnt.saved')}
      </chakra.span>
      <HStack gap="2">
        <BusyButton variant="ghost" onClick={onPause} data-testid="count-pause">
          {t('stk.cnt.pause')}
        </BusyButton>
        <Button colorPalette="brand" onClick={onFinish} data-testid="count-finish">
          <CheckIcon />
          {t('stk.cnt.finish')}
        </Button>
      </HStack>
    </HStack>
  );
}
