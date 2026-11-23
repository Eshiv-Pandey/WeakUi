"use client";

import { useEffect, useRef, useState } from "react";
import { MorphIcon, getMorphIcon, useMorphReducedMotion, type MorphIconName } from "../ui/morphing-icons";
import { compileMorphPath, morphEase, morphPathFrame, type CompiledMorphPath } from "../ui/morph-icon-motion";

const offeringIcons: Record<string, { name: MorphIconName; offset: number }> = {
  installation: { name: "download", offset: 0 }, components: { name: "layout", offset: 180 },
  blocks: { name: "folder", offset: 360 }, stickers: { name: "star", offset: 720 },
};
const groupIcons: Record<string, MorphIconName> = {
  installation: "download", primitives: "layout", backgrounds: "cloud", galleries: "camera",
  motion: "shuffle", typography: "edit", navigation: "sidebar", characters: "user",
  audio: "play-pause", motorsport: "repeat", portfolio: "bookmark", ai: "message",
  layout: "layout", experimental: "settings", collections: "sun-moon",
};

type NavigationClock = { add: (element: HTMLSpanElement, paint: (time: number, reduced: boolean) => void) => () => void };
type NavigationEntry = { element: HTMLSpanElement; control: HTMLElement; clock: number; visible: boolean; engaged: boolean; running: boolean; paint: (time: number, reduced: boolean) => void };
const navigationClocks = new WeakMap<Document, NavigationClock>();

/** All mounted navigation trees share one frame, visibility listener and media query. */
function createNavigationClock(document: Document): NavigationClock {
  const win = document.defaultView!;
  const media = typeof win.matchMedia === "function" ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const entries = new Map<Element, NavigationEntry>();
  let frame = 0, previous: number | null = null;
  const stop = () => { if (frame) win.cancelAnimationFrame(frame); frame = 0; previous = null; };
  function tick(now: number) {
    frame = 0;
    const delta = previous === null ? 0 : Math.max(0, Math.min(50, now - previous));
    previous = now;
    for (const entry of entries.values()) if (entry.running) { entry.clock += delta; entry.paint(entry.clock, false); }
    if ([...entries.values()].some(entry => entry.running)) frame = win.requestAnimationFrame(tick);
  }
  function synchronize() {
    for (const entry of entries.values()) {
      const reduced = !!media?.matches;
      const status = reduced ? "reduced" : entry.visible && !entry.engaged && document.visibilityState !== "hidden" ? "running" : "paused";
      entry.running = status === "running";
      if (entry.element.dataset.motion !== status) {
        entry.element.dataset.motion = status;
        entry.control.dataset.docsMotion = status;
        if (reduced) { entry.clock = 0; entry.paint(0, true); }
      }
    }
    if ([...entries.values()].some(entry => entry.running)) { if (!frame) frame = win.requestAnimationFrame(tick); }
    else stop();
  }
  const observer = typeof win.IntersectionObserver === "function" ? new win.IntersectionObserver(changes => {
    for (const change of changes) { const entry = entries.get(change.target); if (entry) entry.visible = change.isIntersecting; }
    synchronize();
  }, { threshold: .01 }) : null;
  document.addEventListener("visibilitychange", synchronize);
  media?.addEventListener("change", synchronize);
  return {
    add(element, paint) {
      const control = element.closest<HTMLElement>(".docs-nav-installation-row") ?? element.closest<HTMLElement>("a, button");
      if (!control) return () => {};
      const previousWave = control.style.getPropertyValue("--docs-link-wave-x"), previousStatus = control.getAttribute("data-docs-motion");
      let hovered = false, focused = control.contains(document.activeElement);
      const entry: NavigationEntry = { element, control, clock: 0, visible: !observer, engaged: focused, running: false, paint };
      const update = () => { entry.engaged = hovered || focused; synchronize(); };
      const enter = (event: PointerEvent) => { if (event.pointerType === "touch") return; hovered = true; update(); };
      const leave = () => { hovered = false; update(); };
      const focus = () => { focused = true; update(); };
      const blur = (event: FocusEvent) => { focused = event.relatedTarget instanceof win.Node && control.contains(event.relatedTarget); update(); };
      control.addEventListener("pointerenter", enter);
      control.addEventListener("pointerleave", leave);
      control.addEventListener("focusin", focus);
      control.addEventListener("focusout", blur);
      entries.set(element, entry); paint(0, !!media?.matches);
      observer?.observe(element); synchronize();
      return () => {
        control.removeEventListener("pointerenter", enter);
        control.removeEventListener("pointerleave", leave);
        control.removeEventListener("focusin", focus);
        control.removeEventListener("focusout", blur);
        observer?.unobserve(element); entries.delete(element);
        if (previousWave) control.style.setProperty("--docs-link-wave-x", previousWave); else control.style.removeProperty("--docs-link-wave-x");
        if (previousStatus === null) control.removeAttribute("data-docs-motion"); else control.setAttribute("data-docs-motion", previousStatus);
        if (entries.size) synchronize();
        else { stop(); observer?.disconnect(); document.removeEventListener("visibilitychange", synchronize); media?.removeEventListener("change", synchronize); navigationClocks.delete(document); }
      };
    },
  };
}

