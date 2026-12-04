import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Vite plugin: pre-renderiza en el HTML los textos del idioma por defecto (catalán)
 * a partir de src/locales/ca.json, para que buscadores y lectores vean el contenido
 * sin ejecutar JavaScript. El cambio de idioma en el navegador lo hace src/i18n.js.
 *
 *   <h1 data-i18n="hero.title"></h1>                  -> rellena el contenido (HTML permitido)
 *   <img data-i18n-attr="alt:hero.alt">               -> añade alt="..."
 *   <a data-i18n-attr="aria-label:a11y.menu;title:x"> -> varios atributos separados por ;
 *
 * Además resuelve parciales compartidos: <!-- @include nombre --> inserta src/partials/nombre.html
 * (cabecera, pie, sprite de iconos…), y genera robots.txt y sitemap.xml al hacer build.
 */
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

export default function i18nStatic({ defaultLang = 'ca', siteUrl = '', pages = ['/'] } = {}) {
  const get = (dict, key) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), dict)
  const load = () =>
    JSON.parse(readFileSync(resolve(process.cwd(), `src/locales/${defaultLang}.json`), 'utf8'))

  return {
    name: 'i18n-static',
    handleHotUpdate({ file, server }) {
      if (/src[\\/](partials|locales)[\\/]/.test(file)) server.ws.send({ type: 'full-reload' })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        html = html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_m, name) =>
          readFileSync(resolve(process.cwd(), `src/partials/${name}.html`), 'utf8')
        )
        const dict = load()
        const t = (key) => {
          const v = get(dict, key)
          if (v === undefined) throw new Error(`[i18n] Falta la clave "${key}" en ${defaultLang}.json`)
          return v
        }
        // contenido: <tag ... data-i18n="clave" ...></tag>
        html = html.replace(
          /<([a-z0-9]+)([^>]*?)\sdata-i18n="([^"]+)"([^>]*)><\/\1>/gi,
          (_m, tag, a, key, b) => `<${tag}${a} data-i18n="${key}"${b}>${t(key)}</${tag}>`
        )
        // atributos: data-i18n-attr="attr:clave;attr2:clave2"
        html = html.replace(/(<[a-z0-9]+[^>]*?)\sdata-i18n-attr="([^"]+)"/gi, (_m, head, spec) => {
          const attrs = spec
            .split(';')
            .map((p) => p.split(':'))
            .map(([attr, key]) => ` ${attr}="${escAttr(t(key))}"`)
            .join('')
          return `${head}${attrs} data-i18n-attr="${spec}"`
        })
        return html
      }
    },
    generateBundle() {
      const base = siteUrl.replace(/\/$/, '')
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`
      })
      if (base) {
        const urls = pages.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
        })
      }
    }
  }
}
