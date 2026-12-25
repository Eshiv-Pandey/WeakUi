---
version: 1
slug: "app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/landing/fire-landing.tsx", "src/components/landing/fire-breath-renderer.ts", "src/components/landing/pixel-icon.tsx", "src/components/landing/effect-chrome.tsx", "src/components/ui/dither-cta.tsx", "src/components/ui/dither-flow.tsx", "src/components/ui/masked-heading.tsx", "src/components/ui/trail-hero.tsx", "src/components/ui/moss-text.tsx", "src/styles/fire-landing.css", "src/styles/effect-landing.css", "src/styles/dither-cta.css", "src/styles/masked-heading.css", "src/styles/trail-hero.css", "src/styles/moss-text.css", "src/lib/hero-effect-components.ts", "src/app/scenic/page.tsx"]
mode: "Experience"
---

# Character and fire landing

Mode: Experience with direct library navigation. Scope: `/`, its opening scene and shared character visibility. The forest landing remains at `/scenic` and the earlier library landing at `/classic`.

The December 6 direction replaces the blue dither opening with the owner's pinned character-and-fire composition. It preserves the photographic MaskedHeading and TrailHero exhibits, existing footer, neutral workspace and all five component appearances. The direction is recorded in `output/playwright/direction-contract.md`.

## Direction contract

THESIS: The existing green character breathes a widening trapezoid of fire that uncovers four real destinations as the visitor scrolls.

OWN-WORLD: Keep the dark landing, pale type and supplied character. Lime character artwork and orange fire own this scene. Keep the neutral workspace and all five component appearances.

STORY: Turn right, ignite to thirty percent reach, extend across the canvas and break stones revealing Stickers, Components, Morphicons and Blocks. Every label is a native link, with an always available direct catalogue action and skip link.

FIRST VIEWPORT: A large heading and library action sit above a large left mascot, with four stones across the right and a quiet scroll hint. The mascot turns from the supplied front artwork to an original matching right-facing profile. The fire starts at that mouth and widens toward the right edge. Mobile keeps the full silhouette and horizontal encounter, then arranges readable destination links in two rows below it. Reduced motion shows all destinations without scroll choreography.

FORM: A precisely user-specified scroll scene using GSAP ScrollTrigger, Lenis and Canvas 2D fire. Keep headings, navigation, destination links, pause and skip controls in HTML. Keep working exhibits and footer below the scene, with the existing local photographs and their notices.

FINISH: Unreviewed and undocumented is unfinished. Finish requires a production build, desktop/mobile recaptures, the scoped reviewer verdict, synchronized DESIGN.md and sidecar, and provenance for the shipping character rasters.

## Implementation

`src/app/page.tsx` composes FireLanding as the page h1, followed by MaskedHeading with four local photographs and `reveal="none"`, TrailHero with the same photographs, and the existing native header/footer navigation. The opening reads "Small details. Wild possibilities." and keeps an Explore the library link available throughout the scene.

The 320svh scroll section contains a sticky scene at an 84px top offset. Its heading is bounded to 1280px, with local `clamp(44px, 6.2vw, 88px)` sizing, weight 550, line height 1.02 and tracking -.04em. The character size is `clamp(260px, 29vw, 440px)`. Below 800px the scroll section becomes 280svh, the character uses `clamp(145px, 31vw, 235px)` and the heading uses `clamp(40px, 8vw, 64px)`. Destination labels become a two-column grid with 15px type and 44px minimum targets. Existing exhibit stacking remains at 700px.

GSAP scroll progress crossfades the front artwork into the right-facing profile, first grows flame reach to .3, then extends it to 1. Stone fragments break and each label reveals when the flame arrives. Lenis smooths wheel movement with a .9 duration and leaves touch scrolling native. The four native destinations are `/stickers`, `/components`, `/components/morphing-icons` and `/blocks`. Keyboard focus exposes a destination label even before its scroll reveal. Skip animation links directly to `#landing-library`.

The Canvas 2D flame has a 30fps paint ceiling and a device-pixel-ratio cap of 1.5, with no fixed total pixel cap. A widening clipped trapezoid carries a white-hot, amber, orange and red field with moving flame strands and embers. Explicit pause stops its internal painting; scrolling still controls the turn, reach and stone sequence. Hidden documents and offscreen sections suppress painting. Reduced motion removes scroll setup, stones and flame, exposing all links in a static scene. Before scroll setup, labels remain visible. The flame's CSS core and semantic navigation remain when Canvas 2D is unavailable. Effects, observers, GSAP media state and Lenis listeners are cleaned up on unmount.

