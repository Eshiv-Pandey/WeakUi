"""Original instrumental and Foley pass for both cuts, using the studio CC0 samples."""

from functools import lru_cache
import math
import subprocess
import wave
from picture import ROOT, OUT, CUTS, art, np

FF = art.get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(2912)


def read(path):
    data = subprocess.check_output(
        [
            FF,
            "-v",
            "error",
            "-i",
            str(path),
            "-ar",
            "48000",
            "-ac",
            "2",
            "-f",
            "f32le",
            "-",
        ]
    )
    return np.frombuffer(data, "<f4").reshape(-1, 2)


@lru_cache(None)
def sample(name):
    a = read(ROOT / "release/v3/score/instruments" / (name + ".wav")).mean(axis=1)
    a = a / max(abs(a).max(), 0.0001)
    return a[max(0, np.argmax(abs(a) > 0.025) - 20) :]


def place(bus, at, y, level, pan=0):
    start = round(at * SR)
    n = min(len(bus) - start, len(y))
    if n <= 0:
        return
    t = np.arange(n) / SR
    edge = np.minimum(1, np.minimum(t / 0.0006, (t[-1] - t) / 0.012))
    gains = np.sqrt(1 + np.array([-1, 1]) * np.asarray(pan).reshape(-1, 1)[:n])
    bus[start : start + n] += (edge * y[:n] * level)[:, None] * gains


def hit(bus, at, name, level, rate=1, d=0.35, pan=0):
    a = sample(name)
    t = np.arange(round(SR * d)) / SR
    y = np.interp(t * SR * rate, np.arange(len(a)), a, right=0)
    place(bus, at, y * np.exp(-1.4 * t / d), level, pan)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def glide(at, f, g, d, level, pan=0):
    t = np.arange(round(SR * d)) / SR
    phase = 2 * math.pi * (g * t + (f - g) * d / 6 * (1 - np.exp(-6 * t / d)))
    place(
        fx,
        at,
        (np.sin(phase) + 0.23 * np.sin(phase * 2)) * np.exp(-5 * t / d),
        level,
        pan,
    )


def sweep(end, d, p, level):
    t = np.arange(round(SR * d)) / SR
    u = t / d
    noise = rng.normal(size=len(t))
    soft = np.convolve(noise, np.hanning(27) / 9, "same")
    soft -= np.convolve(soft, np.ones(94) / 94, "same")
    place(fx, end - d, soft * np.sin(math.pi * u**2) ** 2, level, p * (2 * u - 1))


def chime(at):
    for j, m in enumerate((62, 69, 76, 78)):
        for delay, v in [(0, 0.127), (0.19, 0.031), (0.38, 0.012)]:
            hit(
                fx, at + 0.044 * j + delay, "ep", v, hz(m) / 131, 0.84, (j - 1.5) * 0.28
            )


def score(short):
    # Two-second bars. Pull the rhythm out under the neon and the final reveal.
    harmony = [
        (38, [57, 61, 64, 66]),
        (35, [54, 57, 61, 62]),
        (31, [54, 57, 59, 62]),
        (33, [55, 59, 62, 64]),
    ]
    for bar in range(3 if short else 13):
        root, notes = harmony[bar % 4]
        start = 2 * bar
        for step in range(16):
            at = start + step * 0.125 + 0.014 * (step % 2)
            if at >= (5.36 if short else 25.24) or (not short and 16.92 < at < 18.96):
                continue
            sparse = not short and (at < 1.92 or 11 <= at < 13 or 21 <= at < 22.9)
            if step in (0, 6, 10, 13):
                for j, m in enumerate(notes):
                    hit(
                        music,
                        at + 0.009 * j,
                        "ep",
                        0.116 if step == 0 else 0.076,
                        hz(m) / 131,
                        0.64 if step == 0 else 0.22,
                        (j - 1.5) * 0.29,
                    )
            if step in (0, 7, 10, 14):
                m = root + {0: 0, 7: 12, 10: 0, 14: 7}[step]
                d = 0.55 if not step else 0.21
                hit(music, at, "bass", 0.25, hz(m) / 104, d)
                t = np.arange(round(d * SR)) / SR
                place(
                    music,
                    at,
                    np.sin(2 * math.pi * hz(m) * t)
                    * (1 - np.exp(-t * 45))
                    * np.exp(-t * 4),
                    0.138,
                )
            if sparse:
                continue
            if step in ((0, 6, 8, 11) if bar % 2 else (0, 3, 8, 14)):
                hit(music, at, "kick", 0.48, 0.95)
            if step in (4, 12):
                hit(music, at, "snare", 0.22, 1.13, 0.19)
                hit(music, at + 0.012, "clap1", 0.14, 1, 0.17, 0.21)
            if step % 2 == 0 or step in (7, 15):
                hit(
                    music,
                    at,
                    "hh1" if step % 4 else "hh2",
                    0.094 if step % 4 == 2 else 0.041,
                    rng.uniform(0.94, 1.08),
                    0.095,
                    rng.uniform(-0.47, 0.47),
                )
            if step in (2, 5, 9, 15) and bar % 3 != 2:
                m = notes[(step + bar) % 4] + 12
                hit(music, at, "clav", 0.085, hz(m) / 262, 0.14, -0.29)
                hit(music, at + 0.1875, "clav", 0.023, hz(m) / 262, 0.21, 0.45)


