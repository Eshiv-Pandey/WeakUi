---
version: 1
slug: "app-scenic-page-tsx"
primary_target: "src/app/scenic/page.tsx"
related_targets: ["src/components/landing/reference-scene.tsx", "src/components/landing/reference-scene-config.ts", "src/components/landing/reference-shaders.ts", "src/styles/reference-landing.css", "public/landing/README.md", "docs/landing/landing-scene.md"]
---

# Preserved forest landing

Mode: Persuade. Scope: `/scenic`, with the earlier library landing preserved at `/classic`. The November 24 blue dither landing supersedes this composition on `/`; this brief retains the forest implementation contract and its historical receipts.

The owner's painting brief, supplied on 5 November 2026, uses painting Image #1 with a real photographed orange replacing the red sun. The forest crop and photographic citrus leaf remain. The current request lets the original birds flap their wings in place at the slow wind-gust cadence. It retains the existing navigation, heading, tagline and layout. This scoped painting replaces the former person-and-flowers scene; the established workspace world remains intact.

## Direction contract

THESIS: The component library opens within the owner's wind-blown forest painting, with a real orange at its focal point and real HTML carrying the retained interface.

OWN-WORLD: Warm painted sky, layered clouds and dark rooted trees, with a photographed orange and citrus leaf occupying the former sun's position and original birds in front, flapping their outer wings around anchored bodies. The painting supplies the scenic palette. White neo-grotesque type and the existing glass navigation remain scoped to the landing; shared workspace tokens are unchanged.

STORY: A visitor sees the WeakUi heading and the exact tagline "Components with a little more warmth.", follows Components in the retained navigation, and can access Docs, Pricing and GitHub directly. There is no separate Get Started action.

FIRST VIEWPORT: The supplied 736 x 920 painting cover-fits without stretching at `50% 64%`, keeping tree crowns visible on wide screens such as 1535 x 776. At aspect ratios of 2.5 and above, the crop anchor moves to `50% 56%` to keep the orange below the navigation. CSS and WebGL share proportional source coordinates; portrait views retain the full image height. The orange and leaf stay still; each original painted bird keeps its center and body strip anchored while its outer wings flap slowly with the wind gusts. Clouds flow inside their sky matte, and tree crowns sway above anchored trunks. The existing double-speed weather remains. Flower motion and sparkle particles are disabled for this painting. Top-center glass navigation, the existing lower-left WeakUi title and exact tagline retain their responsive geometry; the heading and tagline stack below the focal image area at widths up to 700px. A feathered local shade supports tagline legibility while preserving its color, type and location and leaving the exposed forest intact. The separate Get Started action, divider, extra copy, footer and visible pause control are absent. Automatic reduced motion restores zero wing offset, and the static composited-painting fallback retains the original birds. The skip link appears only on keyboard focus.

FORM: The owner's painting Image #1, explicit orange replacement and request for wings to flap in place pin the scene. The retained interface geometry is already implemented. Work directly from this reference; no independent concept seed is claimed.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Implementation and provenance

`src/app/scenic/page.tsx` mounts the preserved scene and retains only navigation, the heading and the tagline as visible page content. `reference-scene-config.ts` selects `sunset-flight-scene.png`, `sunset-birds.png` and aligned cloud, tree, fruit/leaf protection and empty flower masks. Cloud sampling protects both destination and source orange/leaf pixels, and stays inside the sky mask so terrain cannot leak into the clouds. Birds occupy their own foreground layer, allowing clouds to flow behind them. The CSS fallback retains `sunset-scene.png`, and both render paths use the same proportional crop. The tagline's local backdrop shade uses `rgb(7 13 18 / .24)`, an inset of `-20px -28px` and a blur of `16px`; these are landing-only legibility values, not shared tokens. The renderer pauses offscreen or in hidden tabs, respects reduced motion, restores its WebGL context and retains CSS fallback content with JavaScript disabled.

