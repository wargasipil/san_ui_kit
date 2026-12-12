import { chakra, type HTMLChakraProps, IconButton, useClipboard } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { codeBlockRecipe } from './CodeBlock.recipe';

// CodeBlock shows code in the mono font with a copy button. It has no
// syntax highlighter; pass children with your own highlighted markup if
// needed. Its looks are the `sanCodeBlock` slot recipe.

export const codeBlockTexts = { copy: 'code.copy', copied: 'code.copied' } as const satisfies Record<string, KitKey>;
export type CodeBlockTranslations = Translations<keyof typeof codeBlockTexts>;

export interface CodeBlockProps extends Omit<HTMLChakraProps<'div'>, 'children' | 'title'> {
  code: string;
  // language and title are labels in the top bar.
  language?: string;
  title?: ReactNode;
  // children replaces the plain text body (pre-highlighted markup); the copy button still copies code.
  children?: ReactNode;
  // maxH makes long code scroll (a CSS length).
  maxH?: string;
  wrap?: boolean;
  size?: 'sm' | 'md' | 'lg';
  translations?: CodeBlockTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function CodeBlock({
  code,
  language,
  title,
  children,
  maxH,
  wrap = false,
  size = 'md',
  translations,
  css,
  ...rest
}: CodeBlockProps) {
  const texts = useTexts(codeBlockTexts, translations);
  const styles = useSlotStyles<typeof codeBlockRecipe>('sanCodeBlock', { size, wrap });
  const clip = useClipboard({ value: code, timeout: 1500 });
  return (
    <chakra.div data-testid="code-block" css={[styles.root, css]} {...rest}>
      <chakra.div css={styles.header}>
        {title && <chakra.span css={styles.title}>{title}</chakra.span>}
        {language && <chakra.span css={styles.language}>{language}</chakra.span>}
        <IconButton
          variant="ghost"
          size="xs"
          css={styles.copy}
          aria-label={clip.copied ? texts.text('copied') : texts.text('copy')}
          title={texts.text('copy')}
          onClick={() => clip.copy()}
          data-testid="code-copy"
          data-copied={clip.copied ? '' : undefined}
        >
          {clip.copied ? <icons.copied /> : <icons.copy />}
        </IconButton>
        <chakra.span srOnly aria-live="polite">
          {clip.copied ? texts.text('copied') : ''}
        </chakra.span>
      </chakra.div>
      <chakra.pre css={styles.body} maxH={maxH} tabIndex={0}>
        <code>{children ?? code}</code>
      </chakra.pre>
    </chakra.div>
  );
}
