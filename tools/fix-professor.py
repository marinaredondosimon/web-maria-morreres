"""
La versión de Professor Regular entregada solo trae dibujadas las letras A-Z a-z y los números:
los acentos (à é ï ç ñ…) y la puntuación (. , ? ! ’ - …) existen en el mapa de caracteres pero
están VACÍOS (sin dibujo), por lo que en catalán/español se verían huecos.

Este script añade esos glifos con trazos sencillos que imitan el pincel fino de la tipografía
y exporta public/fonts/professor-regular.woff2.

Uso (requiere: pip install fonttools brotli):
    python3 tools/fix-professor.py "ruta/a/Professor Regular.ttf"
Si algún día se dispone de la versión completa de la tipografía, basta con convertirla a woff2
y sustituir el archivo (no hace falta este script).
"""
import math
import sys
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

src = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else "public/fonts/professor-regular.woff2"
font = TTFont(src)
glyf, hmtx, cmap = font["glyf"], font["hmtx"], font.getBestCmap()
glyph_set = font.getGlyphSet()
W = 30  # grosor del trazo


def rect_for(p, q, w=W):
    (x1, y1), (x2, y2) = p, q
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy) or 1
    ox, oy = -dy / n * w / 2, dx / n * w / 2
    pts = [(x1 + ox, y1 + oy), (x2 + ox, y2 + oy), (x2 - ox, y2 - oy), (x1 - ox, y1 - oy)]
    return pts


def draw_poly(pen, pts):
    # TrueType: contornos exteriores en sentido horario
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    if area > 0:
        pts = pts[::-1]
    pen.moveTo((round(pts[0][0]), round(pts[0][1])))
    for p in pts[1:]:
        pen.lineTo((round(p[0]), round(p[1])))
    pen.closePath()


def stroke(pen, pts, w=W):
    for a, b in zip(pts, pts[1:]):
        draw_poly(pen, rect_for(a, b, w))
        # unión redondeada aproximada
        draw_poly(pen, [(b[0] + math.cos(t) * w / 2, b[1] + math.sin(t) * w / 2) for t in [i * math.pi / 3 for i in range(6)]])


def dot(pen, cx, cy, r=30):
    draw_poly(pen, [(cx + math.cos(t) * r, cy + math.sin(t) * r) for t in [i * math.pi / 4 for i in range(8)]])


def arc(cx, cy, rx, ry, a0, a1, n=10):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# ---- acentos: función (pen, cx, y) ----
def a_grave(p, cx, y): stroke(p, [(cx - 38, y + 78), (cx + 18, y + 6)])
def a_acute(p, cx, y): stroke(p, [(cx - 18, y + 6), (cx + 38, y + 78)])
def a_dier(p, cx, y): dot(p, cx - 36, y + 40, 20); dot(p, cx + 36, y + 40, 20)
def a_tilde(p, cx, y): stroke(p, [(cx - 52, y + 24), (cx - 26, y + 62), (cx + 2, y + 34), (cx + 28, y + 66), (cx + 54, y + 38)], 26)
def a_cedilla(p, cx, y): stroke(p, [(cx, 0), (cx + 18, -34), (cx - 2, -66)], 26)

ACC = {"grave": a_grave, "acute": a_acute, "dier": a_dier, "tilde": a_tilde, "cedilla": a_cedilla}
# (carácter, base, acento, quitar punto de la i)
TABLE = [
    ("à", "a", "grave"), ("á", "a", "acute"), ("è", "e", "grave"), ("é", "e", "acute"),
    ("í", "i", "acute"), ("ï", "i", "dier"), ("ò", "o", "grave"), ("ó", "o", "acute"),
    ("ú", "u", "acute"), ("ü", "u", "dier"), ("ç", "c", "cedilla"), ("ñ", "n", "tilde"),
    ("À", "A", "grave"), ("Á", "A", "acute"), ("È", "E", "grave"), ("É", "E", "acute"),
    ("Í", "I", "acute"), ("Ï", "I", "dier"), ("Ò", "O", "grave"), ("Ó", "O", "acute"),
    ("Ú", "U", "acute"), ("Ü", "U", "dier"), ("Ç", "C", "cedilla"), ("Ñ", "N", "tilde"),
]


