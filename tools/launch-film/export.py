"""Mux, decode and measure the four deliverables. Preserve V7 video packets."""

import re
import subprocess
from picture import ROOT, OUT, art


def ff(*args):
    return subprocess.run(
        [
            art.get_ffmpeg_exe(),
            "-nostdin",
            "-nostats",
            "-y",
            "-filter_threads",
            "2",
            "-threads",
            "2",
            *args,
        ],
        capture_output=True,
        text=True,
        check=True,
    )


def digest(path):
    return ff("-i", path, "-map", "0:v", "-c", "copy", "-f", "hash", "-").stdout


for version in (7, 3):
    for tag in ("1080p60", "4K60"):
        src = (
            ROOT / f"release/v7/WeakUi-V7-Launch-{tag}.mp4"
            if version == 7
            else OUT / "V3-picture.mp4"
        )
        target = OUT / f"WeakUi-V{version}-{tag}.mp4"
        video = ["-c:v", "copy"]
        if version == 3 and tag == "1080p60":
            video = [
                "-vf",
                "scale=1080:1920:flags=lanczos",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-threads",
                "3",
                "-crf",
                "14",
            ]
        ff(
            "-i",
            src,
            "-i",
            OUT / f"V{version}-Mix.wav",
            "-map",
            "0:v",
            "-map",
            "1:a",
            *video,
            "-c:a",
            "aac",
            "-b:a",
            "320k",
            "-movflags",
            "+faststart",
            target,
        )
        if version == 7:
            assert digest(src) == digest(target)
        log = ff(
            "-xerror", "-i", target, "-af", "ebur128=peak=true", "-f", "null", "-"
        ).stderr
        count = int(re.findall(r"frame=\s*(\d+)", log)[-1])
        assert count == (420 if version == 3 else 1680)
        assert "48000 Hz, stereo" in log and "60 fps" in log
        print(target.name, count, log.split("Summary:")[-1], flush=True)
