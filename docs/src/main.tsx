import { SanProvider } from '@wargasipil/san-ui-kit';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { siteMessages } from './messages';
import './site.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SanProvider messages={siteMessages}>
      <App />
    </SanProvider>
  </StrictMode>,
);