def set_glyph(ch, pen_fn, adv=None):
    name = cmap[ord(ch)]
    pen = TTGlyphPen(None)
    pen_fn(pen)
    glyf[name] = pen.glyph()
    if adv is not None:
        hmtx[name] = (adv, 0)
    g = glyf[name]
    g.recalcBounds(glyf)
    hmtx[name] = (hmtx[name][0], getattr(g, "xMin", 0))


for ch, base, acc in TABLE:
    bname = cmap[ord(base)]
    g = glyf[bname]
    g.recalcBounds(glyf)
    adv = hmtx[bname][0]
    rec = DecomposingRecordingPen(glyph_set)
    glyph_set[bname].draw(rec)
    # separar contornos
    contours, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ("closePath", "endPath"):
            contours.append(cur); cur = []
    if base == "i":  # quitar el punto original (el contorno más alto)
        def top(c): return max(p[1] for op, a in c for p in a)
        contours.sort(key=top)
        contours = contours[:-1]
    ymax = 330 if base.islower() else 650
    if base == "i": ymax = 330
    # centro x del cuerpo de la letra
    xs = [p[0] for c in contours for op, a in c for p in a]
    cx = (min(xs) + max(xs)) / 2

    def build(pen, contours=contours, acc=acc, cx=cx, ymax=ymax):
        for c in contours:
            for op, a in c:
                getattr(pen, op)(*a)
        ACC[acc](pen, cx, ymax)
    set_glyph(ch, build, adv)

# ---- puntuación ----
def P(ch, fn, adv):
    set_glyph(ch, fn, adv)

P(".", lambda p: dot(p, 44, 30), 120)
P(",", lambda p: (dot(p, 44, 30), stroke(p, [(44, 10), (24, -56)], 32)), 120)
P("’", lambda p: (stroke(p, [(60, 600), (36, 480)], 38), dot(p, 60, 596, 22)), 130)
P("'", lambda p: stroke(p, [(50, 600), (50, 480)], 38), 120)
P("-", lambda p: stroke(p, [(30, 190), (200, 200)], 26), 230)
P("–", lambda p: stroke(p, [(20, 190), (330, 200)], 26), 350)
P("—", lambda p: stroke(p, [(20, 190), (560, 200)], 26), 580)
P("·", lambda p: dot(p, 44, 190, 26), 110)
P(":", lambda p: (dot(p, 44, 30, 28), dot(p, 44, 250, 28)), 110)
P(";", lambda p: (dot(p, 44, 250, 28), dot(p, 44, 30, 28), stroke(p, [(44, 10), (24, -56)], 32)), 110)
P("!", lambda p: (stroke(p, [(44, 600), (44, 190)], 30), dot(p, 44, 30, 28)), 130)
P("¡", lambda p: (stroke(p, [(44, 380), (44, -30)], 30), dot(p, 44, 560, 28)), 130)
P("?", lambda p: (stroke(p, arc(150, 500, 110, 100, 160, -70, 10) + [(160, 340), (150, 250)], 28), dot(p, 150, 30, 28)), 300)
P("¿", lambda p: (stroke(p, arc(150, 140, 110, 100, -20, -250, 10) + [(140, 300), (150, 390)], 28), dot(p, 150, 560, 28)), 300)
P("«", lambda p: stroke(p, [(150, 330), (60, 220), (150, 110)], 26) or stroke(p, [(250, 330), (160, 220), (250, 110)], 26), 320)
P("»", lambda p: stroke(p, [(60, 330), (150, 220), (60, 110)], 26) or stroke(p, [(160, 330), (250, 220), (160, 110)], 26), 320)
P("(", lambda p: stroke(p, arc(220, 250, 130, 380, 130, 230, 10), 26), 220)
P(")", lambda p: stroke(p, arc(20, 250, 130, 380, 50, -50, 10), 26), 220)

font.flavor = "woff2"
font.save(dst)
print("OK ->", dst)
