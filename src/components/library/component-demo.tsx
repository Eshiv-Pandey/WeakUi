"use client";

import { lazy, Suspense } from "react";
import type { Appearance } from "../ui/appearance";
import { INTERACTIVE_SLUGS } from "../../lib/interactive-components";
import { PORTFOLIO_COMPONENT_SLUGS } from "../../lib/portfolio-components";
import { ADAPTIVE_COMPONENT_SLUGS } from "../../lib/adaptive-components";
import { ATMOSPHERE_SLUGS } from "../../lib/atmosphere-components";
import { CREATIVE_COMPONENT_SLUGS } from "../../lib/creative-components";
import { REFERENCE_COMPONENT_SLUGS } from "../../lib/reference-components";
import { ANIME_COMPONENT_SLUGS } from "../../lib/anime-components";
import { AI_DEMO_SLUGS, NAVIGATION_DEMO_SLUGS, LAUNCH_FORM_DEMO_SLUGS, MOTORSPORT_DEMO_SLUGS, CHARACTER_DEMO_SLUGS } from "../../lib/demo-groups";
import "../../styles/component-preview-fit.css";
import "../../styles/thinking-states.css";

const PrimitiveDemo = lazy(() => import("./primitive-demo"));
const InteractiveDemo = lazy(() => import("./interactive-demo"));
const CursorDemo = lazy(() => import("./cursor-demo"));
const AnimeDemos = lazy(() => import("./anime-demos"));
const AvatarDemo = lazy(() => import("./avatar-demo"));
const MotorsportPreview = lazy(() => import("./motorsport-preview"));
const CharacterPreview = lazy(() => import("./character-preview"));
const MascotDemo = lazy(() => import("./mascot-demo"));
const GamerBoy = lazy(() => import("../ui/gamer-boy").then(module => ({ default: module.GamerBoy })));
const LaunchFormDemo = lazy(() => import("./launch-form-demo"));
const NavigationDemo = lazy(() => import("./navigation-demos").then(module => ({ default: module.NavigationDemo })));
const AIDemo = lazy(() => import("./ai-demos").then(module => ({ default: module.AIDemo })));
const SceneDemo = lazy(() => import("./scene-demos").then(module => ({ default: module.SceneDemo })));
const WallSwitchDemo = lazy(() => import("./wall-switch-demo").then(module => ({ default: module.WallSwitchDemo })));
const EndlessFilmDemo = lazy(() => import("./endless-film-demo").then(module => ({ default: module.EndlessFilmDemo })));
const StickerSocialDemo = lazy(() => import("./sticker-social-demo").then(module => ({ default: module.StickerSocialDemo })));
const StickerPackDemo = lazy(() => import("./sticker-pack-demo").then(module => ({ default: module.StickerPackDemo })));
const MorphIconsDemo = lazy(() => import("./morph-icons-demo").then(module => ({ default: module.MorphIconsDemo })));
const EmberlingPreview = lazy(() => import("./emberling-preview"));
const PixelPetsDemo = lazy(() => import("./pixel-pets-demo"));
const HumanAvatarDemo = lazy(() => import("./human-avatar-demo"));
const ReferenceTextDemo = lazy(() => import("./reference-text-demo"));
const BlinkingSquaresDemo = lazy(() => import("./blinking-squares-demo"));
const FloatingDockDemo = lazy(() => import("./floating-dock-demo"));
const AgentMapDemo = lazy(() => import("./agent-map-demo"));
const GlyphOrbDemo = lazy(() => import("./glyph-orb-demo"));
const MaskedHeadingDemo = lazy(() => import("./masked-heading-demo"));
const HeroEffectsDemo = lazy(() => import("./hero-effects-demo"));
const MossTextDemo = lazy(() => import("./moss-text-demo"));
const AtmosphereDemo = lazy(() => import("./atmosphere-demos"));
const ElasticCardsDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.ElasticCardsDemo })));
const LayeredMenuDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.LayeredMenuDemo })));
const WheelSelectDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.WheelSelectDemo })));
const ExpandingGalleryDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.ExpandingGalleryDemo })));

const PortfolioDemos = lazy(() => import("./portfolio-demos"));
const PaperCutDemo = lazy(() => import("./paper-cut-demo"));
const GitHubGraphDemo = lazy(() => import("./github-graph-demo"));
const AdaptiveDemos = lazy(() => import("./adaptive-demos"));
const CreativeDemo = lazy(() => import("./creative-demos"));
const ReferenceDemo = lazy(() => import("./reference-demos"));
const ShaderCanvasDemo = lazy(() => import("./shader-canvas-demo"));
const FlowingWaterDemo = lazy(() => import("./flowing-water-demo"));
const FlowingGrassDemo = lazy(() => import("./flowing-grass-demo"));
const DriftingCloudsDemo = lazy(() => import("./drifting-clouds-demo"));
function ShaderFallback({ kind = "gradient" }: { kind?: "gradient" | "water" | "grass" | "clouds" | "metal" }) {
  const colors = { gradient: "#ff4d00,#ff1e56,#ad32ff,#38f2ff,#ffb900", water: "#001d31,#067b83,#23989f", grass: "#071f16,#76aa3c,#d5ee94", clouds: "#087bbd,#fffdf7,#6d95b6", metal: "#e4e5df,#d6dee0,#f6f3e7,#d6dee0,#e4e5df" };
  return <div data-preview-pending className={`shader-canvas${kind === "metal" ? " liquid-metal" : ""}`} data-renderer="fallback" role="img" aria-label={`${kind} preview`} style={{ width: "100%", height: 460, borderRadius: 14, background: `linear-gradient(125deg,${colors[kind]})` }} />;
}

