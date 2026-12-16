import { CodeBlock, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

const code = `npm install @wargasipil/san-ui-kit @chakra-ui/react @emotion/react`;

// Plain CodeBlock: mono font, copy button, no highlighting.
export default function CodeBlockBasic() {
  const { t } = useT<DemoKey>();
  return <CodeBlock code={code} language="bash" title={t('demo.code.install')} />;
}
