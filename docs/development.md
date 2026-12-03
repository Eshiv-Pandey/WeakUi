# Developing WeakUi

## Local setup

Use Node.js 22 LTS and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Repository layout

| Location | What lives there |
| --- | --- |
| `src/app/` | Next.js routes and layouts |
| `src/components/ui/` | Reusable components and their typed props |
| `src/components/ui/appearance.ts` | Appearance values, labels, types, and URL parsing |
| `src/components/library/` | Catalogue, documentation, and interactive examples |
| `src/components/landing/` | Landing-page composition and hero scene |
| `src/lib/components.ts` | Component registry, API descriptions, and downloadable examples |
| `src/lib/source-bundle.ts` | ZIP generation with transitive local imports and styles |
| `src/lib/avatar/` | Deterministic avatar data, generation, normalization, and exports |
| `src/styles/` | Shared tokens, appearance rules, and component styles |
| `src/stories/` | Storybook examples |
| `tests/` | Unit, source-bundle, browser, and accessibility checks |
| `index.ts` | Public component and avatar-helper exports |

Browser specs are in `tests/browser/`, Vitest suites are in `tests/unit/`, and suite-specific Playwright configs are in `tests/playwright/`. Reports and screenshots are written to ignored output directories.

## Checks

On machines with limited memory, use `npm run test:serial`. It runs one Vitest worker at a time and avoids shell-specific argument forwarding through `npm test`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Next.js development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run storybook` | Storybook on port 6006 |
| `npm run build-storybook` | Static Storybook in `out/storybook` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Strict TypeScript check |
| `npm run check:copy` | Project copy checks |
| `npm run check:bundle -- --build-id <build-id>` | Minified/gzip bundle sizes and Button dependency isolation |
| `npm run check:traces -- --build-id <build-id>` | Public source allowlist and required assets in production route traces |
| `npm run test:serial` | Unit and source-bundle tests with one worker |
| `npm run test:browser` | Playwright browser suites |
| `npm run test:viewport` | Every component in the four required viewports, five appearances, and both themes |
| `npm run test:avatar-redesign` | Custom colors, animation, reduced motion, clipboard, exports, and editor screenshots |
| `npm run test:mascot` | Characters, chat states, gaze lifecycle, keyboard behavior, and portable exports |
| `npm run test:artwork-customizers` | Character, helmet, and driver customizers, viewport captures, keyboard controls, motion, and decoded SVG/PNG exports |
| `npm run test:motorsport` | Motorsport layouts, editors, portable exports, live vehicle physics, race lights, and progress controls |
| `npm run test:launch` | Launch viewports, accessibility, forms, navigation, AI components, theme tools, copying, Emberling and SEO |

Run the bundle and trace checks after `npm run build` finishes, with no build running. Replace `<build-id>` with the value in `.next/BUILD_ID` and keep that build unchanged during verification. Reports are written under `out/iteration/`. Standalone bundle sizes exclude host React and React DOM; Next.js totals include every emitted chunk, rather than one route's initial transfer.

In Windows PowerShell, invoke commands that forward flags through `npm.cmd`, for example `npm.cmd run check:traces -- --build-id <build-id>`.

Before the first browser run, install Chromium with `npx playwright install chromium` and run `npm run build`. The browser configuration starts the production app on port 3107 and Storybook on port 6006. Reports and failure traces are written under `out/playwright-report` and `out/test-results`.

The viewport and avatar-redesign suites run their own production server on port 3108. Set `PLAYWRIGHT_PORT` to choose another port, or `PLAYWRIGHT_BASE_URL` to use an existing server. Their reports and screenshots live under `out/iteration/`.

The launch suite also uses port 3108 with one worker. Keep the production build unchanged while a browser suite is running. Set `NEXT_PUBLIC_SITE_URL` to your deployed catalogue origin for canonical metadata and the sitemap; deployments on Vercel can use its production-domain fallback.

Verify production builds as well as development previews: Next.js may order and combine CSS differently in production. Browser checks cover component interactions, keyboard behavior, active overlays, themes, responsive layouts, downloads, and avatar exports.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Blue dither landing with expressive React component previews |
| `/scenic` | Blue Hour engraving and paper-texture landing |
| `/classic` | Original landing, interactive playground, and GamerBoy |
| `/pricing` | MIT license and free-use information |
| `/report-issue` | Prepare a report, then review and submit it on GitHub |
| `/privacy` | Privacy notice and optional analytics preference |
| `/sponsors` | Support the project, with the payment setup status shown explicitly |
| `/components` | Searchable component catalogue |
| `/components?style=terminal` | Direct link to an appearance |
| `/components/[slug]` | Live preview, usage, source, props, and keyboard guidance |
| `/stickers` | Sticker editor, placement playground and npm installation |
| `/components/morphing-icons` | Forty paired icons, animation previews and reusable source |
| `/components/glass-sphere-slider` | Reflective glass, pearl and metal materials with drag and keyboard selection |
| `/components/image-ribbon` | A dense S-shaped photo ribbon with hover lift and an expanding lightbox |
| `/components/thinking-states` | Thirty-six selectable animated light patterns |
| `/components/liquid-metal` | Reflective chrome ribbons with editable finish and motion |
| `/components/grain-gradient` | Gradient playground with ordered effects and pointer interactions |
| `/components/shader-canvas` | Installable low-level shader engine |
| `/components/flowing-water` | Flowing teal water with adjustable sun reflections and ripples |
| `/components/flowing-grass` | Grass with editable wind, blades, colors and pointer interaction |
| `/components/drifting-clouds` | Cumulus clouds with editable shape, sunlight and drift |
| `/components/ink-sweep-button` | Press-and-release action with an ink burst and hand-lettered ZIP |
| `/components/origami-switch` | Form switch with a folded-paper thumb and directional speed lines |
| `/components/lantern-checkbox` | Lantern stamp with an ink check and a diagonal ember flare |
| `/components/paper-fan-disclosure` | Native disclosure with a folding paper fan |
| `/portfolio` | Portfolio artwork with a sample footer, animated truck and sticker socials together |
| `/docs` | Getting started, the four offerings, installation, appearances and theming |
| `/api/components/[slug]?style=retro-os` | Download a component source ZIP |
