import { Box, Flex, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ComponentType } from 'react';
import { Code } from './Code';
import type { SiteKey } from './messages';

// Example renders one file of docs/src/examples twice: live, as a component,
// and as its source. Both come from the same .tsx file, so what you read is
// exactly what runs. Name it by file name without .tsx: <Example name="stat-grid" />.

const modules = import.meta.glob<{ default: ComponentType }>('./examples/*.tsx', { eager: true });
const sources = import.meta.glob<string>('./examples/*.tsx', { eager: true, query: '?raw', import: 'default' });

export const exampleNames = Object.keys(modules).map((p) => p.replace(/^\.\/examples\/|\.tsx$/g, ''));

export interface ExampleProps {
  name: string;
  // height gives the preview a fixed height that scrolls (full-page examples such as AppShell).
  height?: string;
  // padded=false lets the example touch the preview's edges.
  padded?: boolean;
  // center places a small example in the middle of the preview.
  center?: boolean;
}

export function Example({ name, height, padded = true, center }: ExampleProps) {
  const { t } = useT<SiteKey>();
  const mod = modules[`./examples/${name}.tsx`];
  const source = sources[`./examples/${name}.tsx`];
  if (!mod || source === undefined) {
    return (
      <Box p="4" rounded="md" bg="red.subtle" color="red.fg" my="6">
        Missing example: {name}
      </Box>
    );
  }
  const Live = mod.default;
  return (
    <Box my="6" data-testid={`example-${name}`}>
      <Box
        borderWidth="1px"
        borderColor="border"
        roundedTop="lg"
        borderBottomWidth="0"
        bg="surface"
        position="relative"
        aria-label={`${t('example.preview')}: ${name}`}
        role="region"
      >
        <Flex
          p={padded ? { base: '4', md: '6' } : '0'}
          h={height}
          overflow={height ? 'auto' : 'visible'}
          // A transform makes the preview the containing block of fixed and sticky children.
          transform={height ? 'translateZ(0)' : undefined}
          direction="column"
          align={center ? 'center' : 'stretch'}
          justify={center ? 'center' : 'flex-start'}
          minH={center ? '32' : undefined}
        >
          <Live />
        </Flex>
      </Box>
      <Box css={{ '& > [data-testid=code-block]': { roundedTop: '0' } }}>
        <Code code={source} lang="tsx" title={<Text as="span">{`examples/${name}.tsx`}</Text>} maxH="28rem" />
      </Box>
    </Box>
  );
}