The orange cutout comes from Renee Comet's public-domain National Cancer Institute photograph. Its attached photographic leaf and stem come from Petr Kratochvil's CC0 `Clementine_orange.jpg`. Deterministic local preparation reconstructs the former red sun's background. The flight plate removes the original bird ink locally to supply sky beneath the wings, then recomposites the photographed orange and leaf at their exact positions. The original bird pigments are extracted into a 4 by 4 padded atlas rather than replaced with new artwork. The still mask protects only the orange and leaf; `sunset-birds-motion-mask.png` excludes wing occlusion from stationary-fruit measurements. Runtime uses local PNGs, each carrying origin and preparation metadata. No image generation was used. See the [forest landing notes](../../docs/landing/landing-scene.md).

`reference-birds.ts` records thirteen source centers, wing spans and individual phases. One instanced draw renders them on the existing scene frame loop. Each narrow body strip remains fixed while only the outer wings deform, with amplitude `min(2.2, .9 + windStrength * 90)` in source pixels (2.16 at the retained default wind strength). The sine cadence follows gust speed 1.7, giving a 3.696-second cycle. Reduced motion sets wing offset to zero for the original pose. Hidden-tab, offscreen and pause behavior use the existing elapsed-visible-time clock. These are local bird-rendering values, not new shared motion tokens.

## Review evidence

Historical review: the 48 images in `.impeccable/review/nov5-final/manifest.json` and the `ship` verdict covered the earlier forest-painting implementation and shared refinement scope, including the resolved LiquidMetal tint-label defect. Production build `vv0LnAHMG-kF5WLqnnlG7` generated 119 routes for that scope. `docs/archive/ui-refinements.md` retains those receipts. They do not establish a verdict for the current bird animation. Historical person-and-flowers captures also do not validate this painting.

Historical tree and leaf evidence is recorded in `out/iteration/landing-motion/tree-leaf-validation.json`, with captures under `.impeccable/review/tree-leaf/`. Before the local tagline shade, type checking, lint, copy and a 119-route production build passed, along with 13 unit cases across three files. Seven unique browser cases covered actual motion, forest visibility, the then-stationary orange/leaf/bird pixels, terrain isolation, fallback navigation, context restoration and the pixel budget. Six cases passed the full browser run; the hardcoded leaf-guard edge assertion was replaced by an assertion over every actual green leaf pixel, and the affected case passed its targeted rerun. Ten captures cover 320, 390, 768, 1440 and 1535px in both themes.

The pre-wing independent review identified tagline contrast at 1535 x 776 as the remaining visual issue. The feathered local shade is implemented, and its production build `Z-PlOHX5O-qfDRGDHKXhN` passed with 119 routes. The ten size/theme captures listed in `.impeccable/review/tree-leaf/manifest.json` have no browser errors or horizontal overflow. At 1535 x 776 in both themes, pixel-based sampling under 1,731 opaque tagline glyph pixels measured a minimum contrast of 3.299726:1. The reviewer disposition was `ship`, scoped to the scored tagline contrast fix: the sole contrast issue was resolved, all ten recaptures were valid, and no regressions from that batch were visible. The original fresh review had already matched tree visibility, the photographic leaf and retained layout. This verdict does not cover the new wing animation.

At the local bird-animation handoff, type checking, lint and copy checks passed, along with eleven source unit cases across two files. The new nine-case browser suite, production build and fresh bird-animation finish review were pending at that time. Browser evidence used headless Chromium and SwiftShader, without a physical phone benchmark. These are historical receipts; the renderer source was subsequently committed to main, with later project status recorded in STATUS.md.

## November 24 route preservation

The forest source, assets, masks, navigation, heading and tagline remain available at /scenic with a non-indexed canonical route. The historical evidence above describes the forest while it occupied the root route, and does not validate the new scenic route or dither landing. Production build `-MjQu6bQvWTMGpRW7b6Hb` and an HTTP 200 route smoke check pass. The historical forest visual receipts above retain their original scopes; no new physical-device or Safari claim is made.
