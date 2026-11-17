"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { useMotionActivity } from "../ui/use-motion-activity";
import "../../styles/sidebar-tree-lines.css";

/** One measured spine keeps the pulse continuous across rows and subgroup gaps. */
export function SidebarTreeLines({ revision = "" }: { revision?: string }) {
  const svg = useRef<SVGSVGElement>(null), base = useRef<SVGPathElement>(null), pulse = useRef<SVGPathElement>(null);
  const gradient = useRef<SVGLinearGradientElement>(null), geometry = useRef<{ start: number; end: number } | null>(null);
  const gradientId = `sidebar-tree-${useId()}`;

  useLayoutEffect(() => {
    const element = svg.current, root = element?.parentElement;
    const view = root?.ownerDocument.defaultView;
    if (!element || !root || !view) return;
    let disposed = false;
    function measure() {
      if (disposed) return;
      const bounds = root!.getBoundingClientRect();
      const origin = root!.querySelector<HTMLElement>("[data-tree-origin]");
      const items = [...root!.querySelectorAll<HTMLElement>("[data-tree-item]")].map(item => item.getBoundingClientRect()).filter(item => item.height > 0);
      if (!bounds.width || !bounds.height || !origin || !items.length) {
        geometry.current = null;
        element!.removeAttribute("data-ready");
        return;
      }
      const inset = parseFloat(view!.getComputedStyle(root!).getPropertyValue("--sidebar-tree-inset")) || 9;
      const x = items[0].left - bounds.left - inset, start = origin.getBoundingClientRect().bottom - bounds.top - 3;
      const centers = items.map(item => item.top - bounds.top + item.height / 2), end = centers[centers.length - 1];
      const path = [`M${x} ${start}V${end - 8}`, ...centers.map(y => `M${x} ${y - 8}Q${x} ${y} ${x + 8} ${y}H${x + 14}`)].join(" ");
      base.current?.setAttribute("d", path);
      pulse.current?.setAttribute("d", path);
      element!.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
      element!.setAttribute("data-ready", "true");
      geometry.current = { start, end };
    }
    measure();
    const observer = typeof view.ResizeObserver === "function" ? new view.ResizeObserver(measure) : null;
    observer?.observe(root);
    view.addEventListener("resize", measure);
    void root.ownerDocument.fonts.ready.then(measure);
    return () => {
      disposed = true;
      observer?.disconnect();
      view.removeEventListener("resize", measure);
      geometry.current = null;
      element.removeAttribute("data-ready");
    };
  }, [revision]);

  useMotionActivity(svg, {
    onFrame: ({ time }) => {
      const route = geometry.current, paint = gradient.current;
      if (!route || !paint) return;
      const distance = route.end - route.start, band = Math.min(90, Math.max(38, distance * .28));
      const duration = Math.min(6500, Math.max(1800, (distance + band) / .14)), phase = Math.min(1, time % (duration + 1100) / duration);
      const head = route.start + (distance + band) * phase;
      paint.setAttribute("y1", String(head - band));
      paint.setAttribute("y2", String(head));
    },
  });

  return <svg ref={svg} className="sidebar-tree-lines" aria-hidden="true" focusable="false" preserveAspectRatio="none">
    <defs><linearGradient ref={gradient} id={gradientId} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-68" y2="0">
      <stop offset="0" stopColor="var(--sidebar-tree-pulse)" stopOpacity="0" />
      <stop offset=".35" stopColor="var(--sidebar-tree-pulse)" stopOpacity=".3" />
      <stop offset=".7" stopColor="var(--sidebar-tree-pulse)" stopOpacity="1" />
      <stop offset=".9" stopColor="var(--sidebar-tree-pulse)" stopOpacity="1" />
      <stop offset="1" stopColor="var(--sidebar-tree-pulse)" stopOpacity="0" />
    </linearGradient></defs>
    <path ref={base} className="sidebar-tree-base" d="" />
    <path ref={pulse} className="sidebar-tree-pulse" d="" stroke={`url(#${gradientId})`} />
  </svg>;
}
