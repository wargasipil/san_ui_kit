import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import { useSlotStyles } from '../../theme/recipe';
import type { factListRecipe } from './FactList.recipe';

// FactList is a short list of plain facts about one thing, label and value
// per row (the facts of a detail page's summary tab, guidelines section 5,
// "Detail pages", rule 5). It is a description list (<dl>), so screen readers
// read each label with its value. Its looks are the `sanFactList` recipe.
// Its parts carry data-scope="fact-list" and data-part (root, title, list),
// so a container can restyle it: a detail page's tab card drops its box.
//
//   <FactList title="Details" items={[{ label: 'Cost price', value: 'Rp 780' }, …]} />

export interface Fact {
  label: ReactNode;
  value: ReactNode;
  // id keeps the row's place; the label is used when it is a string.
  id?: string;
}

export interface FactListProps extends Omit<HTMLChakraProps<'div'>, 'children' | 'title'> {
  items: readonly Fact[];
  // title names the list above its rows ("Details"); it also names the list
  // for screen readers.
  title?: ReactNode;
  // align: 'end' (default) puts values on the right, 'start' next to the labels.
  align?: 'start' | 'end';
  ref?: Ref<HTMLDivElement>;
}

export function FactList({ items, title, align = 'end', css, ...rest }: FactListProps) {
  const styles = useSlotStyles<typeof factListRecipe>('sanFactList', { align });
  const titleId = useId();
  return (
    <chakra.div
      css={[styles.root, css]}
      data-scope="fact-list"
      data-part="root"
      data-testid="fact-list"
      {...rest}
    >
      {title && (
        <chakra.div id={titleId} css={styles.title} data-scope="fact-list" data-part="title">
          {title}
        </chakra.div>
      )}
      <chakra.dl css={styles.list} data-scope="fact-list" data-part="list" aria-labelledby={title ? titleId : undefined}>
        {items.map((f, i) => (
          <chakra.div key={f.id ?? (typeof f.label === 'string' ? f.label : i)} css={styles.row}>
            <chakra.dt css={styles.label}>{f.label}</chakra.dt>
            <chakra.dd css={styles.value}>{f.value}</chakra.dd>
          </chakra.div>
        ))}
      </chakra.dl>
    </chakra.div>
  );
}
