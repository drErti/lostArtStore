import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts (latin subsets cover Albanian ë / ç)
import '@fontsource/big-shoulders/latin-700.css';
import '@fontsource/big-shoulders/latin-800.css';
import '@fontsource/big-shoulders/latin-900.css';
import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import '@fontsource/mansalva/latin-400.css';
import './styles/index.css';

import './i18n';
import { applySettingsToDocument, useSettings } from './store/settings';
import { routes } from './routes';
import App from './App';

// Start fetching the landing page chunk in parallel with React booting.
if (window.location.pathname === '/') void routes.home();

applySettingsToDocument(useSettings.getState());
useSettings.subscribe((s) => applySettingsToDocument(s));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
