# Third-party notices

## Artwork, photographs, audio and type

The root MIT license covers WeakUi's code and original artwork. When copying or adapting a component, retain the notices for the assets it includes.

| Asset | Terms and credits |
| --- | --- |
| Blue Hour, Hillside, illustrated footers, and woven section artwork | Original WeakUi artwork under MIT. The scenic page uses the Blue Hour engraving and paper texture. Credits accompany the files in `public/art/footer/NOTICE.md` and `public/art/sections/NOTICE.md`. |
| AgentMap photographs | The Wikimedia images retain their individual CC BY-SA 3.0 or 2.0 licenses. Keep attribution, identify changes and apply the applicable share-alike terms to adaptations. Authors, original pages and license links are in `public/photos/agent-map/LICENSE.txt`. The map credits OpenStreetMap contributors on screen. |
| Keepsake photos and sample testimonial portraits | The images retain the Unsplash license. Source URLs and terms accompany the photographs in `public/photos/keepsakes/NOTICE.md` and `TESTIMONIAL_PHOTOS.md`. The depicted people have supplied no endorsements. Use images and testimonials for which you have the necessary permissions before publishing a real customer story. |
| Portfolio truck illustration | The credited illustration is used by permission in this project. See `public/portfolio/NOTICE.md` for the source and credit. Supply your own image or obtain the appropriate rights for other uses. |
| Sunroom, Blue hour, Pocket garden | Original synthesized recordings dedicated under CC0 1.0. The dedication and full terms are in `public/audio/weakui/`. |
| Self-hosted fonts | The SIL Open Font License 1.1 notices for Geist, Pixelify Sans, Yatra One, Cormorant Garamond, Pacifico, Doto, Geist Mono, Noto Sans Devanagari, Barlow Condensed and Bricolage Grotesque are stored beside their binaries under `public/fonts/`. Include the corresponding OFL notices when redistributing a font. |

## AnimeFire shader

`components/ui/anime-fire-shader.ts` adapts **Shader Anime Fire** by **jay sharma (@radiumcoders)**.

- Component and MIT designation: https://21st.dev/@radiumcoders/components/shader-anime-fire
- Author's source registry: https://www.23rd.dev/r/shader-anime-fire.json
- Integrated on 2 November 2026. The reference's turbulence, cel bands and linear-light color math are retained. Local changes adapt uniform names and add the library's appearances, pixel mode and embers. The surrounding React component, rendering lifecycle and crackle audio remain local.

The registry does not state a copyright year. No year is inferred here.

## DriftingClouds shader

`components/ui/shader-canvas/clouds-field.ts` and `clouds-noise.ts` adapt **Shader Sky** by **jay sharma (@radiumcoders)**.

- Component and MIT designation: https://21st.dev/@radiumcoders/components/shader-sky
- Author's source registry: https://www.23rd.dev/r/shader-sky.json
- Integrated on 2 November 2026. Retains texture-based noise, the cloud height profile and atmospheric scattering. The local version uses a 24-step bounded march, a single coarse lighting probe, a lower pixel/frame budget, editable sun direction and the shared renderer lifecycle. The color studies and editor are original to this project.

The registry does not state a copyright year. No year is inferred here.

## AudioOrb material

`components/ui/shader-canvas/audio-orb.ts` adapts the WebGL wash and capsule-eye
geometry of **Live Orb** by **jay sharma (@radiumcoders)**.

- Component and MIT designation: https://21st.dev/@radiumcoders/components/live-orb
- Author's source registry: https://www.23rd.dev/r/live-orb.json
- Verified registry snapshot: https://github.com/radiumcoders/23rd.dev/blob/02f0e399d6cef96da57cd93e729764616bb02d18/public/r/live-orb.json
- Integrated on 7 November 2026. Local changes add audio energy, a coral/mint/blue
  palette, smaller capsule eyes, bounded rendering and the shared renderer.
  Playback, microphone input and lifecycle integration remain local.

The registry does not state a copyright year. No year is inferred here.

## GamerBoy handheld design

WeakUi's MIT license covers its own contributions to the handheld game. The source
and reuse terms of the visual reference for its casing and controls are unverified.

## MIT License for Shader Anime Fire, Shader Sky and Live Orb

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Fonts and dependencies

Geist and Pixelify Sans are distributed under the SIL Open Font License. Their
notices are included in `public/fonts/OFL-Geist.txt` and
`public/fonts/OFL-PixelifySans.txt`. npm dependencies retain their respective
licenses in the installed packages.

## Unlumen UI GitHub Graph

`components/ui/github-graph.tsx`, `github-graph-data.ts` and the graph styles
adapt the GitHub contribution graph by Léo Wicki from Unlumen UI.

- Source registry: https://ui.unlumen.com/r/github-graph.json
- Source repository and license: https://github.com/leovvx/unlumen-ui-docs
- The source palettes, proximity response and motion inform this version.
  Local changes preserve calendar rows while fitting, add keyboard navigation,
  configurable data loading, cancellation, reduced motion and library demos.

MIT License

Copyright (c) 2026 Léo Wicki

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
