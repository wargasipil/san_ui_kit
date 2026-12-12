import { Box, Flex, IconButton, Text, useClipboard } from '@chakra-ui/react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/context';

// CodeBlock shows code in the mono font with a copy button. It has no
// syntax highlighter; pass children with your own highlighted markup if needed.

export interface CodeBlockProps {
  code: string;
  // language and title are labels in the top bar.
  language?: string;
  title?: ReactNode;
  // children replaces the plain text body (pre-highlighted markup); the copy button still copies code.
  children?: ReactNode;
  // maxH makes long code scroll (a CSS length).
  maxH?: string;
  wrap?: boolean;
}

export function CodeBlock({ code, language, title, children, maxH, wrap }: CodeBlockProps) {
  const { t } = useT();
  const clip = useClipboard({ value: code, timeout: 1500 });
  return (
    <Box borderWidth="1px" borderColor="border" rounded="md" bg="bg.subtle" overflow="hidden" data-testid="code-block">
      <Flex align="center" gap="2" px="3" py="1" borderBottomWidth="1px" borderColor="border" minH="9">
        {title && (
          <Text fontSize="xs" fontWeight="medium" color="ink" truncate>
            {title}
          </Text>
        )}
        {language && (
          <Text fontSize="xs" color="ink.muted" fontFamily="mono">
            {language}
          </Text>
        )}
        <IconButton
          ms="auto"
          variant="ghost"
          size="xs"
          aria-label={clip.copied ? t('code.copied') : t('code.copy')}
          title={t('code.copy')}
          onClick={() => clip.copy()}
          data-testid="code-copy"
          data-copied={clip.copied ? '' : undefined}
        >
          {clip.copied ? <CheckIcon /> : <CopyIcon />}
        </IconButton>
        <Text as="span" srOnly aria-live="polite">
          {clip.copied ? t('code.copied') : ''}
        </Text>
      </Flex>
      <Box
        as="pre"
        m="0"
        p="3"
        fontFamily="mono"
        fontSize="sm"
        lineHeight="1.6"
        color="ink"
        overflow="auto"
        maxH={maxH}
        whiteSpace={wrap ? 'pre-wrap' : 'pre'}
        wordBreak={wrap ? 'break-word' : undefined}
        tabIndex={0}
      >
        <code>{children ?? code}</code>
      </Box>
    </Box>
  );
}
