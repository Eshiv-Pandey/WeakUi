# Cursor-following artwork

`CharacterAvatar`, `Helmet`, and `MiniDriver` are original, layered SVG illustrations. Each supports `seed`, `size`, `config`, `colors`, `parts`, `interactive`, `blink`, `appearance`, and `className`. A saved config takes precedence over the seed; explicit part and color overrides take precedence over the config. Their documentation pages include a live customizer with randomize, reset, copy config, and SVG/PNG export.

```tsx
import { CharacterAvatar } from "@/components/ui/character-avatar";
import { Helmet } from "@/components/ui/helmet";
import { MiniDriver } from "@/components/ui/mini-driver";

<CharacterAvatar seed="studio-portrait" parts={{ glasses: "round" }} />
<Helmet seed="lagoon-helmet" pattern="chevron" finish="chrome" number="247" />
<MiniDriver seed="little-pit-crew" helmet={{ number: "318" }} />
```

CharacterAvatar offers seven hair styles, seven outfits, four face shapes, three glasses choices and six vivid palettes. Hair and clothing have separate layered silhouettes; saved version-1 configurations remain supported.

The shared `usePointerGaze` hook eases normalized pointer coordinates, starts seeded idle glances after three seconds, and manages blinking. It pauses when off screen or the tab is hidden and settles with reduced motion. Helmet uses a native button to flip its visor, with optional `visorOpen` and `onVisorOpenChange` control. MiniDriver uses one gaze host for its full body and front-facing helmet. Its eyes remain visible, and automatic gestures alternate a wave, a thumbs up and relaxed hands. Set `autoGestures={false}` to keep only direct reactions. Keyboard or pointer activation triggers a wave. `showControls` adds Thumbs up and Pause animation buttons; `paused` and `onPausedChange` support application-controlled pausing. Noninteractive helmets and drivers are named images.

Pure config and SVG helpers live in `components/ui/character-art`, `helmet-art`, and `mini-driver-art`. Use `characterToSvgString`, `helmetToSvgString`, or `miniDriverToSvgString` on the server for settled portable artwork. Pass the result to `svgToPng` from `components/ui/svg-export` in a browser when PNG is needed. `size` is the square width for the portrait and helmet, and the full height for the 3:4 driver. Theme parts with `--character-*`, `--helmet-*`, and `--driver-*` color variables; pass explicit config colors when exporting those changes.

The reusable controlled `ArtworkCustomizer` provides a sticky preview, accessible tabs, normalized updates, clipboard fallback, and settled SVG/PNG downloads. Its `CustomizerColor`, `CustomizerRange`, `CustomizerSelect`, and `CustomizerToggle` fields use native inputs.
