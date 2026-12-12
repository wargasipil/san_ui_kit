import { CodeBlock } from '@wargasipil/san-ui-kit';

const code = `npm install @wargasipil/san-ui-kit @chakra-ui/react @emotion/react`;

// Plain CodeBlock: mono font, copy button, no highlighting.
export default function CodeBlockBasic() {
  return <CodeBlock code={code} language="bash" title="Install" />;
}
