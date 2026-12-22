import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DesignProvider } from './design/index.ts';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DesignProvider>
      <App />
    </DesignProvider>
  </StrictMode>,
);
