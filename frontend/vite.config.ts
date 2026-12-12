import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * URL pública do site, usada em canonical, Open Graph, sitemap e robots.
 * Ordem: VITE_SITE_URL → domínio de produção que a Vercel injeta no build →
 * localhost.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.VITE_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:4173';
}

/** Gera robots.txt e sitemap.xml no build com a URL resolvida. */
function seoFiles(siteUrl: string): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          `  <url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>\n` +
          '</urlset>\n',
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl();
  // Disponível no index.html como %VITE_SITE_URL%.
  process.env.VITE_SITE_URL = siteUrl;

  return {
    plugins: [react(), seoFiles(siteUrl)],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    // Remove console.* e debugger do bundle de produção.
    esbuild: mode === 'production' ? { drop: ['console', 'debugger'] } : undefined,
    server: {
      // Em dev (e no preview), /api vai para o FastAPI local na porta 8000.
      proxy: { '/api': 'http://localhost:8000' },
    },
    build: {
      target: 'es2020',
      // O chunk do three.js (~220 kB gzip) só é baixado sob demanda pelo hero,
      // depois da primeira pintura; não afeta o carregamento inicial.
      chunkSizeWarningLimit: 900,
    },
  };
});
