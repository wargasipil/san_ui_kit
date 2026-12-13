import { useMemo } from 'react';
import { WarningBar, type WarningBarProps, type WarningItem } from '../../../components/WarningBar';
import { useDetail, useStyles } from '../context';
import { warningsForTabs } from '../tabs';

export type DetailPageWarningsProps = Omit<WarningBarProps, 'onOpen'> & {
  // onOpen runs after a warning's link has opened its tab.
  onOpen?(item: WarningItem): void;
};

// Warnings is the warning bar under the header, on every tab (rule 6): a
// warning's link opens the tab named by its `tab`. A warning whose tab the
// role cannot open keeps its text but loses its link (rule 8).
export function DetailPageWarnings({ items, onOpen, css, ...rest }: DetailPageWarningsProps) {
  const styles = useStyles();
  const { tabs, select } = useDetail();
  const shown = useMemo(() => warningsForTabs(items, tabs), [items, tabs]);
  return (
    <WarningBar
      items={shown}
      css={[styles.warnings, css]}
      onOpen={(w) => {
        if (w.tab !== undefined) select(w.tab);
        onOpen?.(w);
      }}
      {...rest}
    />
  );
}
