import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { PROD_CSP, PREVIEW_CSP_HEADER } from './shared/csp';

function injectProdCspPlugin(): Plugin {
  return {
    name: 'inject-prod-csp',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: PROD_CSP,
          },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';
  return {
    // En desarrollo usamos la raíz, en producción el sub‑directorio
    base: isProd ? '/bela-and-luna-petshop/' : '/',
    plugins: [react(), injectProdCspPlugin()],
    resolve: { alias: { '@': path.resolve(__dirname, '.') } },
    // En preview aplicamos CSP headers equivalentes a producción + frame-ancestors
    preview: { headers: { 'Content-Security-Policy': PREVIEW_CSP_HEADER } },
  };
});