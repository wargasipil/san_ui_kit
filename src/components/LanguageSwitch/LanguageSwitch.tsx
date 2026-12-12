import { IconButton, type IconButtonProps, Menu, Portal } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useT, useTexts } from '../../i18n/context';
import { isLang, type KitKey, type Lang, langs } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { languageSwitchRecipe } from './LanguageSwitch.recipe';

// LanguageSwitch is a small menu for a header that picks the language:
// English or Bahasa Indonesia. It shows the current language code. By
// default it reads and sets SanProvider's language; value and onValueChange
// make it controlled. Its looks are the `sanLanguageSwitch` slot recipe.

export const languageSwitchTexts = {
  label: 'lang.label',
  en: 'lang.en',
  id: 'lang.id',
} as const satisfies Record<string, KitKey>;
export type LanguageSwitchTranslations = Translations<keyof typeof languageSwitchTexts>;

export interface LanguageSwitchProps extends Omit<IconButtonProps, 'size' | 'children' | 'value'> {
  size?: 'sm' | 'md' | 'lg';
  value?: Lang;
  onValueChange?(details: { value: Lang }): void;
  translations?: LanguageSwitchTranslations;
  ref?: Ref<HTMLButtonElement>;
}

export function LanguageSwitch({ size = 'sm', value, onValueChange, translations, css, ...rest }: LanguageSwitchProps) {
  const texts = useTexts(languageSwitchTexts, translations);
  const styles = useSlotStyles<typeof languageSwitchRecipe>('sanLanguageSwitch');
  const i18n = useT();
  const lang = value ?? i18n.lang;
  const choose = (next: Lang) => {
    if (onValueChange) onValueChange({ value: next });
    if (value === undefined) i18n.setLang(next);
  };
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size={size}
          // The visible code (EN) starts the name, so it matches what sighted users say.
          aria-label={`${lang.toUpperCase()}, ${texts.text('label')}: ${texts.text(lang)}`}
          title={texts.text('label')}
          data-testid="language-switch"
          css={[styles.trigger, css]}
          {...rest}
        >
          <icons.language />
          {lang.toUpperCase()}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content css={styles.content}>
            <Menu.RadioItemGroup value={lang} onValueChange={(e) => isLang(e.value) && choose(e.value)}>
              <Menu.ItemGroupLabel>{texts.text('label')}</Menu.ItemGroupLabel>
              {langs.map((l) => (
                <Menu.RadioItem key={l} value={l}>
                  {texts.text(l)}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
