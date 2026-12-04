/**
 * Carga el giny oficial de reserves de Doctoralia (el mismo código que facilita Doctoralia),
 * pero solo cuando el usuario se acerca a la sección de reserva. Así no penaliza la
 * velocidad de carga y no se contacta con un tercero hasta que hace falta.
 */
let loaded = false

function loadWidget() {
  if (loaded) return
  loaded = true
  ;(function ($_x, _s, id) {
    const fjs = $_x.getElementsByTagName(_s)[0]
    if (!$_x.getElementById(id)) {
      const js = $_x.createElement(_s)
      js.id = id
      js.src = 'https://platform.docplanner.com/js/widget.js'
      fjs.parentNode.insertBefore(js, fjs)
    }
  })(document, 'script', 'zl-widget-s')
}

export function initDoctoralia() {
  const target = document.getElementById('doctoralia-widget-wrap')
  if (!target) return
  if (!('IntersectionObserver' in window)) return loadWidget()
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadWidget()
        io.disconnect()
      }
    },
    { rootMargin: '600px 0px' }
  )
  io.observe(target)
}
