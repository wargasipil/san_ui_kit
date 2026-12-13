import { Button, chakra, Drawer, IconButton, Portal, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import { useSlotStyles } from '../../../theme/recipe';
import type { pickerFieldRecipe } from '../../../dates/PickerField.recipe';
import { periodButtonText } from '../header';
import type { PeriodKind } from '../period';
import type { HeaderStyleSlot } from '../styles/header';
import type { StatementTextName } from '../texts';
import { KindSwitch, kindText } from './KindSwitch';

interface PeriodSheetProps {
  texts: Texts<StatementTextName>;
  styles: Record<HeaderStyleSlot, SystemStyleObject>;
  kind?: PeriodKind;
  kinds: readonly PeriodKind[];
  onKindChange?(kind: PeriodKind): void;
  // periodText is the period in short ("2026", "Des 2026").
  periodText?: string;
  // period is the app's picker, shown in the sheet.
  period?: ReactNode;
}

// PeriodSheet is the phone's one period button (rule 7). It opens a bottom
// sheet with the period kind (Harian / Mingguan / Bulanan / Tahunan) and the
// app's date picker; a change applies at once, Done closes the sheet. The
// sheet looks like the pickers' own sheets.
export function PeriodSheet({ texts, styles, kind, kinds, onKindChange, periodText, period }: PeriodSheetProps) {
  const sheet = useSlotStyles<typeof pickerFieldRecipe>('sanPickerField');
  const label = periodButtonText(kind && texts.text(kindText[kind]), periodText, texts.text('period'));
  return (
    <Drawer.Root placement="bottom" lazyMount unmountOnExit>
      <Drawer.Trigger asChild>
        <Button
          variant="outline"
          size="sm"
          colorPalette="gray"
          css={styles.periodButton}
          aria-label={`${texts.text('period')}: ${label}`}
          data-testid="statement-period-button"
        >
          <icons.calendar aria-hidden />
          <span>{label}</span>
          <icons.expand aria-hidden />
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content css={sheet.sheet} data-testid="statement-period-sheet">
            <chakra.div css={sheet.handle} aria-hidden />
            <chakra.div css={sheet.sheetHeader}>
              <Drawer.Title css={sheet.sheetTitle}>{texts.text('period')}</Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <IconButton variant="ghost" aria-label={texts.text('close')} css={sheet.close}>
                  <icons.close aria-hidden />
                </IconButton>
              </Drawer.CloseTrigger>
            </chakra.div>
            <chakra.div css={sheet.sheetBody}>
              {kind && onKindChange && (
                <chakra.div css={styles.sheetKinds}>
                  <KindSwitch kinds={kinds} kind={kind} texts={texts} onChange={onKindChange} />
                </chakra.div>
              )}
              {period}
            </chakra.div>
            <chakra.div css={sheet.sheetFooter}>
              <Drawer.ActionTrigger asChild>
                <Button colorPalette="brand" size="lg" data-testid="statement-period-done">
                  {texts.text('periodDone')}
                </Button>
              </Drawer.ActionTrigger>
            </chakra.div>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