/** Family icons still change only on input or expansion, without idle frame work. */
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
    control.addEventListener("pointerenter", enter); control.addEventListener("pointerleave", leave);
    control.addEventListener("focus", focus); control.addEventListener("blur", blur);
    return () => {
      control.removeEventListener("pointerenter", enter); control.removeEventListener("pointerleave", leave);
      control.removeEventListener("focus", focus); control.removeEventListener("blur", blur);
    };
  }, []);
  return { ref, engaged };
}

const offeringShapes = [
  "M12 4C20 4 20 4 20 12C20 20 20 20 12 20C4 20 4 20 4 12C4 4 4 4 12 4Z",
  "M12 4C16.418 4 20 7.582 20 12C20 16.418 16.418 20 12 20C7.582 20 4 16.418 4 12C4 7.582 7.582 4 12 4Z",
  "M12 3C15 6 18 9 21 12C18 15 15 18 12 21C9 18 6 15 3 12C6 9 9 6 12 3Z",
];
const shapePaths = offeringShapes.map((from, index) => compileMorphPath({ from, to: offeringShapes[(index + 1) % offeringShapes.length] }));
const initialShapePaths = [shapePaths[0]];

function paintPath(node: SVGPathElement, path: CompiledMorphPath, progress: number) {
  const value = morphPathFrame(path, progress);
  node.setAttribute("d", value.d); node.setAttribute("opacity", String(value.opacity));
  if (value.transform) node.setAttribute("transform", value.transform); else node.removeAttribute("transform");
  if (value.draw !== undefined) { node.setAttribute("pathLength", "1"); node.setAttribute("stroke-dasharray", "1"); node.setAttribute("stroke-dashoffset", String(1 - value.draw)); }
}

function DocsLoopingIcon({ offering }: { offering: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shape = offering === "morphing-icons", settings = offeringIcons[offering] ?? offeringIcons.components;
  const paths = shape ? initialShapePaths : getMorphIcon(settings.name).paths;
  useEffect(() => {
    const element = ref.current;
    if (!element?.ownerDocument.defaultView) return;
    const document = element.ownerDocument, svg = element.querySelector("svg")!, nodes = [...svg.querySelectorAll("path")];
    const control = element.closest<HTMLElement>(".docs-nav-installation-row") ?? element.closest<HTMLElement>("a, button");
    let clock = navigationClocks.get(document);
    if (!clock) { clock = createNavigationClock(document); navigationClocks.set(document, clock); }
    return clock.add(element, (time, reduced) => {
      const shifted = reduced ? 0 : time + (shape ? 540 : settings.offset);
      const segment = Math.floor(shifted / 1350), progress = reduced ? 0 : morphEase(Math.max(0, (shifted % 1350 - 450) / 900));
      const value = shape || segment % 2 === 0 ? progress : 1 - progress;
      if (shape) paintPath(nodes[0], shapePaths[segment % shapePaths.length], progress);
      else paths.forEach((path, index) => paintPath(nodes[index], path, value));
      const state = value >= .5 ? "active" : "idle";
      if (svg.dataset.state !== state) svg.dataset.state = state;
      control?.style.setProperty("--docs-link-wave-x", `${250 - shifted % 4000 / 4000 * 500}%`);
    });
  }, [offering, shape, settings, paths]);
  return <span ref={ref} className="docs-nav-offering-icon" data-motion="paused" aria-hidden="true"><svg data-morph-icon={shape ? "shapes" : settings.name} data-state="idle" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths.map((path, index) => { const initial = morphPathFrame(path, 0); return <path key={index} d={initial.d} opacity={initial.opacity} transform={initial.transform} pathLength={initial.draw !== undefined ? 1 : undefined} strokeDasharray={initial.draw !== undefined ? 1 : undefined} strokeDashoffset={initial.draw !== undefined ? 1 - initial.draw : undefined} fill={path.filled ? "currentColor" : "none"} stroke={path.filled ? "none" : undefined}/>; })}</svg></span>;
}

function DocsNavGlyph({ name, active = false }: { name: MorphIconName; active?: boolean }) {
  const { ref, engaged } = useControlEngagement();
  const reduced = useMorphReducedMotion();
  return <span ref={ref} className="docs-nav-group-icon" data-motion={reduced ? "reduced" : "idle"} aria-hidden="true"><MorphIcon name={name} active={active || engaged} size={18} strokeWidth={1.5} duration={260} animateActivity={false} decorative /></span>;
}

export function DocsOfferingIcon({ offering }: { offering: string }) { return <DocsLoopingIcon offering={offering} />; }
export function DocsGroupIcon({ group, expanded = false }: { group: string; expanded?: boolean }) { return <DocsNavGlyph name={groupIcons[group] ?? "folder"} active={expanded} />; }
export function DocsInstallationLabel() { return <span className="docs-nav-installation-label"><DocsLoopingIcon offering="installation" /><span className="docs-nav-link-label">Installation</span></span>; }
