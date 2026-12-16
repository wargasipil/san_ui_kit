import { Box, Flex, Text } from '@chakra-ui/react';
import { useColorMode, useT } from '@wargasipil/san-ui-kit';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { templatePages } from './appTemplates';
import { Code } from './Code';
import type { SiteKey } from './messages';
import { frameHref } from './routes';

// Example renders one file of docs/src/snippets twice: live, as a component,
// and as its source. Both come from the same .tsx file, so what you read is
// exactly what runs. Name it by file name without .tsx: <Example name="stat-grid" />.
//
// frame="desktop" or frame="phone" runs the example alone in an iframe of
// 1280 or 390 px, scaled to fit, so the layout's real breakpoints apply (a
// narrow box alone does not change them).

const modules = import.meta.glob<{ default: ComponentType }>('./snippets/*.tsx', { eager: true });
const sources = import.meta.glob<string>('./snippets/*.tsx', { eager: true, query: '?raw', import: 'default' });

export const exampleNames = Object.keys(modules).map((p) => p.replace(/^\.\/snippets\/|\.tsx$/g, ''));

export type ExampleFrameKind = 'desktop' | 'phone';

export interface ExampleProps {
  name: string;
  // height gives the preview a fixed height that scrolls (full-page examples such as AppShell).
  height?: string;
  // padded=false lets the example touch the preview's edges.
  padded?: boolean;
  // center places a small example in the middle of the preview.
  center?: boolean;
  // frame runs the example in an iframe of a desktop or phone width.
  frame?: ExampleFrameKind;
  // frameHeight is the iframe's height in CSS pixels before scaling.
  frameHeight?: number;
  // onPage shows the preview on the grey page colour, for examples that draw
  // their own white card (a DataTable), so they show as on a list page.
  onPage?: boolean;
}

const frameSize: Record<ExampleFrameKind, { w: number; h: number }> = {
  desktop: { w: 1280, h: 760 },
  phone: { w: 390, h: 760 },
};

// ExampleFrame is the page an example's iframe loads: the example alone (a
// small example of docs/src/snippets or an app page of docs/src/examples,
// named <app>/<context>/<page>).
export function ExampleFrame({ name }: { name: string }) {
  const Live = modules[`./snippets/${name}.tsx`]?.default ?? templatePages[name];
  if (!Live) return <Text p="4">Missing example: {name}</Text>;
  return <Live />;
}

export function Framed({ name, frame, frameHeight }: { name: string; frame: ExampleFrameKind; frameHeight?: number }) {
  const { t, lang } = useT<SiteKey>();
  const { mode } = useColorMode();
  const { w } = frameSize[frame];
  const h = frameHeight ?? frameSize[frame].h;
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(frame === 'phone' ? 1 : 0.5);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  const src = `${location.pathname}${location.search}${frameHref(name, mode, lang)}`;
  return (
    <Flex ref={box} justify="center" p={frame === 'phone' ? { base: '2', md: '6' } : '0'} bg="bg.muted">
      <Box
        w={`${w * scale}px`}
        h={`${h * scale}px`}
        overflow="hidden"
        rounded={frame === 'phone' ? '2xl' : '0'}
        borderWidth={frame === 'phone' ? '1px' : '0'}
        borderColor="border"
        bg="page"
        flexShrink={0}
      >
        <iframe
          src={src}
          title={`${t(frame === 'phone' ? 'example.phone' : 'example.desktop')}: ${name}`}
          data-testid={`frame-${name}-${frame}`}
          style={{ width: w, height: h, border: 0, transform: `scale(${scale})`, transformOrigin: '0 0', display: 'block' }}
        />
      </Box>
    </Flex>
  );
}

export function Example(props: ExampleProps) {
  const { name, height, padded = true, center, frame, frameHeight, onPage } = props;
  const { t } = useT<SiteKey>();
  const mod = modules[`./snippets/${name}.tsx`];
  const source = sources[`./snippets/${name}.tsx`];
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
        bg={onPage ? 'page' : 'surface'}
        position="relative"
        overflow={frame ? 'hidden' : undefined}
        aria-label={`${t('example.preview')}: ${name}`}
        role="region"
      >
        {frame ? (
          <Framed name={name} frame={frame} frameHeight={frameHeight} />
        ) : (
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
        )}
      </Box>
      <Box css={{ '& > [data-testid=code-block]': { roundedTop: '0' } }}>
        <Code code={source} lang="tsx" title={<Text as="span">{`snippets/${name}.tsx`}</Text>} maxH="28rem" />
      </Box>
    </Box>
  );
}
