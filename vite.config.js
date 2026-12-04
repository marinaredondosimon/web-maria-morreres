import { defineConfig, loadEnv } from 'vite'
import { resolve } from 'node:path'
import { readdirSync } from 'node:fs'
import i18nStatic from './tools/vite-plugin-i18n.js'

// Valor por defecto hasta que se defina el dominio real (ver .env.example)
process.env.VITE_SITE_URL ||= 'https://www.example.com'

// Páginas que existen en el proyecto pero aún no se publican: no entran en la compilación ni en el sitemap.
// Para publicar una, quítala de esta lista y enlázala desde src/partials/header.html.
const unpublished = ['recursos.html']

// Todas las páginas .html de la raíz que se publican. legal.html y 404.html quedan fuera del sitemap.
const htmlPages = readdirSync(process.cwd()).filter((f) => f.endsWith('.html') && !unpublished.includes(f))
const sitemapPages = htmlPages.filter((f) => !['legal.html', '404.html'].includes(f)).map((f) => (f === 'index.html' ? '/' : `/${f}`))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // "/" con dominio propio; "/nombre-repo/" si se publica en GitHub Pages sin dominio
    base: env.VITE_BASE || '/',
    plugins: [i18nStatic({ siteUrl: env.VITE_SITE_URL || '', pages: sitemapPages })],
    build: {
      rollupOptions: {
        input: Object.fromEntries(htmlPages.map((f) => [f.replace('.html', ''), resolve(process.cwd(), f)]))
      }
    }
  }
})
