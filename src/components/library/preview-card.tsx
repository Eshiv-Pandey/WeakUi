"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ADAPTIVE_COMPONENT_SLUGS } from "../../lib/adaptive-components";
import { INTERACTIVE_SLUGS } from "../../lib/interactive-components";
import { PRIMITIVE_COMPONENT_SLUGS } from "../../lib/component-presentation";
import { useDemoPlayer, type DemoStep } from "./use-demo-player";
import "../../styles/preview-card.css";

export const AUTONOMOUS_PREVIEWS = new Set(["shader-canvas", "flowing-water", "flowing-grass", "drifting-clouds", "grain-gradient", "anime-fire", "season-tree", "marquee", "skeleton", "progress", "thinking-indicator", "thinking-states", "chat-orb", "morphing-icons", "open-wheel-car", "superbike", "mini-driver", "helmet", "race-progress", "race-start-lights"]);
export const FULL_CANVAS_PREVIEWS = new Set(["shader-canvas", "flowing-water", "flowing-grass", "drifting-clouds", "grain-gradient", "liquid-metal", "anime-fire", "dither-flow", "electric-bolt", "satin-waves", "contour-landscape", "phosphor-screen", "photo-garland", "thinking-states"]);
export const STATIC_PREVIEWS = new Set(["button", "input", "textarea", "checkbox", "switch", "radio-group", "slider", "toggle", "toggle-group", "select", "combobox", "label", "badge", "avatar", "avatar-group", "card", "stat-card", "separator", "breadcrumb", "pagination", "table", "alert", "empty-state", "aspect-ratio", "scroll-area", "sticker-social-icons", "github-graph"]);
ADAPTIVE_COMPONENT_SLUGS.forEach(slug => STATIC_PREVIEWS.add(slug));
PRIMITIVE_COMPONENT_SLUGS.forEach(slug => STATIC_PREVIEWS.add(slug));

STATIC_PREVIEWS.add("paper-cut");
INTERACTIVE_SLUGS.forEach(slug => { STATIC_PREVIEWS.add(slug); FULL_CANVAS_PREVIEWS.add(slug); });

/** Simple catalogue examples stay still and do not consume a playback slot. */
export function PreviewCard({ staticPreview = false, ...props }: { children: ReactNode; demo?: DemoStep[]; autonomous?: boolean; pixel?: boolean; label: string; staticPreview?: boolean; interactive?: boolean; intentOnly?: boolean; eager?: boolean }) {
  if (staticPreview) return <StaticPreviewCard eager={props.eager}>{props.children}</StaticPreviewCard>;
  return <PlayingPreviewCard {...props} />;
}

/** Static examples mount near the viewport and release distant DOM without playback. */
function StaticPreviewCard({ children, eager = false }: { children: ReactNode; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (eager) return;
    if (typeof IntersectionObserver === "undefined") { const fallback = window.setTimeout(() => setVisible(true), 0); return () => window.clearTimeout(fallback); }
    const observer = new IntersectionObserver(entries => {
      setVisible(entries.some(entry => entry.isIntersecting));
    }, { rootMargin: "240px" });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, [eager]);
  return <div ref={root} className="component-thumbnail demo-preview" data-static="true" data-playing="false" data-motion="paused" data-motion-control="paused" aria-hidden="true"><div className="thumbnail-inner" inert>{(eager || visible) && children}</div></div>;
}
/** Visible previews retain their state on hover; distant previews keep an inert frame. */
function PlayingPreviewCard({ children, demo, autonomous = false, pixel = false, label, interactive = true, intentOnly = false, eager = false }: { children: ReactNode; demo?: DemoStep[]; autonomous?: boolean; pixel?: boolean; label: string; interactive?: boolean; intentOnly?: boolean; eager?: boolean }) {
  const { root, live, still, cursor, mounted } = useDemoPlayer(demo, autonomous, { intentOnly, eager });
  return <div ref={root} className="component-thumbnail demo-preview" data-pixel={pixel} data-cursor="false" data-intent-only={intentOnly || undefined} data-playing={intentOnly ? "false" : undefined} data-motion={intentOnly ? "paused" : undefined} data-motion-control="paused" role={interactive ? "group" : undefined} tabIndex={interactive ? 0 : undefined} aria-label={interactive ? label : undefined} aria-hidden={interactive ? undefined : true}>
    <div ref={still} className="preview-still" hidden={mounted} inert aria-hidden="true" />
    {mounted && <div ref={live} className="thumbnail-inner" inert={!interactive}>{children}</div>}
    <span ref={cursor} className="preview-cursor" aria-hidden="true"><i /><svg viewBox="0 0 20 24"><path d="M2 2 17 13l-7 1-4 7Z" /></svg></span>
  </div>;
}
