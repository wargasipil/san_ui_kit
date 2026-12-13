import { SanProvider } from '@wargasipil/san-ui-kit';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ExampleFrame } from './Example';
import { docsMessages } from './allMessages';
import { frameFromHash } from './routes';
import './site.css';

// #/frame/<example> renders one example alone, for the iframes of Example's
// `frame` (the parent page passes its colour mode and language). A link from
// one example to another (a product's manufacturer) changes the frame route:
// the frame then loads that example.
const frame = frameFromHash(location.hash);
if (frame) addEventListener('hashchange', () => frameFromHash(location.hash) && location.reload());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {frame ? (
      <SanProvider messages={docsMessages} colorMode={frame.mode} lang={frame.lang}>
        <ExampleFrame name={frame.name} />
      </SanProvider>
    ) : (
      <SanProvider messages={docsMessages}>
        <App />
      </SanProvider>
    )}
  </StrictMode>,
);
