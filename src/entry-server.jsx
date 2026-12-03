import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

/** Önrender girişi: scripts/prerender.mjs bu fonksiyonla sayfanın HTML'ini üretir. */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
