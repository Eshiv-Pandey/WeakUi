"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import "../../styles/kinetic-components.css";

export type LayeredMenuItem = { id: string; label: string; href: string; description?: string; current?: boolean; target?: "_blank" | "_self" };
export type LayeredMenuSocialLink = { label: string; href: string; target?: "_blank" | "_self" };
export type LayeredMenuProps = AppearanceProps & {
  items: readonly LayeredMenuItem[]; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void;
  onNavigate?: (item: LayeredMenuItem) => void; brand?: ReactNode; children?: ReactNode; footer?: ReactNode;
  numbered?: boolean; socialLinks?: readonly LayeredMenuSocialLink[]; socialLabel?: string;
  fullScreen?: boolean; height?: number | string; accent?: string; label?: string; theme?: CreativeTheme;
};

const subscribeToMount = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Two colored sheets lead a light navigation drawer with staggered oversized links. */
export function LayeredMenu({ items, open: controlled, defaultOpen = false, onOpenChange, onNavigate, brand = "Studio", children, footer, numbered = true, socialLinks = [], socialLabel = "Socials", fullScreen = true, height = 520, accent = "#d08563", label = "Site navigation", theme = "auto", appearance = "polished", className }: LayeredMenuProps) {
  const [local, setLocal] = useState(defaultOpen), open = controlled ?? local, resolved = useCreativeTheme(theme), id = useId();
  const mounted = useSyncExternalStore(subscribeToMount, clientSnapshot, serverSnapshot);
  const trigger = useRef<HTMLButtonElement>(null), drawer = useRef<HTMLDivElement>(null);
  const latest = useRef({ controlled, onOpenChange });
  useEffect(() => { latest.current = { controlled, onOpenChange }; }, [controlled, onOpenChange]);
  function setOpen(next: boolean) { if (controlled === undefined) setLocal(next); onOpenChange?.(next); }
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : trigger.current;
    const overflow = document.body.style.overflow;
    if (fullScreen) document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => drawer.current?.querySelector<HTMLButtonElement>('button:not([tabindex="-1"])')?.focus());
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); if (latest.current.controlled === undefined) setLocal(false); latest.current.onOpenChange?.(false); }
      if (event.key !== "Tab" || !fullScreen) return;
      const targets = Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled):not([tabindex="-1"]),[tabindex="0"]') ?? []);
      if (!targets.length) return;
      const first = targets[0], last = targets[targets.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer.current?.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !drawer.current?.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", key); if (fullScreen) document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus(); };
  }, [open, fullScreen]);
  const toggleContent = <><span className="cascade-menu-toggle-label" aria-hidden="true"><span>Menu</span><span>Close</span></span><svg className="cascade-menu-toggle-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 5v14M5 12h14" /></svg></>;
  const menu = <div className="cascade-menu-drawer" ref={drawer} id={id} data-open={open} data-fullscreen={fullScreen} data-theme={resolved} data-appearance={appearance} inert={!open} role={fullScreen ? "dialog" : undefined} aria-modal={fullScreen && open ? true : undefined} aria-label={label} style={{ "--kinetic-accent": accent } as CSSProperties}>
    <button className="cascade-menu-backdrop" type="button" tabIndex={-1} aria-label="Close navigation" onClick={() => setOpen(false)} />
    <div className="cascade-menu-sheet cascade-menu-sheet-back" aria-hidden="true" /><div className="cascade-menu-sheet cascade-menu-sheet-middle" aria-hidden="true" />
    <header className="cascade-menu-header cascade-menu-open-header"><span>{brand}</span><button type="button" className="cascade-menu-trigger" aria-label="Close menu" aria-expanded={open} aria-controls={`${id}-links`} onClick={() => setOpen(false)}>{toggleContent}</button></header>
    <div className="cascade-menu-panel">
      <nav aria-label={label} id={`${id}-links`}><ul>{items.map((item, index) => <li key={item.id} style={{ "--cascade-order": index } as CSSProperties}><a href={item.href} target={item.target} rel={item.target === "_blank" ? "noopener noreferrer" : undefined} aria-current={item.current ? "page" : undefined} onClick={() => { setOpen(false); onNavigate?.(item); }}><span className="cascade-menu-link-title"><strong>{item.label}</strong>{numbered && <sup aria-hidden="true">{String(index + 1).padStart(2, "0")}</sup>}</span>{item.description && <small>{item.description}</small>}</a></li>)}</ul>{!items.length && <p className="kinetic-empty">Add links to your navigation.</p>}</nav>
      {socialLinks.length > 0 && <div className="cascade-menu-socials"><h3>{socialLabel}</h3><ul>{socialLinks.map((link, index) => <li key={`${link.href}-${link.label}`} style={{ "--cascade-order": index } as CSSProperties}><a href={link.href} target={link.target} rel={link.target === "_blank" ? "noopener noreferrer" : undefined} onClick={() => setOpen(false)}>{link.label}</a></li>)}</ul></div>}
      {footer && <div className="cascade-menu-footer">{footer}</div>}
    </div>
  </div>;
  return <section className={["creative-surface cascade-menu", className].filter(Boolean).join(" ")} data-open={open} data-theme={resolved} data-appearance={appearance} style={{ height, "--kinetic-accent": accent } as CSSProperties}>
    <header className="cascade-menu-header cascade-menu-closed-header" inert={open}><span>{brand}</span><button ref={trigger} type="button" className="cascade-menu-trigger" aria-label="Open menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(true)}>{toggleContent}</button></header>
    <div className="cascade-menu-content">{children}</div>
    {fullScreen ? mounted && createPortal(menu, document.body) : menu}
  </section>;
}
