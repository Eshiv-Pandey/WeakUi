---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/ui/dither-cta.tsx", "components/ui/dither-flow.tsx", "components/ui/masked-heading.tsx", "components/ui/trail-hero.tsx", "components/ui/moss-text.tsx", "styles/effect-landing.css", "styles/dither-cta.css", "styles/masked-heading.css", "styles/trail-hero.css", "styles/moss-text.css", "lib/hero-effect-components.ts", "app/scenic/page.tsx"]
mode: "Persuade"
---

# Blue dither landing

Mode: Persuade. Scope: `/`, with the forest landing retained at `/scenic` and the earlier library landing retained at `/classic`.

The November 24 direction replaces the root forest composition with an original blue fluid dither CTA inspired by the requested public reference at [useplanes CTA 1](https://useplanes.com/components/cta-1). It also presents an oversized photographic MaskedHeading without extra preview copy and a photographic TrailHero interaction. One floral Leaf Wreath-inspired MossText style from [Moss Type](https://moss-type.vercel.app/) extends the component library. These are scoped artwork treatments; the orange pixel identity, neutral workspace and five appearance choices remain established.

## Direction contract

THESIS: Introduce expressive React components through a direct blue dither CTA, then let visitors try two working photographic exhibits and reach reusable source.

OWN-WORLD: A near-black page, fluid cobalt and pale-blue ordered dither, fixed white neo-grotesque lettering and two compact actions. The orange pixel logo remains in a quiet sticky header. Photographs occupy letterforms and the interaction field below the CTA. These local colors, image layers and fluid type sizes do not replace the shared workspace palette, focus roles or appearance system.

STORY: A visitor reads "Expressive React components." and "Open source. Five styles. Yours to build with.", follows Explore components or View source on GitHub, tries Masked heading and Image trail, then can reach component documentation, installation or the MIT license. Components, Blocks, Docs and GitHub are directly available in navigation.

FIRST VIEWPORT: The header spans a bounded 1280px content width with 32px side insets on desktop and a minimum height of 72px. The orange pixel wordmark sits left; four links sit right. The dither hero shares that width, starts 32px below the header and uses a centered headline with a 15-character line measure, local `clamp(44px, 7.4vw, 100px)` size, weight 650, line height 1.03 and tracking -.04em. A short description and two native link actions follow. The animated canvas stays behind the semantic content beneath a quiet dark shade. Below, "Give them a try." introduces two equal exhibit columns: the photographic word "Imagine." and an image-trail heading, each followed by a quiet title and Try it link. A restrained footer contains the product line, MIT license, Getting started and GitHub.

At widths up to 700px, the header height becomes 64px, navigation tightens and its GitHub link is hidden while the hero and footer retain GitHub access. The hero uses 12px side insets, a 540px minimum height and local `clamp(42px, 10vw, 66px)` headline sizing. Exhibits stack in reading order and their minimum stage height becomes 320px. The footer wraps. These are implementation geometry values awaiting the final desktop and mobile review.

FORM: Implement an independent analytic Canvas 2D fluid field and ordered dither rather than shipping reference artwork or runtime code. Keep content, headings, navigation, links and the keyboard skip link in HTML. Reuse the existing licensed local keepsake photographs for the exhibits. Preserve the forest source and its original assets in the separate scenic route.

FINISH: Record the completed production build, interactions, source distribution and bounded desktop/mobile finish review for this batch. Existing forest builds and verdicts cannot supply the new landing verdict.

## Implementation

`app/page.tsx` composes DitherCta as the page h1, MaskedHeading with four local photographs and `reveal="none"`, TrailHero with the same photographs, and native header/footer navigation. The page uses its fixed dark local material in either host palette. Its headline, supporting sentence, actions, exhibit captions and footer do not move with the background.

DitherCta exposes background, ink, highlight, bounded speed and dot size, optional pointer lighting, explicit pause, native link actions, an h1/h2/h3 choice and optional custom children. Its default field is `#030712`, `#244be8` and `#93c5fd`; the page ground is `#050505`. A `rgb(0 4 18 / .27)` shade supports fixed white copy. The Canvas 2D resize calculation uses a nominal 260,000-pixel backing-image budget independent of device pixel ratio. Painting is throttled to 30fps on the existing motion-activity clock; these are source budgets, not a device benchmark. Hidden-tab, offscreen, reduced-motion, explicit pause and zero-speed states stop automatic painting. The HTML and CSS background remain available when JavaScript or Canvas 2D is unavailable.

MaskedHeading defaults to a mixed photographic letter collage in its component demo and retains optional single-image and muted-video modes. Each letter is measured against the loaded font, clipped to its own glyph and filled from the existing local photo set. Loading or failed media leaves semantic text available. The stage contains only the heading; customization controls live in the inspector. Reveal, replay, parallax, drift, outline and pause retain their existing APIs. The landing exhibit uses a small drift setting and no entrance reveal.

TrailHero retains fixed content above a temporary photo layer, caps active photographs at twelve, bounds photo width/lifetime/minimum pointer travel, and provides pointer, tap and native Show a photograph inputs. Pointer movement does not intercept native touch scrolling. Reduced motion retains still content; explicit pause, offscreen state and hidden documents suspend the activity clock. An empty image array has a labeled empty state.

MossText is one static Leaf Wreath-inspired treatment, with independently drawn seeded sage leaves, stems and daisies attached to the actual Cormorant Garamond strokes. Rasterized glyphs provide attachment points, including counters and explicit line breaks. Its label automatically fits the available width, with bounded maximum size and density. Density zero gives plain lettering. Painting is scheduled only after font readiness, setting changes or resize, with no idle animation loop. A semantic text span remains usable without JavaScript or canvas. This component belongs to the library and is not an additional landing exhibit.

## Assets and identity

The CTA is original procedural code without a new raster asset. Landing photographs are `coast.jpg`, `desert.jpg`, `forest.jpg` and `summit.jpg` from the existing local keepsake set, whose source and license information is retained in `public/photos/keepsakes/NOTICE.md`. Additional demo photographs use that same documented set. Consumers can supply their own images.

MossText uses the `WeakUi Moss Serif` CSS alias for `public/fonts/footer/cormorant-garamond-latin.woff2`. Its existing `OFL-cormorant-garamond.txt` carries SIL OFL 1.1. The normal serif face and botanical materials stay local to this component.

Shared primitive tokens, Geist body type, the orange pixel logo and Polished, Pixelated, Neobrutalism, Retro OS and Terminal remain authoritative for library surfaces. The forest source, masks and photographic-orange provenance remain in [the preserved scenic brief](app-scenic-page-tsx.md).

## Review evidence

Source documentation was refreshed on November 24, 2026. Available current captures include `output/playwright/landing-desktop.png`, `output/playwright/landing-mobile.png`, `output/playwright/moss-standalone/desktop.png` and `output/playwright/moss-standalone/mobile.png`. Their availability is not a completed finish verdict.

Production build `-MjQu6bQvWTMGpRW7b6Hb`, full TypeScript, lint, copy, exact-build source-trace and bundle checks pass. The 28 desktop/mobile visual observations and final confirmation captures contain no page errors, pending previews, broken visible images or horizontal overflow. Native form validation, complete static masked thumbnails, lazy loading and theme-ink progress are confirmed. Independent review scored all three identified fixes resolved; its rebuild and recapture conditions are now met. These checks do not measure physical-device performance or certify complete WCAG compliance. The historical forest receipts now live in the scenic brief and retain their original named scopes.

24 November correction: the public background is now DitherFlow, with no built-in CTA content and a full-canvas library preview. The landing retains its semantic heading and destinations through the compatible DitherCta composition over that same renderer. Saved registry and ZIP installations preserve the original DitherCta API.

Final correction build `tYgE1xasXtTXRyCLbDujs` passes full TypeScript, lint, copy, exact-build source-trace and bundle checks. Affected downloadable examples compile and bundle in all five appearances. The initial desktop/mobile and six tablet observations show no page errors, pending previews, broken visible images or horizontal overflow. Final desktop/mobile confirmation verifies full-canvas effects, visible Moss foliage interaction, light and dark chat, and separated InlineDiff replacement runs. Keyboard checks cover pause, reduced motion, photograph placement, view tabs, chat submission/reset and Orb Escape. Saved DitherCta links, registry and ZIP installations preserve the original API. Independent review has no remaining blocking issue.
