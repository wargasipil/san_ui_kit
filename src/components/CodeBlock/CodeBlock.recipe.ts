import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of CodeBlock, registered in the kit's system as `sanCodeBlock`.
export const codeBlockRecipe = defineSlotRecipe({
  className: 'san-code-block',
  slots: ['root', 'header', 'title', 'language', 'copy', 'body'],
  base: {
    root: { borderWidth: '1px', borderColor: 'border', rounded: 'md', bg: 'bg.subtle', overflow: 'hidden' },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      px: '3',
      py: '1',
      borderBottomWidth: '1px',
      borderColor: 'border',
      minH: '9',
    },
    title: { textStyle: 'xs', fontWeight: 'medium', color: 'ink', truncate: true },
    language: { textStyle: 'xs', color: 'ink.muted', fontFamily: 'mono' },
    copy: { ms: 'auto' },
    body: { m: '0', p: '3', fontFamily: 'mono', lineHeight: '1.6', color: 'ink', overflow: 'auto' },
  },
  variants: {
    size: {
      sm: { body: { textStyle: 'xs' } },
      md: { body: { textStyle: 'sm' } },
      lg: { body: { textStyle: 'md' } },
    },
    // wrap breaks long lines instead of scrolling sideways.
    wrap: {
      true: { body: { whiteSpace: 'pre-wrap', wordBreak: 'break-word' } },
      false: { body: { whiteSpace: 'pre' } },
    },
  },
  defaultVariants: { size: 'md', wrap: false },
});
