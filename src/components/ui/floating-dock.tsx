"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { BookOpen, Compass, Headphones, Paintbrush, PanelsTopLeft, PanelBottomOpen } from "lucide-react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { useMotionActivity } from "./use-motion-activity";
import { bounded } from "./interaction-utils";
import "../../styles/interaction-controls.css";

export type FloatingDockItem = { id: string; label: string; icon: ReactNode; href?: string; disabled?: boolean; badge?: string | number };
export type FloatingDockProps = AppearanceProps & { items?: readonly FloatingDockItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; magnification?: number; itemSize?: number; distance?: number; tiles?: boolean; bounce?: boolean; label?: string; theme?: CreativeTheme };
const DEFAULT_ITEMS: readonly FloatingDockItem[] = [
  { id: "home", label: "Home", icon: <Compass /> },
  { id: "library", label: "Library", icon: <BookOpen /> },
  { id: "palette", label: "Palette", icon: <Paintbrush /> },
  { id: "music", label: "Music", icon: <Headphones /> },
  { id: "display", label: "Display", icon: <PanelsTopLeft /> },
];
const mobileQuery = "(max-width: 767px)";
function subscribeMobile(change: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}
function readMobile() { return window.matchMedia(mobileQuery).matches; }

export function FloatingDock({ items = DEFAULT_ITEMS, value, defaultValue, onValueChange, magnification = 2, itemSize = 40, distance = 150, tiles = true, bounce = true, label = "Workspace shortcuts", theme = "auto", appearance = "polished", className }: FloatingDockProps) {
  const [local, setLocal] = useState(defaultValue ?? items.find((item) => !item.disabled)?.id);
  const [focus, setFocus] = useState(Math.max(0, items.findIndex((item) => !item.disabled)));
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobile = useSyncExternalStore(subscribeMobile, readMobile, () => false), id = useId();
  const root = useRef<HTMLElement>(null), track = useRef<HTMLUListElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const pointer = useRef<number | null>(null), focused = useRef<number | null>(null);
  const springs = useRef<{ value: number; velocity: number }[]>([]);
  const resolved = useCreativeTheme(theme), selected = value ?? local;
  const focusIndex = items[focus] && !items[focus].disabled ? focus : Math.max(0, items.findIndex((item) => !item.disabled));
  useEffect(() => {
    if (!mobile || !mobileOpen) return;
    const frame = requestAnimationFrame(() => track.current?.querySelector<HTMLElement>('button:not(:disabled), a')?.focus());
    const closeOutside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setMobileOpen(false); };
    document.addEventListener("pointerdown", closeOutside);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("pointerdown", closeOutside); };
  }, [mobile, mobileOpen]);

  useMotionActivity(root, {
    onFrame: ({ delta }) => {
      const list = track.current;
      if (!list || mobile) return;
      const elements = Array.from(list.children) as HTMLElement[];
      const boxes = elements.map((element) => element.getBoundingClientRect());
      const base = bounded(itemSize, 36, 64, 40);
      const x = pointer.current ?? (focused.current === null ? null : (boxes[focused.current]?.left ?? 0) + (boxes[focused.current]?.width ?? 0) / 2);
      const steps = Math.max(1, Math.ceil(delta / 8)), dt = delta / 1000 / steps;
      elements.forEach((element, index) => {
        const proximity = x === null || items[index]?.disabled ? 1 : Math.min(1, Math.abs(x - boxes[index].left - boxes[index].width / 2) / bounded(distance, 60, 300, 150));
        const target = 1 + (1 - proximity) * (bounded(magnification, 1, 2, 2) - 1);
        const spring = springs.current[index] ??= { value: 1, velocity: 0 };
        for (let step = 0; step < steps; step++) {
          spring.velocity += ((target - spring.value) * 150 - spring.velocity * 12) / .1 * dt;
          spring.value += spring.velocity * dt;
        }
        // Grow the layout slot too, so enlarged neighbors never collide.
        element.style.setProperty("--dock-size", `${(base * spring.value).toFixed(2)}px`);
      });
    },
    onStatus: (status) => {
      if (status !== "running") Array.from(track.current?.querySelectorAll<HTMLElement>(".dock-icon") ?? []).forEach((icon) => icon.getAnimations?.().forEach((animation) => animation.cancel()));
      if (status !== "reduced") return;
      springs.current = [];
      Array.from(track.current?.children ?? []).forEach((element) => (element as HTMLElement).style.removeProperty("--dock-size"));
    },
  });
  const activate = (item: FloatingDockItem, index: number) => {
    if (item.disabled) return;
    if (value === undefined) setLocal(item.id);
    onValueChange?.(item.id);
    if (mobile) { setMobileOpen(false); toggle.current?.focus(); }
    const icon = track.current?.children[index]?.querySelector(".dock-icon") as HTMLElement | null;
    if (bounce && root.current?.dataset.motion === "running" && icon?.animate) {
      icon.getAnimations().forEach((animation) => animation.cancel());
      icon.animate([{ transform: "translateY(0)" }, { transform: "translateY(-9px)", offset: .32 }, { transform: "translateY(0)", offset: .62 }, { transform: "translateY(-3px)", offset: .8 }, { transform: "translateY(0)" }], { duration: 430, easing: "cubic-bezier(.22,.8,.3,1)" });
    }
  };
  return <nav ref={root} className={["creative-surface interaction-surface floating-dock", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} data-tiles={tiles} data-mobile-open={mobileOpen} aria-label={label} style={{ "--dock-selection-stroke": "url(#" + id + "-selection)", "--dock-item-base": bounded(itemSize, 36, 64, 40) } as CSSProperties}
    onKeyDown={(event) => { if (mobile && mobileOpen && event.key === "Escape") { event.preventDefault(); setMobileOpen(false); toggle.current?.focus(); } }}
    onBlur={(event) => { if (mobile && !event.currentTarget.contains(event.relatedTarget)) setMobileOpen(false); }}>
    <svg className="dock-gradient-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs><linearGradient id={id + "-selection"} x2="1" y2="1">
        <stop offset="0" className="dock-gradient-light" />
        <stop offset=".55" className="dock-gradient-mid" />
        <stop offset="1" className="dock-gradient-deep" />
      </linearGradient></defs>
    </svg>
    <ul ref={track} id={id} inert={mobile && !mobileOpen} aria-hidden={mobile && !mobileOpen ? true : undefined} style={{ "--dock-count": items.length } as CSSProperties}
      onPointerMove={(event) => { if (event.pointerType !== "touch") pointer.current = event.clientX; }}
      onPointerLeave={() => { pointer.current = null; }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) focused.current = null; }}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
        event.preventDefault(); pointer.current = null;
        const enabled = items.map((item, index) => item.disabled ? -1 : index).filter((index) => index >= 0);
        if (!enabled.length) return;
        const position = Math.max(0, enabled.indexOf(focusIndex));
        const index = event.key === "Home" ? enabled[0] : event.key === "End" ? enabled[enabled.length - 1] : enabled[(position + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + enabled.length) % enabled.length];
        (track.current?.children[index]?.querySelector("button, a") as HTMLElement | null)?.focus();
      }}>
      {items.map((item, index) => {
        const hasBadge = item.badge !== undefined && item.badge !== "" && item.badge !== 0;
        const content = <><span className="dock-icon" aria-hidden="true">{item.icon}</span>{hasBadge && <span className="dock-badge" aria-hidden="true">{typeof item.badge === "number" && item.badge > 99 ? "99+" : item.badge}</span>}<span className="dock-tooltip" aria-hidden="true">{item.label}</span></>;
        const shared = { className: "floating-dock-item", "aria-label": hasBadge ? `${item.label}, ${item.badge} notifications` : item.label, tabIndex: !item.disabled && index === focusIndex ? 0 : -1, onFocus: () => { setFocus(index); focused.current = index; } };
        return <li key={item.id} data-active={selected === item.id} style={{ "--dock-order": index } as CSSProperties}>
          {item.href && !item.disabled ? <a {...shared} href={item.href} aria-current={selected === item.id ? "page" : undefined} onClick={() => activate(item, index)}>{content}</a> : <button {...shared} type="button" disabled={item.disabled} aria-pressed={selected === item.id} onClick={() => activate(item, index)}>{content}</button>}
        </li>;
      })}
    </ul>
    <button ref={toggle} type="button" className="dock-mobile-toggle" aria-label={mobileOpen ? "Close shortcuts" : "Open shortcuts"} aria-expanded={mobileOpen} aria-controls={id} onClick={() => setMobileOpen(!mobileOpen)}><PanelBottomOpen aria-hidden="true" /></button>
  </nav>;
}
