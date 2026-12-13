import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import type { WarningBarTextName } from '../texts';
import type { WarningItem } from '../warnings';

interface WarningLineProps {
  item: WarningItem;
  styles: Record<'line' | 'icon' | 'text' | 'actions' | 'link', SystemStyleObject>;
  texts: Texts<WarningBarTextName>;
  onOpen?(item: WarningItem): void;
  // trailing sits after the link: the bar's "+N more" on its last line.
  trailing?: ReactNode;
}

// WarningLine is one warning: its icon in the warning's colour, the text (a
// screen reader hears "Urgent:" or "Soon:" first) and its link to where it
// can be dealt with, then `trailing`.
export function WarningLine({ item, styles, texts, onOpen, trailing }: WarningLineProps) {
  const showLink = item.linkLabel !== undefined && (item.href !== undefined || onOpen !== undefined);
  return (
    <chakra.li css={styles.line} data-severity={item.severity} data-testid={`warning-${item.id}`}>
      <chakra.span css={styles.icon} data-severity={item.severity} aria-hidden>
        <icons.warning />
      </chakra.span>
      <chakra.span css={styles.text}>
        <chakra.span srOnly>{texts.text(item.severity)}: </chakra.span>
        {item.text}
      </chakra.span>
      {(showLink || trailing) && (
        <chakra.span css={styles.actions}>
          {showLink &&
            (item.href !== undefined ? (
              <chakra.a
                href={item.href}
                css={styles.link}
                onClick={onOpen ? () => onOpen(item) : undefined}
                data-testid={`warning-link-${item.id}`}
              >
                {item.linkLabel}
              </chakra.a>
            ) : (
              <chakra.button
                type="button"
                css={styles.link}
                onClick={() => onOpen?.(item)}
                data-testid={`warning-link-${item.id}`}
              >
                {item.linkLabel}
              </chakra.button>
            ))}
          {trailing}
        </chakra.span>
      )}
    </chakra.li>
  );
}
