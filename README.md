# Web de Maria Morreres · Psicòloga general sanitària

Web multipágina editorial, cálida y artesanal (crema, verdes y burdeos; fotos con celo *washi tape*) para
Maria Morreres. Bilingüe **catalán / español** con selector de idioma, reserva integrada con
**Doctoralia** y lista para publicar.

- **Stack:** HTML + CSS + JavaScript sin framework, empaquetado con [Vite](https://vite.dev). Sin dependencias en producción.
- **Idioma por defecto:** catalán. El español se carga con el selector **CA / ES** (se recuerda en el navegador) o con `?lang=es`.
- **SEO:** el HTML se genera ya con el texto en catalán (los buscadores no necesitan ejecutar JavaScript), `robots.txt`, `sitemap.xml`, datos estructurados `Psychologist` y Open Graph.

## Empezar

```bash
npm install
npm run dev        # servidor local en http://localhost:5173
npm run build      # genera la carpeta dist/ lista para subir
npm run preview    # prueba local de lo que se ha generado
```

Requiere Node 20.19 o superior (recomendado 22).

## Menú

Sobre mi · Acompanyament, más el botón «Reserva una sessió», que es el único acceso a la página de Contacte y reserva. El logotipo lleva a la portada.

## Estructura

```
index.html              Inici (portada: hero, presentación, áreas, avance de «Sobre mi», cita)
sobre-mi.html           Sobre mi
acompanyament.html      Acompanyament (infancia, adolescencia, adultos, cómo empezar) + Preguntes freqüents
recursos.html           Recursos descargables + Reflexions (SIN PUBLICAR: no se enlaza desde ningún sitio y no entra en la compilación)
contacte.html           Contacte i reserva (widget de Doctoralia)
legal.html              Aviso legal, privacidad y cookies (pendiente de redactar)
src/
  partials/             Trozos compartidos: header, footer, sprite de iconos, franja de reserva (cta)…
  main.js               Menú móvil, página activa, animaciones suaves, arranque
  i18n.js               Cambio de idioma CA/ES
  doctoralia.js         Carga diferida del widget de Doctoralia
  locales/ca.json       TODOS los textos en catalán
  locales/es.json       TODOS los textos en español
  styles/               tokens (colores), fuentes, base, componentes, secciones
public/
  fonts/                Swiss 721 (14 pesos) y Professor, en woff2
  images/               Fotografías optimizadas (800 y 1600 px)
  recursos/             PDFs descargables (ver más abajo)
  logo-maria.svg        Logotipo (burdeos) · logo-maria-crema.svg (sobre fondos oscuros)
tools/
  vite-plugin-i18n.js   Inserta los partials, pre-renderiza el catalán y genera sitemap/robots
  fix-professor.py      Añade los acentos y la puntuación que faltan en Professor
.github/workflows/      Despliegue automático a GitHub Pages
```

## Cómo editar contenido

**Menú, cabecera y pie.** Se editan una sola vez en `src/partials/header.html` y `footer.html` y se aplican a todas las páginas.
**Nueva página.** Copia una página existente (p. ej. `sobre-mi.html`), cambia su contenido y la clave `meta.*` de título/descripción en los `locales`, y añade el enlace en `header.html`. Entra sola en el sitemap.

**Textos.** Todo está en `src/locales/ca.json` y `src/locales/es.json`. Cada elemento del HTML lleva
`data-i18n="seccion.clave"`. Para cambiar un texto, edita la misma clave en los dos archivos.
(Se permite HTML básico como `<br>` o `<em>`.)

**Publicar «Recursos i reflexions».** La página está hecha pero desconectada (solo se ve en el servidor de desarrollo). Para publicarla: quita `recursos.html` de la lista `unpublished` en `vite.config.js`
(así entra en la compilación y en el sitemap), quita `<meta name="robots" content="noindex">` de `recursos.html`, vuelve a añadir el enlace en `src/partials/header.html` (clave `nav.resources`)
y, en la portada, cambia el aviso «properament» (`outside.soon`) por los dos botones a `recursos.html` (textos nuevos: `outside.cta1`/`cta2`).

**Colores.** `src/styles/tokens.css`. El burdeos `#3c1115` es el del logotipo.

**Tipografías.** *Swiss 721* es la principal (todos los pesos). *Professor* se usa solo para textos
cortos y especiales (citas, notas a mano) con la clase `.handnote` o `font-family: var(--font-hand)`.

**Fotos con celo.** Cualquier `<figure class="photo tape-top tape--sand">` lleva marco de papel y cinta.
Variantes: `tape-top` (posición) y `tape--sand` / `tape--burgundy` (color).
La inclinación se controla con `style="--rot: -1.6deg"`.

**Fotos con líneas a mano.** Alternativa al celo: `<figure class="photo photo--sketch" style="--rot: -1deg">` (foto plana con cuatro trazos irregulares alrededor).
Color de los trazos: burdeos por defecto, o `sketch--sage` / `sketch--cream` (este último para fondos oscuros).

**Palabras a mano en titulares.** Envuelve la frase en `<span class="hand-accent">…</span>` (dentro del texto del `locales`) para usar *Professor*;
añade `hand-accent--underline` para el subrayado a mano que ocupa todo el ancho de la frase.

**Recursos descargables.** Copia el PDF en `public/recursos/` y, en `recursos.html`, en el enlace `.resource-dl`
del recurso: cambia `href="#"` por la ruta del PDF, quita `aria-disabled="true"` y cambia el texto de
«Properament» a `resources.download` (`data-i18n="resources.download"`).

**Datos pendientes de confirmar.** Los bloques con el atributo `hidden` y `data-pending` (en `sobre-mi.html`, `acompanyament.html` y `contacte.html`)
no se muestran hasta que se completen (nº de colegiación, duración de la sesión, política de cancelación,
sesiones en línea, ubicaciones, correo e Instagram). Completa el texto en los dos `locales/*.json`
y elimina el atributo `hidden`.

## Doctoralia

El widget oficial (`maria-morreres`) está en la página **Contacte i reserva** (`contacte.html`). Se carga al acercarse a esa
sección para no ralentizar la página. Todos los botones «Reserva una sessió» llevan hasta él.
Cuando se disponga de la URL directa de la agenda, puede añadirse a los botones.

## Publicar en GitHub

```bash
git add .
git commit -m "Primera versión de la web"
git branch -M main
git remote add origin https://github.com/USUARIO/REPOSITORIO.git
git push -u origin main
```

Con `.github/workflows/deploy.yml` la web se publica sola en GitHub Pages:

1. En GitHub: **Settings → Pages → Source: GitHub Actions**.
2. En **Settings → Secrets and variables → Actions → Variables** crea:
   - `VITE_SITE_URL` → la URL final (por ejemplo `https://www.mariamorreres.com`).
   - `VITE_BASE` → `/` con dominio propio, o `/NOMBRE-DEL-REPOSITORIO/` si se usa la URL de github.io.
3. Si se usa dominio propio, añádelo en Settings → Pages.

En local puedes copiar `.env.example` a `.env` para probar estas variables.

## ⚠️ Pendientes antes de publicar

- **Licencia de tipografías:** *Swiss 721* y *Professor* son tipografías con licencia. Para subirlas a GitHub, usar un
  **repositorio privado** o confirmar que la licencia permite el uso web. `Professor` se ha modificado con
  `tools/fix-professor.py` (la versión entregada no traía acentos ni puntuación).
- **Textos legales:** `legal.html` es un marcador de posición. Redactar aviso legal, privacidad y cookies
  (el widget de Doctoralia es un servicio de terceros) y valorar un banner de consentimiento.
- **Dominio y URL final** (`VITE_SITE_URL`), para canonical, sitemap y Open Graph.
- **Datos pendientes** del apartado anterior, PDFs de los recursos y revisión y aprobación de los textos
  (el briefing indica que son propuestas editables).
- **Español:** la traducción es una propuesta; conviene que la revise Maria.
- Añadir en Google Search Console el sitemap cuando la web esté publicada.
