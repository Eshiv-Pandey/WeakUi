# Pixel cursors

`PixelHeartCursor` follows the pointer with a stepped heart and moving bands of yellow, red and lime. `ThermalCursor` builds a broad heat brush under the pointer. Its cooler outer cells stretch into a trail as you move. When movement stops, the brush settles into a compact cloud with a gently pulsing yellow core and blue edges.

Both cursors play a click sound and send an expanding wave after a primary press and release. Hold for up to 2.2 seconds to build a stronger charge, or double-click for a larger release. Heated cells linger red behind the wave before cooling. The cursor stays visible with a one-cell gap around it throughout the charge and release. Dragging more than 12px cancels the charge. Set `clickEffect={false}` to mute the sound and turn off the wave.

```tsx
import { PixelHeartCursor } from "./components/ui/pixel-heart-cursor";
import { ThermalCursor } from "./components/ui/thermal-cursor";
import { CURSOR_PALETTES } from "./components/ui/cursor-surface";

// Mount one page overlay at a time.
<PixelHeartCursor size={126} cellSize={9} />

// Or keep an effect inside a region.
<ThermalCursor scope="container" size={126} cellSize={9} palette={CURSOR_PALETTES.ember} style={{ minHeight: 360 }}>
  <h2>Make yourself at home.</h2>
  <button type="button">Try a click</button>
</ThermalCursor>
```

`size` defaults to 112px and is bounded to 32-220px. `cellSize` defaults to 8px and is bounded to 4-18px. Supply a five-color `palette` or use `arcade`, `ember` or `glacier`. `trail` and `clickEffect` default to true. `enabled={false}` or `paused` removes listeners and clears the canvas. `onBurst` receives `{ x, y, strength, pointerType }`, with coordinates in CSS pixels relative to the viewport or container.

The overlay keeps the native pointer, text selection, scrolling, link activation and keyboard behavior. Inputs, textareas, selects, editable elements and regions marked `data-cursor-ignore` suppress the effect. Page overlays skip release waves over links and buttons. Touch taps make a brief burst, and page overlays follow touch scrolling. Reduced motion leaves the native pointer available.

The renderer stores a cell grid at up to 2x canvas density and allows six releases in flight. After the pointer leaves, the field cools and stops requesting frames. Container previews clear on scroll. Blur, resize, hidden tabs, offscreen containers, reduced-motion changes and unmount also clear activity. The source ZIP includes the click MP3 in `public/audio/weakui/`. The shadcn registry embeds it in the component. Both installs include the shared renderer and CSS with React as their only runtime dependency.

The landing defaults to the heart. Its labeled cursor controls switch to thermal pixels or turn the effect off.
