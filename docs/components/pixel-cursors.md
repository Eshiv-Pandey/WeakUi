# Pixel cursors

`PixelHeartCursor` follows the pointer with a stepped heart and moving bands of yellow, red and lime. `ThermalCursor` follows the pointer with a banded heat cloud that leaves a cooling trail. After 6.5 seconds of inactivity, the thermal cloud becomes a pixel Pac-Man for one pass across the canvas. Moving the pointer brings the cloud back.

Both cursors send expanding heat waves after a primary press and release. Holding the press makes the waves stronger. Dragging more than 12px cancels the release.

```tsx
import { PixelHeartCursor } from "./components/ui/pixel-heart-cursor";
import { ThermalCursor } from "./components/ui/thermal-cursor";
import { CURSOR_PALETTES } from "./components/ui/cursor-surface";

// Mount one page overlay at a time.
<PixelHeartCursor size={126} cellSize={9} />

// Or keep an effect inside a region.
<ThermalCursor scope="container" palette={CURSOR_PALETTES.ember} style={{ minHeight: 360 }}>
  <h2>Make yourself at home.</h2>
  <button type="button">Try a click</button>
</ThermalCursor>
```

`size` defaults to 112px and is bounded to 32-220px. `cellSize` defaults to 8px and is bounded to 4-18px. Supply a five-color `palette` or use `arcade`, `ember` or `glacier`. `trail` and `clickEffect` default to true. `enabled={false}` or `paused` removes listeners and clears the canvas. `onBurst` receives `{ x, y, strength, pointerType }`, with coordinates in CSS pixels relative to the viewport or container.

The overlay keeps the native pointer, text selection, scrolling, link activation and keyboard behavior. Inputs, textareas, selects, editable elements and regions marked `data-cursor-ignore` suppress the effect. Touch taps make a brief burst without a following cursor. Reduced motion disables animation and leaves the native pointer available.

The renderer keeps at most 8,000 fading cells and six releases in flight, caps canvas density at 2x and stops requesting frames after settling. Container previews clear on scroll. Blur, resize, hidden tabs, offscreen containers, reduced-motion changes and unmount also clear activity. The source ZIP and shadcn registry contain the shared renderer and CSS with React as their only runtime dependency.

The landing defaults to the heart. Its labeled cursor controls switch to thermal pixels or turn the effect off.
