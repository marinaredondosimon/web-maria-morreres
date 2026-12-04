import ca from './locales/ca.json'
import es from './locales/es.json'

export const LANGS = { ca, es }
export const DEFAULT_LANG = 'ca'
const STORAGE_KEY = 'maria-lang'
const LOCALE_TAG = { ca: 'ca_ES', es: 'es_ES' }

const isLang = (l) => typeof l === 'string' && Object.hasOwn(LANGS, l)
const get = (dict, key) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), dict)

function detectLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang')
  if (isLang(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {}
  return DEFAULT_LANG
}

export function t(key, lang = document.documentElement.lang) {
  return get(LANGS[lang] ?? LANGS[DEFAULT_LANG], key) ?? key
}

export function applyLang(lang) {
  if (!isLang(lang)) lang = DEFAULT_LANG
  const dict = LANGS[lang]
  document.documentElement.lang = lang

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = get(dict, el.dataset.i18n)
    if (value !== undefined) el.innerHTML = value
  })
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':')
      const value = get(dict, key)
      if (value !== undefined) el.setAttribute(attr, value)
    })
  })
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang))
  })
  const og = document.querySelector('meta[property="og:locale"]')
  if (og) og.setAttribute('content', LOCALE_TAG[lang])

  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {}
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }))
}

export function initI18n() {
  document.querySelectorAll('[data-lang]').forEach((btn) =>
    btn.addEventListener('click', () => applyLang(btn.dataset.lang))
  )
  const lang = detectLang()
  if (lang !== DEFAULT_LANG) applyLang(lang)
  else document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
}
