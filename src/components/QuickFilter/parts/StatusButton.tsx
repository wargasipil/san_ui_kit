import { chakra, Drawer, type HTMLChakraProps, IconButton, Portal } from '@chakra-ui/react';
import { useRef, useState } from 'react';
import { icons } from '../../../icons';
import { useT, type Texts } from '../../../i18n/context';
import type { useSlotStyles } from '../../../theme/recipe';
import { type QuickFilterItem, quickButtonName, quickCountText } from '../logic';
import type { quickFilterRecipe } from '../QuickFilter.recipe';
import type { quickFilterTexts } from '../texts';
import { SheetOptions } from './SheetOptions';

export interface StatusButtonProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue' | 'onChange' | 'onSelect'> {
  items: readonly QuickFilterItem[];
  shown: string | undefined;
  label: string;
  onPick(value: string): void;
  texts: Texts<keyof typeof quickFilterTexts>;
  styles: ReturnType<typeof useSlotStyles<typeof quickFilterRecipe>>;
}

// StatusButton is QuickFilter on phones: one full-width button with the
// current item and its count ("Needs action 5") that opens a bottom sheet
// listing every item with its count. Picking a row selects it and closes the
// sheet; focus goes back to the button.
export function StatusButton({ items, shown, label, onPick, texts, styles, css, ...rest }: StatusButtonProps) {
  const { lang } = useT();
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const current = items.find((i) => i.value === shown);
  const count = quickCountText(current?.count, lang);
  return (
    <chakra.div css={css} data-testid="quick-filter" {...rest}>
      <Drawer.Root
        placement="bottom"
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
        initialFocusEl={() => list.current?.querySelector<HTMLElement>('[aria-checked=true]') ?? null}
        lazyMount
        unmountOnExit
      >
        <Drawer.Trigger asChild>
          <chakra.button
            type="button"
            css={styles.button}
            aria-label={quickButtonName(label, current, count)}
            data-testid="quick-filter-button"
          >
            <chakra.span css={styles.buttonIcon} asChild>
              <icons.filter aria-hidden />
            </chakra.span>
            <chakra.span css={styles.buttonLabel}>{current?.label ?? label}</chakra.span>
            {count && ' '}
            {count && (
              <chakra.span css={styles.buttonCount} data-tone={current?.tone ?? 'plain'}>
                {count}
              </chakra.span>
            )}
            <chakra.span css={styles.chevron} asChild>
              <icons.expand aria-hidden />
            </chakra.span>
          </chakra.button>
        </Drawer.Trigger>
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content css={styles.sheet} data-testid="quick-filter-sheet">
              <chakra.div css={styles.handle} aria-hidden />
              <chakra.div css={styles.sheetHeader}>
                <Drawer.Title css={styles.sheetTitle}>{label}</Drawer.Title>
                <Drawer.CloseTrigger asChild>
                  <IconButton variant="ghost" aria-label={texts.text('close')} css={styles.close}>
                    <icons.close aria-hidden />
                  </IconButton>
                </Drawer.CloseTrigger>
              </chakra.div>
              <SheetOptions
                ref={list}
                items={items}
                shown={shown}
                label={label}
                styles={styles}
                onPick={(value) => {
                  onPick(value);
                  setOpen(false);
                }}
              />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </chakra.div>
  );
}
