import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useEffect, useId, useMemo, useRef } from 'react';
import { useTexts } from '../../../i18n/context';
import { SettingsContext, type SettingsState, useSettingsStyles } from '../context';
import { openSettingsSection, resolveSettingsSection, type SettingsSectionGroup, settingsGroups } from '../sections';
import { type SettingsPageTranslations, settingsPageTexts } from '../texts';
import { BackRow } from './BackRow';
import { Menu } from './Menu';
import { PhoneList } from './PhoneList';

export interface SettingsPageRootProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue'> {
  // sections are the groups of sections (TOKO: Umum, Cabang ...), shown as
  // the menu from `md` on and as the list on phones. Leave out what the
  // user's role cannot open.
  sections: readonly SettingsSectionGroup[];
  // value is the open section; null opens none: phones then show the list,
  // desktop shows the first section. Keep it in the URL (?section=).
  value: string | null;
  onValueChange?(details: { value: string | null }): void;
  // translations replaces the kit's texts (the menu's name, the back button).
  translations?: SettingsPageTranslations;
  ref?: Ref<HTMLDivElement>;
}

// Root is the settings page under the app's page header: from `md` on the
// grouped section menu on the left and the open section's cards (children)
// on the right; on phones the list of sections while none is open, else the
// section full screen under a back row. The children are the cards of the
// section on show (resolveSettingsSection gives it when value is null).
export function SettingsPageRoot({
  sections,
  value,
  onValueChange,
  translations,
  children,
  css,
  ...rest
}: SettingsPageRootProps) {
  const styles = useSettingsStyles();
  const texts = useTexts(settingsPageTexts, translations);
  const groups = useMemo(() => settingsGroups(sections), [sections]);
  const shown = resolveSettingsSection(groups, value);
  const open = openSettingsSection(groups, value);
  const contentId = useId();
  const state = useMemo<SettingsState>(() => ({ texts }), [texts]);
  const select = (next: string | null) => {
    if (next !== value) onValueChange?.({ value: next });
  };

  // A phone that opens a section or goes back to the list starts at the top.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (typeof matchMedia === 'function' && matchMedia('(max-width: 47.98em)').matches) scrollTo({ top: 0 });
  }, [value]);

  return (
    <SettingsContext.Provider value={state}>
      <chakra.div
        css={[styles.root, css]}
        data-open={open ? '' : undefined}
        data-value={shown?.value}
        data-testid="settings-page"
        {...rest}
      >
        <Menu groups={groups} value={shown?.value} onSelect={select} label={texts.text('sections')} controls={contentId} />
        <PhoneList groups={groups} onSelect={select} label={texts.text('sections')} />
        <chakra.div id={contentId} css={styles.content} data-testid="settings-content">
          {open && <BackRow title={open.label} label={texts.text('back')} onBack={() => select(null)} />}
          {children}
        </chakra.div>
      </chakra.div>
    </SettingsContext.Provider>
  );
}
