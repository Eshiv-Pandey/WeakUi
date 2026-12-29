"""Portrait Interlock cut. Run from the launch studio root."""

from pathlib import Path
import math
import subprocess
import sys
from functools import lru_cache

ROOT = Path.cwd()

import drawing as art
from drawing import sk, np, Image, rect, txt, bg, circ, paint, grad, X, Y

OUT = ROOT / "release/recut"
OUT.mkdir(exist_ok=True)
CUTS = [
    0,
    7,
    14,
    21,
    29,
    37,
    46,
    56,
    67,
    79,
    92,
    106,
    122,
    139,
    157,
    177,
    198,
    221,
    246,
    273,
    303,
    339,
    420,
]
ink, blue, milk, pink, mint, sun = (
    "110d20",
    "2454ed",
    "fffaf0",
    "ffabe1",
    "68edac",
    "ffcf33",
)
stickers = [
    "mixtape",
    "checkered-daisy",
    "orbit-snail",
    "peach-planet",
    "pocket-play",
    "rainbow-arc",
    "miso-moth",
    "peach-axolotl",
]


@lru_cache(None)
def asset(name):
    return sk.Image.open(str(ROOT / "studio-v6/assets" / (name + ".png")))


def sprite(name, x, y, d, angle=0):
    im = asset(name)
    h = d * im.height() / im.width()
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.drawImageRect(im, sk.Rect.MakeXYWH(-d / 2, -h / 2, d, h), art.cubic)
    c.restore()


def logo(x, y, size, col):
    c.save()
    c.translate(x, y)
    c.scale(size / 104, size / 104)
    for _ in range(2):
        c.save()
        c.translate(-64, -64)
        c.drawPath(art.fold, paint(col))
        c.restore()
        c.rotate(180)
    c.restore()


