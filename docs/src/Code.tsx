import { CodeBlock } from '@wargasipil/san-ui-kit';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { langOf, type Lines, tokenize } from './highlight';

// Code shows a block of code in the kit's CodeBlock (copy button, mono
// font), highlighted by Shiki once it has loaded; until then, plain text.

export interface CodeProps {
  code: string;
  lang?: string;
  title?: ReactNode;
  maxH?: string;
}

function render(lines: Lines): ReactNode {
  return lines.map((line, i) => (
    <span key={i} className="line">
      {line.map((tok, j) => (
        <span key={j} className="tok" style={(tok.htmlStyle ?? { color: tok.color }) as CSSProperties}>
          {tok.content}
        </span>
      ))}
      {i < lines.length - 1 ? '\n' : null}
    </span>
  ));
}

export function Code({ code, lang, title, maxH }: CodeProps) {
  const text = code.replace(/\n+$/, '');
  const shikiLang = langOf(lang);
  const [lines, setLines] = useState<{ text: string; lines: Lines } | null>(null);

  useEffect(() => {
    if (!shikiLang) return;
    let live = true;
    tokenize(text, shikiLang).then(
      (l) => live && setLines({ text, lines: l }),
      () => {
        // a failed highlighter leaves the plain text in place
      },
    );
    return () => {
      live = false;
    };
  }, [text, shikiLang]);

  const body = lines && lines.text === text ? render(lines.lines) : undefined;
  return (
    <CodeBlock code={text} language={lang} title={title} maxH={maxH}>
      {body}
    </CodeBlock>
  );
}