MaskedHeading remains the photographic word "Imagine." with four licensed local photographs, a small drift and no entrance reveal. Its existing image/video, reveal, parallax, outline and pause APIs remain available in the library. TrailHero keeps fixed text above a temporary photo layer, a twelve-photo cap, bounded photo size and lifetime, pointer/tap/native-button inputs, native touch scrolling and its visibility, pause and reduced-motion handling. MossText remains a library component with original botanical glyph artwork and the existing licensed Cormorant Garamond face; it is not an additional landing exhibit. DitherFlow remains the public background-only fluid field, while DitherCta preserves saved registry and ZIP APIs.

## Assets and identity

`public/weakui-character.png` is derived from the owner-supplied `public/weakui-logo.png` by removing only its connected exterior dark matte and preserving internal outlines. `src/app/icon.png` is a transparent 64px portrait crop of that artwork. `tools/prepare-brand-assets.py` reproduces both, with provenance embedded in the PNG metadata. `public/weakui-character-profile.svg` is an original matching right-facing variation and records that origin in its source. The flame and stones are original procedural/vector artwork.

Shared `PixelLogo` dimensions are 96px by default, 84px on the landing, 75px in expanded library navigation, 44 by 48px when collapsed, and 87px on scenic navigation with a 78px mobile override. Object-fit containment preserves the silhouette. These sizes are the approved brand change; the shared orange accent, workspace palette, Geist body type and five appearance contracts remain authoritative.

Landing photographs remain `coast.jpg`, `desert.jpg`, `forest.jpg` and `summit.jpg` from the existing local keepsake set, with source and licensing retained in `public/photos/keepsakes/NOTICE.md`. MossText retains `public/fonts/footer/cormorant-garamond-latin.woff2` and its existing `OFL-cormorant-garamond.txt` SIL OFL 1.1 notice. The forest source, masks and photographic-orange provenance remain in [the preserved scenic brief](app-scenic-page-tsx.md).

## Current review evidence, 6 December 2026

Production build `dyIabgjDG4kY62Wa-zZPu` passes build, full TypeScript, copy, exact-build source-trace and bundle checks. Scoped landing ESLint is clean. Repository lint has no errors and one pre-existing unused-variable warning in the untracked `tools/make-launch-video.mjs`.

An isolated commit snapshot passes full TypeScript and 119 targeted tests across nine suites, including spatial compatibility. Affected source, ZIP and registry checks also pass. Production component interactions at 1440px desktop and 390px mobile report no page errors, horizontal overflow, pending previews or broken media. Fresh landing recaptures confirm the right profile replacing the front on turn, the complete mobile character at x=0..145, readable 15px two-row destination labels with 44px targets, all four revealed links, reach 1, reverse scrolling and reduced-motion navigation.

The independent verdict is ship, scoped to the two material findings: the right-facing ignition pose is resolved, and the complete mobile silhouette with readable, separated two-row links is resolved. All nine updated landing captures are valid and tied to build `dyIabgjDG4kY62Wa-zZPu`. This verdict covers those fixes and viewports; it does not establish physical-device performance or complete WCAG compliance.

## Historical review evidence, 24 November 2026

The following receipts describe the previous dither opening and its component refinements, not the current character opening.

Source documentation was refreshed on November 24, 2026. Available current captures include `output/playwright/landing-desktop.png`, `output/playwright/landing-mobile.png`, `output/playwright/moss-standalone/desktop.png` and `output/playwright/moss-standalone/mobile.png`. Their availability is not a completed finish verdict.

Production build `-MjQu6bQvWTMGpRW7b6Hb`, full TypeScript, lint, copy, exact-build source-trace and bundle checks pass. The 28 desktop/mobile visual observations and final confirmation captures contain no page errors, pending previews, broken visible images or horizontal overflow. Native form validation, complete static masked thumbnails, lazy loading and theme-ink progress are confirmed. Independent review scored all three identified fixes resolved; its rebuild and recapture conditions are now met. These checks do not measure physical-device performance or certify complete WCAG compliance. The historical forest receipts now live in the scenic brief and retain their original named scopes.

24 November correction: the public background is now DitherFlow, with no built-in CTA content and a full-canvas library preview. The landing retains its semantic heading and destinations through the compatible DitherCta composition over that same renderer. Saved registry and ZIP installations preserve the original DitherCta API.

Final correction build `tYgE1xasXtTXRyCLbDujs` passes full TypeScript, lint, copy, exact-build source-trace and bundle checks. Affected downloadable examples compile and bundle in all five appearances. The initial desktop/mobile and six tablet observations show no page errors, pending previews, broken visible images or horizontal overflow. Final desktop/mobile confirmation verifies full-canvas effects, visible Moss foliage interaction, light and dark chat, and separated InlineDiff replacement runs. Keyboard checks cover pause, reduced motion, photograph placement, view tabs, chat submission/reset and Orb Escape. Saved DitherCta links, registry and ZIP installations preserve the original API. Independent review has no remaining blocking issue.