def frame(i, p, width):
    global c
    px = np.empty((width * 16 // 9, width, 4), np.uint8)
    surface = sk.Surface.MakeRasterDirect(
        sk.ImageInfo.Make(
            width, len(px), sk.kRGBA_8888_ColorType, sk.kPremul_AlphaType
        ),
        px,
    )
    c = art.c = surface.getCanvas()
    c.scale(width / 405, width / 405)
    u = p - 0.5
    color = mint
    bg(ink)
    if i in (0, 12):
        bg(blue if i == 0 else pink)
        color = milk if i == 0 else ink
        for j in range(7):
            a = j * math.tau / 7 + u * 0.14
            sprite(
                "checkered-daisy" if not i else stickers[j],
                X + 209 * math.cos(a),
                Y + 317 * math.sin(a),
                191 if not i else 166,
                j * 31 + u * 14,
            )
    elif i in (1, 8, 17):
        ground, fg, accent = [(milk, ink, blue), (ink, mint, mint), (sun, ink, ink)][
            (1, 8, 17).index(i)
        ]
        bg(ground)
        color = accent
        for j in range(7):
            if j == 3:
                continue
            word = ["WeakUi", "Click.", "Build."][(1, 8, 17).index(i)]
            txt(
                word,
                X + (-1) ** j * u * 18,
                48 + 104 * j,
                94 if i == 1 else 127,
                fg,
                900,
                "c",
                -0.077,
            )
    elif i in (2, 10):
        bg(pink if i == 2 else blue)
        color = ink if i == 2 else milk
        for j in range(10):
            r = 60 + j * 46 + p * 19
            circ(X, Y, r, ink if i == 2 else "7195ff", 1.6)
        sprite(
            "mixtape" if i == 2 else "orbit-snail", X, 131 + u * 19, 279, -14 + u * 10
        )
        sprite(
            "pocket-play" if i == 2 else "peach-planet",
            X,
            606 - u * 19,
            264,
            13 - u * 9,
        )
    elif i in (3, 14):
        bg(ink if i == 3 else milk)
        color = mint if i == 3 else ink
        for row in range(9):
            for col in range(5):
                if row == 4 and col == 2:
                    continue
                if i == 3:
                    logo(
                        42 + 80 * col,
                        40 + row * 80,
                        46,
                        ["39334a", "564970", "8475ab"][(row + col) % 3],
                    )
                else:
                    sprite(
                        ["miso", "wick", "bud"][(row + col) % 3]
                        + ("-happy" if p * 14 > row + col else "-idle"),
                        42 + 80 * col,
                        40 + row * 80 + 5 * math.sin(5 * p + row + col),
                        68,
                    )
    elif i in (4, 11):
        bg(mint if i == 4 else sun)
        color = ink
        for j in (-1, 1):
            c.save()
            c.translate(X, Y + j * (243 - u * 24))
            c.rotate(j * 12)
            rect(-209, -123, 418, 246, ink, 34)
            txt(
                "</>" if i == 4 else ("ON" if j > 0 else "OFF"),
                0,
                0,
                156,
                milk,
                800,
                "c",
                -0.07,
            )
            c.restore()
    elif i in (5, 15):
        bg(ink if i == 5 else blue)
        color = mint if i == 5 else milk
        for j in range(5):
            for sign in [-1, 1]:
                path = sk.Path().moveTo(X, Y + sign * 73)
                path.cubicTo(
                    X,
                    Y + sign * 240,
                    (j - 2) * 148 + X + u * 94,
                    Y + sign * 147,
                    X + (j - 2) * 145,
                    Y + sign * 430,
                )
                c.drawPath(path, paint([pink, sun, mint, "9d79ff", milk][j], 36))
    elif i in (6, 13):
        bg(blue if i == 6 else pink)
        color = milk if i == 6 else ink
        sprite("miso-happy" if i == 6 else "wick-happy", X, 113 + u * 29, 340)
        txt("Pixel", X, 514 - u * 23, 152, color, 900, "c", -0.08)
        txt("Pets", X, 643 - u * 23, 167, color, 900, "c", -0.08)
    elif i in (7, 16):
        bg(milk if i == 7 else ink)
        color = ink if i == 7 else mint
        for j, name in enumerate(
            ["Icons", "Stickers", "Blocks", "", "Buttons", "Switches", "Avatars"]
        ):
            if name:
                txt(
                    name,
                    X,
                    360 + (j - 3) * 93 + u * 35,
                    68,
                    color if j in (2, 4) else ("a69fad" if i == 7 else "70687f"),
                    700,
                    "c",
                    -0.06,
                )
    elif i == 9:
        bg(blue)
        color = milk
        for j in (-1, 1):
            logo(X, Y + j * (336 - 30 * u), 535, mint)
    elif i == 18:
        bg(grad(0, 0, 0, 720, ["161036", "6247f3", "ff8aba", "ffcf6c"]))
        color = milk
        for j in range(55):
            art.plus((j * 151 + u * 21) % 405, (j * j * 37) % 300, 1 + j % 4, milk, 1.5)
        for j in range(18):
            x = j * 27 - 25 - u * 25
            y = 570 + 65 * math.sin(j * 14)
            rect(x, y, 28, 250, ink)
            for k in range(5):
                if (j + k) % 3:
                    rect(x + 7, y + 10 + k * 20, 6, 9, sun)
    elif i == 19:
        bg(mint)
        color = milk
        rect(32, 112, 341, 496, ink, 26)
        for j, col in enumerate([pink, sun, mint]):
            circ(63 + j * 21, 144, 6, col)
        txt("WeakUi", X, 221, 60, milk, 700, "c", -0.06)
        txt("React components", X, 269, 21, mint, 500, "c")
        rect(81, 453, 243, 64, milk, 32)
        txt("Copy code" if p < 0.56 else "Copied!", X, 485, 23, ink, 600, "c")
        art.plus(X, 560, 9, mint, 2)
    elif i == 20:
        bg(blue)
        color = milk
        for j in range(8):
            a = j * math.pi / 4 + u * 0.24
            r = 1 + 0.54 * p**3
            sprite(
                stickers[j],
                X + 201 * r * math.cos(a),
                Y + 315 * r * math.sin(a),
                156,
                j * 13 - 38,
            )
    elif i == 21:
        t = 1 - (1 - min(1, max(0, (p - 0.14) * 4))) ** 4
        logo(X - 105 * t, Y, 54, mint)
        if t:
            c.save()
            c.clipRect(sk.Rect.MakeXYWH(X - 64, Y - 50, t * 239, 100))
            txt("WeakUi", X - 64, Y, 60, milk, 700, "l", -0.065)
            c.restore()
    if i != 21:
        logo(X, Y, 54, color)
    surface.flushAndSubmit()
    return px


if __name__ == "__main__":
    board = Image.new("RGB", (6 * 180, 4 * 320))
    for i in range(len(CUTS) - 1):
        board.paste(Image.fromarray(frame(i, 0.65, 180)), (i % 6 * 180, i // 6 * 320))
    board.save(OUT / "shots.jpg", quality=93)
    if "render" in sys.argv:
        ff = art.get_ffmpeg_exe()
        master = OUT / "V3-picture.mp4"
        args = [
            ff,
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "-s",
            "2160x3840",
            "-r",
            "60",
            "-i",
            "-",
            "-filter_threads",
            "2",
            "-vf",
            "scale=out_color_matrix=bt709,format=yuv420p",
            "-colorspace",
            "bt709",
            "-color_trc",
            "bt709",
            "-color_primaries",
            "bt709",
            "-c:v",
            "libx264",
            "-threads",
            "4",
            "-preset",
            "veryfast",
            "-tune",
            "zerolatency",
            "-crf",
            "13",
            str(master),
        ]
        with subprocess.Popen(args, stdin=subprocess.PIPE) as proc:
            for i, (a, b) in enumerate(zip(CUTS, CUTS[1:])):
                print(i, flush=True)
                for k in range(b - a):
                    proc.stdin.write(memoryview(frame(i, k / (b - a - 1), 2160)))
        if proc.returncode:
            raise RuntimeError("V3 encode failed")
