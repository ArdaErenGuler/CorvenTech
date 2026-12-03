import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Üretim derlemesinde sayfa önceden render edilmiş gelir (scripts/prerender.mjs): yeniden çizmek yerine
// mevcut HTML'e bağlanılır. Geliştirme sunucusunda (npm run dev) kök boştur, normal çizim yapılır.
if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
