# Motorsport components

`OpenWheelCar` and `Superbike` use original side-view SVG artwork and a shared visibility-aware animation loop. Their `speed` prop is a normalized target from 0 to 1. Acceleration and braking drive a damped suspension model, pitch, proportional wheel travel, high-speed blur, parallax track motion, ground shadow and exhaust shimmer. Car wings flex independently. The bike adds fork compression, rear squat, rider tuck with fixed grips, normalized `lean` from -1 to 1, and an optional `wheelie` on launch from rest.

```tsx
import { OpenWheelCar } from "@/components/ui/open-wheel-car";
import { Superbike } from "@/components/ui/superbike";

<OpenWheelCar speed={0.7} number="247" livery={{ base: "#007dff", pattern: "sweep" }} />
<Superbike speed={0.5} lean={0.3} wheelie tireCompound="medium" />
```

Both vehicles accept a saved `VehicleConfig` from `generateVehicleConfig(seed)`, partial `livery` overrides (`base`, `accent`, `stripe`, `pattern`), a fictional `number`, `tireCompound`, `size`, `track`, and optional `theme`. Patterns are `solid`, `sweep`, `split`, and `chevron`; compounds are `soft`, `medium`, `hard`, and `wet`. Width defaults to 640px and preserves the 640:260 ratio. Set `track={false}` for a transparent cutout. Without an explicit `theme`, scene colors follow the page and system preference.

`LiveryEditor` controls `value: VehicleConfig` and `onChange`. Omit its `vehicle` prop to offer both vehicles, or set `car` or `bike` to fix the preview. Motion and scene choices are local preferences, separate from saved livery. `HelmetEditor` similarly controls `HelmetConfig`, including visor clicks. Both editors randomize, reset from `seed`, copy normalized JSON, and export settled SVG/PNG. Vehicle exports are 640x260; helmet exports are 512x512. Pure `openWheelCarToSvgString` and `superbikeToSvgString` helpers work on the server and accept explicit `appearance`, `theme`, and `track` options. Superbike also accepts `rider` to include or hide the rider in its preview and export.

These editor APIs remain reusable. Their duplicate catalogue pages redirect to OpenWheelCar and Helmet; the component pages host the editing controls beside the preview. The site defaults to dark and preserves an explicit saved light preference.

Motion freezes off screen and in hidden tabs, resumes without catching up hidden time, and settles under reduced motion. No animation library is required. The pure `vehicle-motion` module exposes the travel and suspension model separately from the `useVehicleMotion` React adapter.

`RaceStartLights` lights five lamps in sequence, then extinguishes them together. Set `running`, use `sequenceKey` to replay, choose `intervalMs`, and handle its once-per-sequence `onComplete`. Hidden and offscreen time is excluded. Reduced motion retains the discrete countdown and completion. `RaceProgress` provides a named determinate progressbar with `label`, `value`, `max`, a `car` or `bike` silhouette, optional colors, and a `renderVehicle` slot.
