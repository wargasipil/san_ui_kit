import type { HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useContext, useId, useMemo, useState } from 'react';
import { useTexts } from '../../../i18n/context';
import { ShellContext } from '../../AppShell/context';
import { DetailContext, type DetailState, withContext, withProvider } from '../context';
import type { DetailTabTree } from '../tabs';
import { type DetailPageTranslations, detailPageTexts } from '../texts';
import { useCompact, useDetailValue } from '../useDetailState';

export interface DetailPageRootProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue'> {
  // tabs is the tree of tabs, the summary first; the rail and the phone's
  // chips both show it. Leave out what the user's role cannot open.
  tabs: DetailTabTree;
  // value / defaultValue / onValueChange: the tab on show. Control it to
  // keep the tab in the URL (see the Detail page docs).
  value?: string;
  defaultValue?: string;
  onValueChange?(details: { value: string }): void;
  // translations replaces the kit's texts (the back link, "Sections", ...).
  translations?: DetailPageTranslations;
  ref?: Ref<HTMLDivElement>;
}

const StyledRoot = withProvider<HTMLDivElement, HTMLChakraProps<'div'>>('div', 'root');
const CompactSlot = withContext<HTMLDivElement, HTMLChakraProps<'div'>>('div', 'compactSlot');

// Root holds the page's state (the tab on show, the one-line header) and
// the sticky line where the one-line header is drawn.
export function DetailPageRoot({
  tabs,
  value,
  defaultValue,
  onValueChange,
  translations,
  children,
  ...rest
}: DetailPageRootProps) {
  const texts = useTexts(detailPageTexts, translations);
  const inShell = useContext(ShellContext) !== null;
  const baseId = useId();
  const { sections, tabs: flat, value: shown, select } = useDetailValue({ tabs, value, defaultValue, onValueChange });
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const [compactEl, setCompactEl] = useState<HTMLElement | null>(null);
  const compact = useCompact(header, compactEl);
  const state = useMemo<DetailState>(
    () => ({ texts, sections, tabs: flat, value: shown, select, compact, compactEl, headerRef: setHeader, baseId }),
    [texts, sections, flat, shown, select, compact, compactEl, baseId],
  );
  return (
    <DetailContext.Provider value={state}>
      <StyledRoot data-in-shell={inShell ? '' : undefined} data-testid="detail-page" {...rest}>
        <CompactSlot ref={setCompactEl} data-testid="detail-compact-slot" />
        {children}
      </StyledRoot>
    </DetailContext.Provider>
  );
}
