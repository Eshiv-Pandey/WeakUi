"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { createCreativeWebGL, creativeColor, CREATIVE_SHADER_COMMON } from "../creative-webgl";
import "../../../styles/liquid-shader-navbar.css";

export type LiquidShaderNavbarLink = { label: string; href: string; color?: string; current?: boolean };
export type LiquidShaderNavbarProps = {
  links?: readonly LiquidShaderNavbarLink[];
  action?: { label: string; href: string } | null;
  color?: string;
  defaultOpen?: boolean;
  label?: string;
  appearance?: "polished";
  id?: string;
  className?: string;
  children?: ReactNode;
};

const colors = ["#ff742e", "#a354fc", "#159ddb", "#e54c2e", "#f1ae32"];
const sampleLinks: readonly LiquidShaderNavbarLink[] = [
  { label: "Home", href: "#home", current: true },
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
];

const fragment = CREATIVE_SHADER_COMMON + `
uniform vec3 uColor;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y);
  float t = uTime * .32;
  vec2 current = vec2(sin(t + p.y * 5.), cos(.74 * t - 3. * p.x));
  vec2 uv = p + current * .054;
  float flow = uv.y * .58 + uv.x * .71
    + sin(uv.x * 5. - uv.y * 3.2 + t) * .12
    + sin(uv.y * 8. + uv.x * 4. - t * .8) * .064
    + (noise(uv * 4.7 + vec2(t * .22, -t * .13)) - .5) * .21;
  vec3 dark = mix(vec3(.019, .011, .02), uColor * .18, smoothstep(.19, .5, flow));
  vec3 color = mix(dark, uColor, smoothstep(.37, .89, flow));
  color = mix(color, mix(uColor, vec3(1., .98, .93), .86), smoothstep(.93, 1.25, flow));
  color += (hash(gl_FragCoord.xy) - .5) * .012;
  gl_FragColor = vec4(color, 1.);
}
`;

export function LiquidShaderNavbar({
  links = sampleLinks, action = { label: "Get in touch", href: "#contact" }, color = colors[0],
  defaultOpen = false, label = "Menu", id, className = "", children,
}: LiquidShaderNavbarProps) {
  const panelId = useId();
  const menu = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(creativeColor(color));
  const renderer = useRef<ReturnType<typeof createCreativeWebGL> | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [highlight, setHighlight] = useState<number | null>(null);
  const marker = open ? highlight ?? links.findIndex(link => link.current) : -1;
  const [ready, setReady] = useState(false);
  const activeColor = highlight == null ? color : links[highlight]?.color ?? colors[highlight % colors.length];

  useEffect(() => {
    if (!canvas.current) return;
    let shown = target.current;
    const instance = createCreativeWebGL(canvas.current, fragment, ({ time, delta, reduced }) => {
      const rate = reduced ? 1 : 1 - Math.exp(-10 * delta);
      shown = [0, 1, 2].map(channel => shown[channel] + (target.current[channel] - shown[channel]) * rate) as [number, number, number];
      return { uTime: time, uColor: shown };
    }, { onState: setReady, renderBudget: { maxPixels: 250_000, maxFps: 36, maxDpr: 1.35 } });
    renderer.current = instance;
    return () => { renderer.current = null; instance.destroy(); };
  }, []);

  useEffect(() => {
    target.current = creativeColor(activeColor);
    renderer.current?.redraw();
  }, [activeColor]);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!(event.target instanceof Node) || menu.current?.contains(event.target)) return;
      if (menu.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
      setOpen(false);
      setHighlight(null);
    }
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || (!menu.current?.contains(document.activeElement) && document.activeElement !== document.body)) return;
      event.preventDefault();
      setOpen(false);
      setHighlight(null);
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [open]);

  // Use offsets so the light stays under the link even during the opening transform.
  useEffect(() => {
    const panel = menu.current?.querySelector<HTMLElement>(".lsn-panel");
    const row = panel?.querySelector<HTMLElement>("a[data-highlighted]");
    if (!panel || !row) return;
    function position() {
      if (!panel || !row) return;
      panel.style.setProperty("--lsn-highlight-x", (row.offsetLeft + row.offsetWidth / 2) + "px");
      panel.style.setProperty("--lsn-highlight-y", (row.offsetTop + row.offsetHeight / 2) + "px");
    }
    position();
    if (typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(row);
    return () => observer.disconnect();
  }, [marker, links]);

  function closeAfterNavigation(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    setOpen(false);
    setHighlight(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return <div id={id} className={`lsn-stage ${className}`} style={{ "--lsn-color": activeColor } as CSSProperties} data-renderer={ready ? "webgl" : "fallback"}>
    <canvas ref={canvas} className="lsn-flow" aria-hidden="true" />
    <div className="lsn-menu" ref={menu} data-open={open} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setHighlight(null);
        if (event.relatedTarget) setOpen(false);
      }
    }} onPointerLeave={() => {
      if (!menu.current?.querySelector(".lsn-panel :focus-visible")) setHighlight(null);
    }}>
      <button ref={trigger} className="lsn-trigger" type="button" aria-expanded={open} aria-controls={panelId}
        onClick={() => { setOpen(!open); setHighlight(null); }}><span className="lsn-handle">{label}</span></button>
      <div className="lsn-panel" id={panelId} inert={!open} aria-hidden={!open}>
        <span className="lsn-mobile-caption">Navigate</span>
        <nav aria-label={label}><ul>
          {links.map((link, index) => <li key={link.href + link.label}>
            <a href={link.href} aria-current={link.current ? "page" : undefined} data-highlighted={marker === index || undefined}
              onPointerEnter={event => { if (event.pointerType === "mouse" || event.pointerType === "pen") setHighlight(index); }}
              onFocus={() => setHighlight(index)} onClick={closeAfterNavigation}>
              {link.label}<sup aria-hidden="true">{String(index + 1).padStart(2, "0")}</sup>
            </a>
          </li>)}
        </ul></nav>
        {action && <a className="lsn-action" href={action.href} onFocus={() => setHighlight(null)} onPointerEnter={() => setHighlight(null)} onClick={closeAfterNavigation}>{action.label}<ArrowUpRight size={12} aria-hidden="true" /></a>}
        <div className="lsn-glint" aria-hidden="true" data-visible={marker >= 0}>
          <svg viewBox="0 0 68 11" fill="none"><path d="M0 .5C17 .5 19 10 34 10S51 .5 68 .5" stroke="currentColor" /></svg>
        </div>
      </div>
    </div>
    {children && <div className="lsn-content">{children}</div>}
  </div>;
}
