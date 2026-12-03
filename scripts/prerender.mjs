// Derlemeden sonra çalışır: sayfayı sunucu tarafında bir kez render edip dist/index.html içine yazar.
// Böylece arama motorları ve paylaşım botları JavaScript çalıştırmadan gerçek içeriği görür.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const indexPath = fileURLToPath(new URL('../dist/index.html', import.meta.url));
const PLACEHOLDER = '<div id="root"></div>';

const vite = await createServer({ root, appType: 'custom', server: { middlewareMode: true }, logLevel: 'error' });

try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  const html = await readFile(indexPath, 'utf8');
  if (!html.includes(PLACEHOLDER)) throw new Error('dist/index.html içinde boş kök bulunamadı.');

  await writeFile(indexPath, html.replace(PLACEHOLDER, `<div id="root">${render()}</div>`));
  console.log('Önrender tamam: dist/index.html');
} finally {
  await vite.close();
}
