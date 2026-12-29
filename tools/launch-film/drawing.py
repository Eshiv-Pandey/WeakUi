"""Drawing primitives from the original Interlock studio."""

from pathlib import Path
import functools
import skia as sk
import numpy as np
from PIL import Image
from imageio_ffmpeg import get_ffmpeg_exe

A = Path.cwd() / "release/v3/assets"
X, Y = 202.5, 360
W, H = 405, 720
paper = "edeeec"
ink = "090a0a"
white = "f8f9f8"
green = "69e788"
cubic = sk.SamplingOptions(sk.CubicResampler.Mitchell())


def color(s):
    if isinstance(s, int):
        return s
    if len(s) == 6:
        s = "ff" + s
    return int(s, 16)


def paint(cl, sw=0, blur=0):
    p = sk.Paint(AntiAlias=True)
    if isinstance(cl, sk.Shader):
        p.setShader(cl)
        p.setDither(True)
    else:
        p.setColor(color(cl))
    if sw:
        p.setStyle(sk.Paint.kStroke_Style)
        p.setStrokeWidth(sw)
        p.setStrokeCap(sk.Paint.kRound_Cap)
        p.setStrokeJoin(sk.Paint.kRound_Join)
    if blur:
        p.setMaskFilter(sk.MaskFilter.MakeBlur(sk.BlurStyle.kNormal_BlurStyle, blur))
    return p


def grad(x, y, a, b, cols, stops=None):
    return sk.GradientShader.MakeLinear(
        [(x, y), (a, b)], [color(k) for k in cols], stops
    )


def rect(x, y, w, h, cl, r=0, sw=0, blur=0):
    c.drawRoundRect(sk.Rect.MakeXYWH(x, y, w, h), r, r, paint(cl, sw, blur))


def circ(x, y, r, cl, sw=0, blur=0):
    c.drawCircle(x, y, r, paint(cl, sw, blur))


def line(x, y, u, v, cl="272927", sw=0.6):
    c.drawLine(x, y, u, v, paint(cl, sw))


def plus(x, y, r, cl, sw=0.6):
    line(x - r, y, x + r, y, cl, sw)
    line(x, y - r, x, y + r, cl, sw)


def bg(cl):
    rect(-2, -2, 409, 724, cl)


faces = {
    w: sk.Typeface.MakeFromFile(str(A / (str(w) + ".ttf")))
    for w in [400, 500, 600, 700, 800, 900, "mono"]
}


@functools.lru_cache(maxsize=512)
def paths(s, w, tracking):
    f = sk.Font(faces[w], 100)
    f.setSubpixel(True)
    f.setLinearMetrics(True)
    f.setHinting(sk.FontHinting.kNone)
    g = f.textToGlyphs(s)
    wids = f.getWidths(g)
    path = sk.Path()
    dx = 0
    for glyph, adv in zip(g, wids):
        a = f.getPath(glyph)
        if a is not None:
            path.addPath(a, dx, 0)
        dx += adv + tracking * 100
    return path, dx - tracking * 100


def txt(s, x, y, size=11, cl=ink, w=500, anchor="l", sp=-0.035):
    path, width = paths(s, w, sp)
    sc = size / 100
    c.save()
    c.translate(x - width * sc * {"l": 0, "c": 0.5, "r": 1}[anchor], y + size * 0.34)
    c.scale(sc, sc)
    c.drawPath(path, paint(cl))
    c.restore()


def markpath():
    p = (
        sk.Path()
        .moveTo(12, 21)
        .lineTo(35, 44)
        .quadTo(38, 47, 41, 44)
        .lineTo(53, 32)
        .quadTo(56, 29, 59, 32)
        .lineTo(66, 39)
        .lineTo(77, 22)
        .quadTo(81, 16, 87, 16)
        .lineTo(116, 16)
        .lineTo(72, 60)
        .lineTo(24, 60)
        .quadTo(12, 60, 12, 48)
        .close()
    )
    return p


fold = markpath()
