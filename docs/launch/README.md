# WeakUi launch films

- [V3, Interlock](WeakUi-V3-1080p60.mp4) is a seven-second portrait cut with rapid changes in brightness and colour. [Review the still frames without motion](shots.jpg).
- [V7, Five Lines in Motion](WeakUi-V7-1080p60.mp4) runs for 28 seconds. The new soundtrack accompanies the original picture.

Both previews use 60 fps and 48 kHz stereo. The original instrumental uses CC0 recordings from the Versilian Community Sample Library by Versilian Studios LLC. V3 uses Geist under the SIL Open Font License.

## Editing

The [Python scripts](../../tools/launch-film) run in the separate WeakUi media workspace. The source media and 4K masters live outside this repository. With Python 3.13, NumPy, Pillow, skia-python and imageio-ffmpeg installed, run these commands from the media workspace. Set $scripts to the absolute path of tools/launch-film.

```powershell
python -B "$scripts/picture.py" render
python -B "$scripts/sound.py"
python -B "$scripts/export.py"
```

The scripts read Geist fonts from release/v3/assets, WAV samples from release/v3/score/instruments, PNG artwork from studio-v6/assets, and the two original V7 films and effects stem from release/v7. They write to release/recut. The export checks both V7 video streams against the originals and decodes all four films. To remix, align Music and SFX at zero with both faders at unity. Mix already contains both stems.

## Artwork and credits
Original WeakUi ribbon artwork, Interlock, illustrations, section material and UI. Sidebar and team names, testimonials, organizations and financial data in the examples are fictional. Keep the following credits with the film.

## Portfolio artwork

The transparent truck-art.webp is copied unchanged from Eshiv Pandey's current portfolio source, with the owner's authorization for this library. Keep this credit with redistributed artwork. Supply your own truck artwork through imageSrc or truckImageSrc when adapting the components.

The component tree, nebula shader, marigold petal drawing, monument SVG, irregular sticker geometry and animation settings are ported from the live portfolio components. Pinterest references are used to inspect interactions and materials, and are not shipping assets.

Geist and Pixelify Sans use the library's existing licensed font files. Doto, Geist Mono and Noto Sans Devanagari are self-hosted in public/fonts/portfolio/ with their complete SIL Open Font License notices. Font outlines are preserved while converting the downloaded TrueType files to WOFF2.

## Illustrative testimonial portraits

These sample photographs were downloaded from Unsplash on November 13, 2026. Copyright license: https://unsplash.com/license.

- review-avery.jpg: https://images.unsplash.com/photo-1438761681033-6461ffad8d80
- review-jamie.jpg: https://images.unsplash.com/photo-1500648767791-00dcc994a43e
- review-riley.jpg: https://images.unsplash.com/photo-1506794778202-cad84cf45f1d
- review-morgan.jpg: https://images.unsplash.com/photo-1524504388940-b1c1722653e1

The Unsplash License permits downloading, copying, modification and distribution, including commercial use. Do not sell unmodified photographs or compile a competing image service. Copyright permission does not supply rights to a model's likeness.

These portraits illustrate configurable fictional examples. Sample names, organizations, quotes and ratings do not identify or represent statements by the depicted models. Supply your own consented customer photos and quotes for production. Keep this notice with redistributed samples.
