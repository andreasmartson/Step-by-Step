import { defineConfig, type Plugin } from 'vite';

/**
 * Turvalisus: avaldatud leht tohib laadida ainult oma faile ega saa andmeid kuhugi saata.
 * Lisatakse ainult tootmisversioonile (npm run build), sest arendusserver vajab
 * automaatseks uuendamiseks WebSocket-ühendust.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const securityHeaders = (): Plugin => ({
  name: 'security-headers',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY }, injectTo: 'head-prepend' },
  ],
});

export default defineConfig({
  // Suhteline baas: töötab GitHub Pages'is olenemata repositooriumi nimest.
  base: './',
  plugins: [securityHeaders()],
});
