import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useState } from 'react';
import { icons } from '../../icons';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import { WarningLine } from './parts/WarningLine';
import { type WarningBarTranslations, warningBarTexts } from './texts';
import type { warningBarRecipe } from './WarningBar.recipe';
import { splitWarnings, topSeverity, type WarningItem } from './warnings';

// WarningBar shows what needs action on one thing (a product's expiring
// batch, an overdue invoice), as one bar under a detail page's header on
// every tab (guidelines section 5, "Detail pages", rule 6):
//
//   <WarningBar items={[{ id: 'b1', severity: 'urgent', text: '…', linkLabel: 'See batch', tab: 'batches' }]}
//               onOpen={(w) => setTab(w.tab)} />
//
// Several warnings share the bar, the most urgent first. Folded, it shows the
// first one and "+N more" after its link, which opens the rest. Red when any warning is
// urgent, amber when all are soon. Each warning links to where it is dealt
// with: an href, or onOpen (DetailPage.Warnings opens the warning's tab).
// Nothing renders without warnings. Its looks are the `sanWarningBar` recipe.

export interface WarningBarProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  items: readonly WarningItem[];
  // onOpen runs when a warning's link is pressed.
  onOpen?(item: WarningItem): void;
  // defaultOpen starts with every warning shown.
  defaultOpen?: boolean;
  // folded is how many warnings show while folded (default 1).
  folded?: number;
  // translations replaces the kit's texts (the bar's name, "+N more", ...).
  translations?: WarningBarTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function WarningBar({
  items,
  onOpen,
  defaultOpen = false,
  folded = 1,
  translations,
  css,
  ...rest
}: WarningBarProps) {
  const texts = useTexts(warningBarTexts, translations);
  const [open, setOpen] = useState(defaultOpen);
  const severity = topSeverity(items);
  const styles = useSlotStyles<typeof warningBarRecipe>('sanWarningBar', { severity: severity ?? 'soon' });
  if (severity === null) return null;
  const { shown, hidden } = splitWarnings(items, open, folded);
  const canFold = items.length > Math.max(1, folded);
  // "+N more" / "Show less" sits on the last line shown, after its link.
  const toggle = (
    <chakra.button
      type="button"
      css={styles.toggle}
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      data-testid="warning-toggle"
    >
      {open ? texts.text('less') : texts.text('more', { n: hidden })}
      {open ? <icons.collapse aria-hidden /> : <icons.expand aria-hidden />}
    </chakra.button>
  );
  return (
    <chakra.div
      role="region"
      aria-label={texts.text('label')}
      data-severity={severity}
      data-testid="warning-bar"
      css={[styles.root, css]}
      {...rest}
    >
      <chakra.ul css={styles.list}>
        {shown.map((item, i) => (
          <WarningLine
            key={item.id}
            item={item}
            styles={styles}
            texts={texts}
            onOpen={onOpen}
            trailing={i === shown.length - 1 && canFold ? toggle : undefined}
          />
        ))}
      </chakra.ul>
    </chakra.div>
  );
}
