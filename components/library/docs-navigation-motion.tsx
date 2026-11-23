"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MorphIcon, useMorphReducedMotion, type MorphIconName } from "../ui/morphing-icons";
import { compileMorphPath, morphEase, morphPathFrame } from "../ui/morph-icon-motion";

const offeringIcons: Record<string, MorphIconName> = { components: "layout", blocks: "folder", stickers: "star" };
const groupIcons: Record<string, MorphIconName> = {
  installation: "download", primitives: "layout", backgrounds: "cloud", galleries: "camera",
  motion: "shuffle", typography: "edit", navigation: "sidebar", characters: "user",
  audio: "play-pause", motorsport: "repeat", portfolio: "bookmark", ai: "message",
  layout: "layout", experimental: "settings", collections: "sun-moon",
};

/** Only the glyph responds to input; idle navigation owns no animation clocks. */
function useControlEngagement() {
  const ref = useRef<HTMLSpanElement>(null);
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    const control = ref.current?.closest("a, button");
    if (!control) return;
    let hovered = false, focused = control === document.activeElement;
    const enter = () => { hovered = true; setEngaged(true); };
    const leave = () => { hovered = false; setEngaged(focused); };
    const focus = () => { focused = true; setEngaged(true); };
    const blur = () => { focused = false; setEngaged(hovered); };
    control.addEventListener("pointerenter", enter);
    control.addEventListener("pointerleave", leave);
    control.addEventListener("focus", focus);
    control.addEventListener("blur", blur);
    return () => {
      control.removeEventListener("pointerenter", enter);
      control.removeEventListener("pointerleave", leave);
      control.removeEventListener("focus", focus);
      control.removeEventListener("blur", blur);
    };
  }, []);
  return { ref, engaged };
}

const shapePath = compileMorphPath({
  from: "M12 4C20 4 20 4 20 12C20 20 20 20 12 20C4 20 4 20 4 12C4 4 4 4 12 4Z",
  to: "M12 4C16.418 4 20 7.582 20 12C20 16.418 16.418 20 12 20C7.582 20 4 16.418 4 12C4 7.582 7.582 4 12 4Z",
});

function DocsMorphingShapesIcon() {
  const { ref, engaged } = useControlEngagement();
  const path = useRef<SVGPathElement>(null), position = useRef(0);
  const reduced = useMorphReducedMotion();
  useLayoutEffect(() => {
    let frame = 0;
    const target = engaged ? 1 : 0, start = position.current;
    const paint = (progress: number) => {
      position.current = progress;
      path.current?.setAttribute("d", morphPathFrame(shapePath, progress).d);
    };
    if (reduced || start === target) { paint(target); return; }
    const begin = performance.now(), duration = 260 * Math.abs(target - start);
    const step = (now: number) => {
      const progress = Math.min(1, (now - begin) / duration);
      paint(start + (target - start) * morphEase(progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [engaged, reduced]);
  return <span ref={ref} className="docs-nav-offering-icon" data-motion={reduced ? "reduced" : "idle"} aria-hidden="true"><svg data-morph-icon="shapes" data-state={engaged ? "active" : "idle"} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path ref={path} d={morphPathFrame(shapePath, 0).d} /></svg></span>;
}

function DocsNavGlyph({ name, active = false, offering = false }: { name: MorphIconName; active?: boolean; offering?: boolean }) {
  const { ref, engaged } = useControlEngagement();
  const reduced = useMorphReducedMotion();
  return <span ref={ref} className={offering ? "docs-nav-offering-icon" : "docs-nav-group-icon"} data-motion={reduced ? "reduced" : "idle"} aria-hidden="true"><MorphIcon name={name} active={active || engaged} size={18} strokeWidth={1.5} duration={260} animateActivity={false} decorative /></span>;
}

export function DocsOfferingIcon({ offering }: { offering: string }) {
  return offering === "morphing-icons" ? <DocsMorphingShapesIcon /> : <DocsNavGlyph name={offeringIcons[offering] ?? "layout"} offering />;
}

export function DocsGroupIcon({ group, expanded = false }: { group: string; expanded?: boolean }) {
  return <DocsNavGlyph name={groupIcons[group] ?? "folder"} active={expanded} />;
}

export function DocsInstallationLabel() {
  return <span className="docs-nav-installation-label"><DocsGroupIcon group="installation" /><span>Installation</span></span>;
}
