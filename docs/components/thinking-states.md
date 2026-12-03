# Thinking States

`ThinkingStates` adds 36 original dot-matrix light patterns to AI and chat interfaces. The existing `ThinkingIndicator` remains available with its original API.

```tsx
<ThinkingStates
  pattern="orbit"
  label="Considering your request"
  color="#5889d4"
  size={64}
  active={submitting}
/>
```

Import `THINKING_PATTERNS` to build a picker. Patterns include orbit, pulse, wave, ripple, radar, equalizer, helix, spiral, infinity and gathering. The component accepts an invalid runtime pattern by falling back to orbit.

The 8 by 8 SVG has useful static content before JavaScript runs. Native SVG animation starts only when active and visible. Motion pauses offscreen, in hidden tabs, under the playground pause control and when `active` is false. Reduced motion retains a still pattern. There is no JavaScript animation frame loop.

`label` provides one polite status announcement. Set `announce={false}` for repeated decorative examples. `showLabel={false}` hides the visible label while retaining accessible text. Size is clamped to 24-256px; speed is clamped to 0.1-3. Use a readable hexadecimal foreground color in both themes.

The demo presents all 36 patterns as a single dark light-board, with larger lights and illuminated centers in both workspace themes. Select a tile to edit its color, or use the pattern selector. Turning off Animate gallery keeps only the selected pattern playing; Pause all patterns stops it too. The responsive gallery uses six, four or three columns. Source ZIPs and registry installs include the geometry, observation hook, stylesheet and existing license notices.
