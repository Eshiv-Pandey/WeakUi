# Pixel Pets

`PixelPets` renders six original animated pixel companions as native buttons. The default lineup is Miso, Wick and Bud; Pip, Luma and Ripple are also available.

```tsx
import { PixelPets } from "@/components/ui/pixel-pets";

<PixelPets
  pets={["miso", "wick", "bud"]}
  size={160}
  expression="thinking"
  onExpressionChange={(kind, expression) => console.log(kind, expression)}
/>
```

The public size default is 48px, clamped to 24-256px. The playground starts at 160px. Each pet uses a 64-unit vector drawing with a stepped silhouette, simple coat shading and smooth facial contours. Larger eyes, separate brows, cheeks and mouth shapes make the moods readable without relying on the floating symbols.

Pip has a shaded spiral shell, a pale face and attached pincers that lift clear of his eyes. Luma has layered moth wings with paired golden markings, a fluffy collar and curved antennae; her wings tuck in for sleep. Ripple has soft coral gill fronds, tucked forelegs and a curved tail with a pale inner fin. Their idle and happy poses add small pincer gestures, a restrained wing flutter and gentle frill and tail movement.

Expressions are `idle`, `happy`, `thinking`, `angry` and `sleeping`; the demo labels idle as Relaxed. Happy uses smiling eyes and an open mouth; thinking adds a sideways gaze and raised brow; angry has lowered brows and a frown; sleeping closes the eyes and relaxes the mouth. Small thought, anger and sleep cues remain inside the drawing. Miso raises a paw, Wick brightens, Bud blooms, Pip raises a claw, Luma opens her wings and Ripple fans his gills.

Click, tap, Enter or Space cycles that pet through happy, thinking, angry, sleeping and idle. The temporary reaction lasts 860ms, then returns to the supplied `expression`. Activation calls `onPet(kind)` and `onExpressionChange(kind, expression)`; setting the expression prop directly does not call either callback. The expression prop supplies the resting mood rather than controlling the temporary reaction.

`animated={false}` stops automatic CSS motion while preserving mood selection and activation callbacks. Idle pets blink, floating pets drift gently and happy pets make a small bounce. Thinking dots rise and brighten from left to right; three sleeping Zs drift upward at staggered intervals while the pet breathes. The anger mark makes a short twitch. Offscreen, hidden-document and reduced-motion states retain settled artwork. Buttons keep a minimum 44px target, a visible focus outline, a pet name and an accessible mood description. Duplicate or invalid runtime pet names are removed; an empty valid lineup renders nothing. The playground caps mobile drawings at 128px, respects smaller chosen sizes and scrolls large lineups without losing the mood controls.

`appearance` and `className` retain the shared component conventions. Source ZIP and registry installation include the original vector artwork, observation helper, stylesheet and existing license notices.
