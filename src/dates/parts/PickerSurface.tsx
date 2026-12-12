import { chakra, Drawer, IconButton, Popover, Portal } from '@chakra-ui/react';
import type { ReactNode, RefObject } from 'react';
import { icons } from '../../icons';
import type { Texts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { pickerFieldRecipe } from '../PickerField.recipe';
import type { PickerTexts } from '../texts';

// PickerSurface holds a picker's calendar or columns (guidelines, section 6,
// "Dates and times", rule 2): on desktop a popup under the field; on phones
// (below the md breakpoint) a bottom sheet with a handle, a title, a close
// button and the picker's Choose or Apply button at the bottom.
//
// The popup does not trap focus: when it opens from a click in the field the
// text keeps the focus, so typing goes on; from the button or the Down arrow
// the focus moves into it (focusInside). The sheet is a modal dialog.

export interface PickerSurfaceProps {
  open: boolean;
  onClose(): void;
  phone: boolean;
  id: string;
  title: string;
  // anchor is the picker's field: the popup sits under it (below the typing line), and
  // clicks on the field do not close it.
  anchor: RefObject<HTMLElement | null>;
  // focusInside: where the focus goes when the popup opens (null leaves it in the field).
  focusInside(): HTMLElement | null;
  focusOnOpen: boolean;
  children: ReactNode;
  // footer goes under the content in the sheet (the Choose button); the popup has its own.
  footer?: ReactNode;
  texts: Texts<PickerTexts>;
  testId: string;
}

export function PickerSurface({
  open,
  onClose,
  phone,
  id,
  title,
  anchor,
  focusInside,
  focusOnOpen,
  children,
  footer,
  texts,
  testId,
}: PickerSurfaceProps) {
  const styles = useSlotStyles<typeof pickerFieldRecipe>('sanPickerField');
  if (phone) {
    return (
      <Drawer.Root
        open={open}
        onOpenChange={(e) => !e.open && onClose()}
        placement="bottom"
        initialFocusEl={() => focusInside()}
        lazyMount
        unmountOnExit
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content id={id} css={styles.sheet} data-testid={`${testId}-sheet`}>
              <chakra.div css={styles.handle} aria-hidden />
              <chakra.div css={styles.sheetHeader}>
                <Drawer.Title css={styles.sheetTitle}>{title}</Drawer.Title>
                <Drawer.CloseTrigger asChild>
                  <IconButton variant="ghost" aria-label={texts.text('close')} css={styles.close}>
                    <icons.close aria-hidden />
                  </IconButton>
                </Drawer.CloseTrigger>
              </chakra.div>
              <chakra.div css={styles.sheetBody}>{children}</chakra.div>
              {footer && <chakra.div css={styles.sheetFooter}>{footer}</chakra.div>}
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    );
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => !e.open && onClose()}
      positioning={{
        placement: 'bottom-start',
        gutter: 4,
        flip: false,
        // Under the whole field, so the typing line stays visible while the popup is open.
        getAnchorRect: () => anchor.current?.getBoundingClientRect() ?? null,
      }}
      autoFocus={focusOnOpen}
      initialFocusEl={() => (focusOnOpen ? focusInside() : null)}
      onInteractOutside={(e) => {
        if (anchor.current?.contains(e.target as Node)) e.preventDefault();
      }}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Popover.Positioner>
          <Popover.Content id={id} css={styles.popup} aria-label={title} data-testid={`${testId}-popup`}>
            {children}
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