type DemoProps = { slug: string; appearance?: Appearance; thumbnail?: boolean };

/** Only the selected demo family is loaded; the live preview remains server-rendered. */
export function ComponentDemo(props: DemoProps) {
  if (props.slug === "pixel-heart-cursor" || props.slug === "thermal-cursor" || props.slug === "fire-cursor") return <Suspense fallback={<div data-preview-pending />}><CursorDemo key={props.slug} {...props} /></Suspense>;
  return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending role="status">Loading preview...</div>}><Demo {...props} /></Suspense>;
}

function Demo({ slug, appearance = "polished", thumbnail = false }: DemoProps) {
  if (INTERACTIVE_SLUGS.includes(slug)) return <InteractiveDemo key={slug} slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (ANIME_COMPONENT_SLUGS.includes(slug)) return <AnimeDemos key={slug} slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (ADAPTIVE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing card preview...</div>}><AdaptiveDemos slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "sticker-social-icons") return <StickerSocialDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "sticker-pack") return <StickerPackDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "morphing-icons") return <MorphIconsDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "elastic-cards") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing photo deck...</div>}><ElasticCardsDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "layered-menu") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing navigation...</div>}><LayeredMenuDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "wheel-select") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing options...</div>}><WheelSelectDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "expanding-gallery") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing gallery...</div>}><ExpandingGalleryDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (ATMOSPHERE_SLUGS.includes(slug as typeof ATMOSPHERE_SLUGS[number])) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing atmosphere...</div>}><AtmosphereDemo slug={slug as typeof ATMOSPHERE_SLUGS[number]} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "agent-map") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing map...</div>}><AgentMapDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "glyph-orb") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing glyphs...</div>}><GlyphOrbDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "masked-heading") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing heading...</div>}><MaskedHeadingDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "trail-hero" || slug === "dither-flow") return <HeroEffectsDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "moss-text") return <MossTextDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "blinking-squares") return <BlinkingSquaresDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "floating-dock") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing dock...</div>}><FloatingDockDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "paper-cut") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing paper layers...</div>}><PaperCutDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (PORTFOLIO_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing portfolio preview...</div>}><PortfolioDemos slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (CREATIVE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing preview...</div>}><CreativeDemo slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "human-avatar") return <HumanAvatarDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "cipher-text" || slug === "wiggle-text" || slug === "flip-board") return <ReferenceTextDemo kind={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (REFERENCE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={slug === "liquid-metal" ? <ShaderFallback kind="metal" /> : <div className="creative-demo-loading" data-preview-pending>Preparing preview...</div>}><ReferenceDemo slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if ((NAVIGATION_DEMO_SLUGS as readonly string[]).includes(slug)) return <NavigationDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "wall-switch") return <WallSwitchDemo appearance={appearance} />;
  if (slug === "endless-film") return <EndlessFilmDemo appearance={appearance} thumbnail={thumbnail} />;
  if (["neon-sign-404", "chai-break-404", "pavilion-footer"].includes(slug)) return <SceneDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if ((AI_DEMO_SLUGS as readonly string[]).includes(slug)) return <AIDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;

  if ((LAUNCH_FORM_DEMO_SLUGS as readonly string[]).includes(slug)) return <LaunchFormDemo slug={slug} appearance={appearance} />;
  if ((MOTORSPORT_DEMO_SLUGS as readonly string[]).includes(slug)) return <MotorsportPreview slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if ((CHARACTER_DEMO_SLUGS as readonly string[]).includes(slug)) return <CharacterPreview slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (["avatar", "avatar-group", "avatar-editor"].includes(slug)) return <AvatarDemo slug={slug} appearance={appearance} />;
  switch (slug) {
    case "github-graph": return <Suspense fallback={<div className="creative-demo-loading">Loading graph...</div>}><GitHubGraphDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "shader-canvas": return <Suspense fallback={<ShaderFallback />}><ShaderCanvasDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "flowing-water": return <Suspense fallback={<ShaderFallback kind="water" />}><FlowingWaterDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "flowing-grass": return <Suspense fallback={<ShaderFallback kind="grass" />}><FlowingGrassDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "drifting-clouds": return <Suspense fallback={<ShaderFallback kind="clouds" />}><DriftingCloudsDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "emberling": return <EmberlingPreview appearance={appearance} thumbnail={thumbnail} />;
    case "pixel-pets": return <PixelPetsDemo appearance={appearance} thumbnail={thumbnail} />;
    case "mascot-avatar": return <MascotDemo appearance={appearance} thumbnail={thumbnail} />;
    case "gamer-boy": return <GamerBoy appearance={appearance} />;
    default: return <PrimitiveDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  }
}
