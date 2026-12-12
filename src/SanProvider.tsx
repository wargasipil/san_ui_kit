import { ChakraProvider, type SystemContext } from '@chakra-ui/react';
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { KitToaster } from './components/Toast';
import { I18nContext, type I18nState } from './i18n/context';
import { isLang, type Lang, type Messages, mergeMessages, kitMessages } from './i18n/translate';
import { ConfirmHost } from './patterns/ConfirmDialog';
import {
  applyColorMode,
  COLOR_MODE_KEY,
  type ColorModeSetting,
  readStoredColorMode,
  resolveColorMode,
  storeColorMode,
  systemPrefersDark,
} from './theme/colorMode';
import { ColorModeContext, type ColorModeState } from './theme/colorModeContext';
import { system as kitSystem } from './system';

export const LANG_KEY = 'san-ui-kit-lang';

export interface SanProviderProps {
  children?: ReactNode;
  // colorMode makes the mode controlled (Storybook, tests); leave it unset
  // and the provider keeps the user's choice in localStorage.
  colorMode?: ColorModeSetting;
  defaultColorMode?: ColorModeSetting;
  onColorModeChange?(setting: ColorModeSetting): void;
  colorModeStorageKey?: string;
  // lang works the same way: controlled when set, else kept in localStorage.
  lang?: Lang;
  defaultLang?: Lang;
  onLangChange?(lang: Lang): void;
  langStorageKey?: string;
  // messages are the app's own texts (see defineMessages); they may also
  // reword a kit text by using the same key.
  messages?: Partial<Record<Lang, Messages>>;
  // system replaces the kit's Chakra system (for an app that extends it).
  system?: SystemContext;
  // toaster and confirmHost mount the toaster for notify() and the host for
  // confirm(); turn them off when the app mounts its own.
  toaster?: boolean;
  confirmHost?: boolean;
}

function readStoredLang(key: string): Lang | null {
  try {
    const v = globalThis.localStorage?.getItem(key);
    return isLang(v) ? v : null;
  } catch {
    return null;
  }
}

// useLayoutEffect warns during server rendering; fall back to useEffect there.
const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

// SanProvider is the root of an app using the kit: Chakra with the kit's
// system, colour mode (light / dark / system), language (en / id), the
// toaster and the confirm() host.
export function SanProvider({
  children,
  colorMode,
  defaultColorMode = 'system',
  onColorModeChange,
  colorModeStorageKey = COLOR_MODE_KEY,
  lang,
  defaultLang = 'en',
  onLangChange,
  langStorageKey = LANG_KEY,
  messages,
  system = kitSystem,
  toaster = true,
  confirmHost = true,
}: SanProviderProps) {
  const [storedSetting, setStoredSetting] = useState<ColorModeSetting>(
    () => readStoredColorMode(colorModeStorageKey) ?? defaultColorMode,
  );
  const [systemDark, setSystemDark] = useState(systemPrefersDark);
  const setting = colorMode ?? storedSetting;
  const mode = resolveColorMode(setting, systemDark);

  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Applied before paint, so switching never shows a frame in the old mode.
  useIsoLayoutEffect(() => applyColorMode(mode), [mode]);

  const setColorMode = useCallback(
    (next: ColorModeSetting) => {
      if (colorMode === undefined) {
        storeColorMode(next, colorModeStorageKey);
        setStoredSetting(next);
      }
      onColorModeChange?.(next);
    },
    [colorMode, colorModeStorageKey, onColorModeChange],
  );

  const colorModeState = useMemo<ColorModeState>(
    () => ({
      setting,
      mode,
      setColorMode,
      toggleColorMode: () => setColorMode(mode === 'dark' ? 'light' : 'dark'),
    }),
    [setting, mode, setColorMode],
  );

  const [storedLang, setStoredLang] = useState<Lang>(() => readStoredLang(langStorageKey) ?? defaultLang);
  const currentLang = lang ?? storedLang;

  useIsoLayoutEffect(() => {
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  const setLang = useCallback(
    (next: Lang) => {
      if (lang === undefined) {
        try {
          globalThis.localStorage?.setItem(langStorageKey, next);
        } catch {
          // storage unavailable: the choice lasts for this page only
        }
        setStoredLang(next);
      }
      onLangChange?.(next);
    },
    [lang, langStorageKey, onLangChange],
  );

  const dicts = useMemo(() => mergeMessages(kitMessages, messages), [messages]);
  const i18n = useMemo<I18nState>(() => ({ lang: currentLang, setLang, dicts }), [currentLang, setLang, dicts]);

  return (
    <ChakraProvider value={system}>
      <ColorModeContext.Provider value={colorModeState}>
        <I18nContext.Provider value={i18n}>
          {children}
          {toaster && <KitToaster />}
          {confirmHost && <ConfirmHost />}
        </I18nContext.Provider>
      </ColorModeContext.Provider>
    </ChakraProvider>
  );
}
