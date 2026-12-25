"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Command, X } from "lucide-react";
import type { BlockProps } from "./shared";
import "../../../styles/navbar-blocks.css";

export type NavbarBlockLink = { label: string; href: string; description?: string; current?: boolean };
export type NavbarBlockProps = BlockProps & {
  brand?: string;
  homeHref?: string;
  links?: readonly NavbarBlockLink[];
  defaultOpen?: boolean;
};
export type SignalNavbarProps = NavbarBlockProps & { imageSrc?: string; secondaryImageSrc?: string };
export type EdgeTabNavbarProps = NavbarBlockProps & { children?: ReactNode; imageSrc?: string };

const defaultLinks: readonly NavbarBlockLink[] = [
  { label: "Explore", href: "#explore", description: "Find something new", current: true },
  { label: "Projects", href: "#projects", description: "See what is in progress" },
  { label: "About", href: "#about", description: "Meet the studio" },
];

function useNavbarDisclosure(defaultOpen: boolean) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || !root.current?.contains(document.activeElement)) return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }

    document.addEventListener("pointerdown", onOutsidePress);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onOutsidePress);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function closeAfterSelection() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return { open, setOpen, id, root, trigger, closeAfterSelection };
}

function Brand({ children, href }: { children: ReactNode; href?: string }) {
  return href ? <a className="nb-brand" href={href}>{children}</a> : <span className="nb-brand">{children}</span>;
}

function NavbarLinks({ links, onSelect, detailed = false, highlighted, onHighlight }: {
  links: readonly NavbarBlockLink[];
  onSelect: () => void;
  detailed?: boolean;
  highlighted?: number;
  onHighlight?: (index: number) => void;
}) {
  return <ul className="nb-links">{links.map((link, index) => <li key={link.href + link.label}>
    <a href={link.href} aria-current={link.current ? "page" : undefined} data-highlighted={highlighted === index || undefined}
      onClick={onSelect} onFocus={() => onHighlight?.(index)} onPointerEnter={() => onHighlight?.(index)}>
      <span className="nb-link-copy"><strong>{link.label}</strong>{detailed && link.description && <small>{link.description}</small>}</span>
      {detailed && <ArrowUpRight size={18} aria-hidden="true" />}
    </a>
  </li>)}</ul>;
}

function imageBackground(src?: string): CSSProperties | undefined {
  return src ? { backgroundImage: "url(" + JSON.stringify(src) + ")" } : undefined;
}

export function SignalNavbar({ brand = "Signal Atlas", homeHref, links = defaultLinks, defaultOpen = false, appearance = "polished", className = "", id, imageSrc, secondaryImageSrc }: SignalNavbarProps) {
  const { open, setOpen, id: menuId, root: rootRef, trigger: triggerRef, closeAfterSelection } = useNavbarDisclosure(defaultOpen);
  const [highlighted, setHighlighted] = useState<number>();
  const active = highlighted !== undefined && highlighted < links.length ? highlighted : Math.max(0, links.findIndex(link => link.current));
  return <div ref={rootRef} id={id} className={'nb-root nb-signal ' + className} data-appearance={appearance} data-open={open}>
    <div className="nb-top">
      <Brand href={homeHref}>{brand}</Brand>
      <button className="nb-toggle" ref={triggerRef} type="button" aria-label={open ? "Close" : undefined} aria-expanded={open} aria-controls={menuId}
        onClick={() => { setHighlighted(undefined); setOpen(!open); }}>
        {open ? <X size={19} aria-hidden="true" /> : "Explore"}
      </button>
    </div>
    <div className="nb-fold" inert={!open}>
      <div className="nb-fold-content">
        <nav className="nb-signal-panel" id={menuId} aria-label={brand + " navigation"}>
          <NavbarLinks links={links} onSelect={closeAfterSelection} highlighted={active} onHighlight={setHighlighted} />
          <div className="nb-signal-visual" data-flipped={active % 2 === 1} aria-hidden="true">
            <div className="nb-signal-photos">
              <div className="nb-signal-photo nb-signal-photo-blue" style={imageBackground(imageSrc)} />
              <div className="nb-signal-photo nb-signal-photo-neon" style={imageBackground(secondaryImageSrc)} />
            </div>
            {links[active]?.description && <p>{links[active].description}</p>}
          </div>
        </nav>
      </div>
    </div>
  </div>;
}

export function GlassMorphNavbar({ brand = "Opaline", homeHref, links = defaultLinks, defaultOpen = false, appearance = "polished", className = "", id }: NavbarBlockProps) {
  const { open, setOpen, id: menuId, root: rootRef, trigger: triggerRef, closeAfterSelection } = useNavbarDisclosure(defaultOpen);
  return <div ref={rootRef} id={id} className={'nb-root nb-glass ' + className} data-appearance={appearance} data-open={open}>
    <div className="nb-glass-shell">
      <div className="nb-top">
        <Brand href={homeHref}><Command aria-hidden="true" size={19} />{brand}</Brand>
        <button className="nb-toggle" ref={triggerRef} type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
          Browse<ChevronDown size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="nb-fold" inert={!open}>
        <div className="nb-fold-content">
          <nav className="nb-glass-panel" id={menuId} aria-label={brand + " navigation"}>
            <NavbarLinks links={links} onSelect={closeAfterSelection} detailed />
          </nav>
        </div>
      </div>
    </div>
  </div>;
}

export function EdgeTabNavbar({ brand = "Switchboard", homeHref, links = defaultLinks, defaultOpen = false, appearance = "polished", className = "", id, children, imageSrc }: EdgeTabNavbarProps) {
  const { open, setOpen, id: menuId, root: rootRef, trigger: triggerRef, closeAfterSelection } = useNavbarDisclosure(defaultOpen);
  return <div id={id} className={'nb-root nb-edge ' + className} data-appearance={appearance} data-open={open}>
    <div className="nb-edge-photo" style={imageBackground(imageSrc)} aria-hidden="true" />
    {children && <div className="nb-edge-content">{children}</div>}
    <div className="nb-edge-rail" ref={rootRef}>
      <button className="nb-edge-handle" ref={triggerRef} type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      <nav className="nb-edge-panel" id={menuId} aria-label={brand + " navigation"} inert={!open}>
        <Brand href={homeHref}>{brand}</Brand>
        <NavbarLinks links={links} onSelect={closeAfterSelection} />
      </nav>
    </div>
  </div>;
}