def effects(short):
    if short:
        for j, frame in enumerate(CUTS[:-1]):
            at = frame / 60
            pan = 0.19 * (-1) ** j
            hit(fx, at, "rim", 0.31, 1.45 - j * 0.026, 0.059, pan)
            hit(fx, at + 0.008, "ghost", 0.078, 1.3, 0.065, -pan)
            glide(at, 830 - j * 19, 233 - j * 6, 0.094, 0.12, pan)
        for at in (92 / 60, 198 / 60, 246 / 60, 339 / 60):
            sweep(at, 0.29, 0.6, 0.19)
            glide(at, 174, 49, 0.36, 0.22)
        glide(4.83, 570, 1260, 0.113, 0.092)
        chime(5.84)
    else:
        fx[:] = read(ROOT / "release/v7/WeakUi-V7-SFX.wav") * 0.78
        for j, at in enumerate((2, 4, 6.5, 9, 13, 15, 17, 19, 21, 23, 25.5)):
            sweep(at, 0.26 if j % 2 else 0.39, 0.73 * (-1) ** j, 0.16)
            glide(at, 180, 51, 0.29, 0.155)
        for start, count, dt in [
            (4.55, 5, 0.132),
            (5.6, 5, 0.096),
            (7.2, 8, 0.135),
            (19.2, 6, 0.1),
            (20.1, 6, 0.1),
            (23.97, 2, 0.07),
        ]:
            for j in range(count):
                hit(
                    fx,
                    start + j * dt,
                    "rim",
                    0.146,
                    1.7 - j * 0.087,
                    0.047,
                    0.75 - j * 1.5 / (count - 1),
                )
        for at in (12, 13.4, 13.95, 14.47, 16, 17.15, 17.45, 17.75, 23.97):
            hit(fx, at, "ghost", 0.19, 1.44, 0.062, -0.16)
            hit(fx, at + 0.037, "rim", 0.105, 1.02, 0.048, 0.16)
        chime(26.03)


def write(path, data):
    with wave.open(str(path), "wb") as w:
        w.setparams((2, 3, SR, 0, "NONE", "NONE"))
        pcm = np.rint(data * 8388607).astype("<i4")
        w.writeframes(pcm.view("u1").reshape(-1, 4)[:, :3].tobytes())


for version, duration in [(3, 7), (7, 28)]:
    music = np.zeros((duration * SR, 2), dtype="f")
    fx = np.zeros_like(music)
    score(version == 3)
    effects(version == 3)
    # Let the transients through and keep both stems additive.
    music *= 0.094 / np.std(music)
    fx *= (0.073 if version == 3 else 0.066) / np.std(fx)
    level = np.abs(music + fx).max(axis=1)
    gain = np.minimum(1, 0.67 / np.maximum(0.001, level))
    gain = np.minimum(gain, np.convolve(gain, np.ones(481) / 481, "same"))
    for bus in (music, fx):
        bus *= gain[:, None]
        bus[-SR // 3 :] *= np.linspace(1, 0, SR // 3)[:, None]
    for label, bus in [("Music", music), ("SFX", fx), ("Mix", music + fx)]:
        assert np.max(np.abs(bus)) < 1
        write(OUT / f"V{version}-{label}.wav", bus)
