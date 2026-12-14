import type { HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useDetail } from '../context';
import { DetailPageCard } from './Card';

export interface DetailPagePanelProps extends Omit<HTMLChakraProps<'section'>, 'title'> {
  // value is the tab the panel belongs to.
  value: string;
  // title is the panel's heading (an h2); the tab's label when not given,
  // none with null.
  title?: ReactNode;
  // count sits small and muted after the title ("1,284 kinds").
  count?: ReactNode;
  // actions sit on the right of the title row (a search box, "Add batch").
  actions?: ReactNode;
  ref?: Ref<HTMLElement>;
}

// Panel is one tab's content, in a white card next to the rail (Detail pages
// rule 2) with its title row on top (a DetailPage.Card). It renders only
// while its tab is on show, and not at all when its tab is not in the list (a
// role that cannot open it). It is the white box, so a DataTable in it draws
// no card of its own (DataTableSurface 'plain').
export function DetailPagePanel({ value, title, count, actions, children, ...rest }: DetailPagePanelProps) {
  const { tabs, value: shown, baseId } = useDetail();
  const tab = tabs.find((t) => t.value === value);
  if (!tab || shown !== value) return null;
  const heading = title === undefined ? tab.label : title;
  return (
    <DetailPageCard
      id={`${baseId}-panel`}
      title={heading === null ? undefined : heading}
      label={tab.label}
      count={count}
      actions={actions}
      data-testid={`panel-${value}`}
      {...rest}
    >
      {children}
    </DetailPageCard>
  );
}
