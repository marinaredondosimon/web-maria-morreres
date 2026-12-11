import { initI18n, t } from './i18n.js'
import { initDoctoralia } from './doctoralia.js'
import './styles/main.css'

initI18n()
document.documentElement.classList.remove('i18n-pending')
initDoctoralia()

// Año del pie de página
const year = document.getElementById('year')
if (year) year.textContent = new Date().getFullYear()

// Menú móvil (accesible: etiqueta cambiante, Escape, foco y contenido de fondo inerte)
const toggle = document.querySelector('.menu-toggle')
const nav = document.getElementById('main-nav')
if (toggle && nav) {
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true'
  const background = () => document.querySelectorAll('main, footer, .skip-link')
  const syncLabel = () => toggle.setAttribute('aria-label', t(isOpen() ? 'a11y.menuClose' : 'a11y.menu'))
  const setOpen = (open, { returnFocus = false } = {}) => {
    document.documentElement.classList.add('nav-animated')
    toggle.setAttribute('aria-expanded', String(open))
    document.body.classList.toggle('menu-open', open)
    background().forEach((el) => (el.inert = open))
    syncLabel()
    if (!open && returnFocus) toggle.focus()
  }
  toggle.addEventListener('click', () => setOpen(!isOpen()))
  nav.addEventListener('click', (e) => e.target.closest('a') && setOpen(false))
  document.addEventListener('keydown', (e) => e.key === 'Escape' && isOpen() && setOpen(false, { returnFocus: true }))
  document.addEventListener('langchange', syncLabel)
  // Si se ensancha la ventana con el menú abierto, se cierra
  window.matchMedia('(min-width: 1261px)').addEventListener('change', (e) => e.matches && isOpen() && setOpen(false))
}

// Marca la página actual en el menú (funciona con URL base distinta de "/")
{
  const norm = (path) => path.replace(/index\.html$/, '').replace(/\/$/, '') || '/'
  const here = norm(location.pathname)
  document.querySelectorAll('#main-nav a[href]').forEach((a) => {
    if (a.classList.contains('btn')) return
    if (norm(new URL(a.href, location.href).pathname) === here) a.setAttribute('aria-current', 'page')
  })
}

// Cabecera con sombra al hacer scroll
const header = document.querySelector('.site-header')
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
}

// Aparición suave de bloques (respeta prefers-reduced-motion vía CSS)
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible')
          io.unobserve(e.target)
        }
      }),
    { threshold: 0.12 }
  )
  // Lo que ya está a la vista al cargar se queda como está: ocultarlo y volver a mostrarlo se vería como un parpadeo.
  const fold = window.innerHeight * 0.92
  document.querySelectorAll('.photo, .support-card, .resource-card, .note-card, .paper-article').forEach((el) => {
    if (el.getBoundingClientRect().top < fold) return
    el.classList.add('reveal')
    io.observe(el)
  })
}
