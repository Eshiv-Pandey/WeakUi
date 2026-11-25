"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ArrowUpRight, Bike, Footprints, LocateFixed, MapPin, Maximize2, Minus, Plus, ChevronDown, Star, TrainFront, X } from "lucide-react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { fitMapCoordinates, mapTileUrl, pointNearCenter, MAP_TILE_SIZE, type MapCoordinate, type MapPoint } from "./agent-map-geometry";
import "../../styles/agent-map.css";

export type AgentMapStop = MapCoordinate & { id: string; name: string; description?: string; image?: string; href?: string; duration?: string; rating?: string; category?: string };
export type AgentMapRoute = { id: string; label: string; mode?: "walk" | "cycle" | "transit"; duration?: string; coordinates: readonly MapCoordinate[] };
export type AgentMapProps = AppearanceProps & {
  stops: readonly AgentMapStop[]; routes?: readonly AgentMapRoute[];
  value?: string; defaultValue?: string; onValueChange?: (id: string) => void;
  route?: string; onRouteChange?: (id: string) => void;
  onReorder?: (stops: AgentMapStop[]) => void; children?: ReactNode;
  tileUrl?: string | false; tileAttribution?: ReactNode;
  accent?: string; theme?: CreativeTheme; label?: string; height?: number | string;
  showCards?: boolean; showExpand?: boolean; style?: CSSProperties;
};
const DEFAULT_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const modeIcons = { walk: Footprints, cycle: Bike, transit: TrainFront };

/** Geographic XYZ tile map with original route and stop controls; no map SDK or token. */
export function AgentMap({ stops, routes = [], value, defaultValue, onValueChange, route, onRouteChange, onReorder, children, tileUrl = DEFAULT_TILES, tileAttribution, accent = "#4385ff", theme = "auto", label = "Places and routes", height: frameHeight = 380, showCards = true, showExpand = true, appearance = "polished", className, style }: AgentMapProps) {
  const resolvedTheme = useCreativeTheme(theme), root = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null), id = useId();
  const [{ width, height }, setDimensions] = useState({ width: 800, height: 460 });
  const [selected, setSelected] = useState(defaultValue ?? stops[0]?.id ?? ""), [localRoute, setLocalRoute] = useState(routes[0]?.id ?? ""), [expanded, setExpanded] = useState(false), [failedTiles, setFailedTiles] = useState<readonly string[]>([]);
  const validStops = stops.filter(stop => Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude));
  const activeId = value ?? (validStops.some(stop => stop.id === selected) ? selected : validStops[0]?.id ?? ""), activeRoute = routes.find(item => item.id === (route ?? localRoute)) ?? routes[0];
  const coordinates = useMemo(() => [...stops.filter(stop => Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude)), ...(activeRoute?.coordinates ?? []).filter(point => Number.isFinite(point.latitude) && Number.isFinite(point.longitude))], [stops, activeRoute]);
  const fitted = useMemo(() => {
    const cardSpace = showCards && validStops.length ? Math.min(112, height * .3) : 0;
    const fit = fitMapCoordinates(coordinates, width, height - cardSpace);
    return { ...fit, center: { ...fit.center, y: fit.center.y + cardSpace / 2 } };
  }, [coordinates, width, height, showCards, validStops.length]);
  const [view, setView] = useState<{ key: typeof fitted; zoom: number; center: MapPoint } | null>(null);
  const current = view?.key === fitted ? view : { ...fitted, key: fitted }, { zoom, center } = current;
  const drag = useRef<{ pointer: number; x: number; y: number; center: MapPoint } | null>(null);
  const pendingView = useRef<typeof view>(null), panFrame = useRef<number | null>(null);
  const returnFocus = useRef(false);
  const finishPan = (element: HTMLDivElement, pointer: number) => {
    if (drag.current?.pointer !== pointer) return;
    if (panFrame.current !== null) { cancelAnimationFrame(panFrame.current); panFrame.current = null; }
    if (pendingView.current) { setView(pendingView.current); pendingView.current = null; }
    drag.current = null;
    element.removeAttribute("data-dragging");
    if (element.hasPointerCapture(pointer)) element.releasePointerCapture(pointer);
  };
  useEffect(() => () => { if (panFrame.current !== null) cancelAnimationFrame(panFrame.current); }, []);
  useEffect(() => {
    if (!map.current) return;
    const element = map.current;
    const resize = () => { const box = element.getBoundingClientRect(); if (box.width > 0 && box.height > 0) setDimensions({ width: box.width, height: box.height }); };
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    return () => observer.disconnect();
  }, [expanded]);
  const choose = (stopId: string) => { if (value === undefined) setSelected(stopId); onValueChange?.(stopId); };
  const fit = () => setView({ ...fitted, key: fitted });
  const changeZoom = (delta: number) => { const next = Math.min(18, Math.max(1, zoom + delta)), scale = 2 ** (next - zoom); setView({ key: fitted, zoom: next, center: { x: center.x * scale, y: center.y * scale } }); };
  const focusStop = (stop: AgentMapStop) => { choose(stop.id); const point = pointNearCenter(stop, zoom, center); setView({ key: fitted, zoom, center: { x: point.x, y: point.y + (showCards ? 60 : 0) } }); };
  const project = (point: MapCoordinate) => { const p = pointNearCenter(point, zoom, center); return { x: p.x - center.x + width / 2, y: p.y - center.y + height / 2 }; };
  // Keep stop labels away from nearby markers and each other. Pins retain
  // their geographic positions and their own compact pointer hit targets.
  const labelLayout = new Map<string, { x: number; y: number; visible: boolean }>();
  const placed: { left: number; top: number; width: number; height: number }[] = [];
  const projected = validStops.map(stop => ({ stop, point: project(stop) }));
  for (const { stop, point } of [...projected].sort((a, b) => Number(b.stop.id === activeId) - Number(a.stop.id === activeId))) {
    if (point.x < -28 || point.x > width + 28 || point.y < -28 || point.y > height + 28) { labelLayout.set(stop.id, { x: 0, y: 0, visible: false }); continue; }
    const labelWidth = Math.min(220, stop.name.length * 6.5 + 24 + (width > 600 && stop.duration ? stop.duration.length * 6 + 7 : 0));
    const labelHeight = 32, bottom = height - (showCards ? 125 : 16);
    let location = { left: point.x - labelWidth / 2, top: point.y - 54, width: labelWidth, height: labelHeight }, visible = false;
    for (const dy of [0, -40, 40, -80, 80, -120, 120]) {
      for (const dx of [0, -labelWidth / 2 - 24, labelWidth / 2 + 24]) {
        const candidate = { left: Math.max(12, Math.min(width - labelWidth - 12, point.x - labelWidth / 2 + dx)), top: Math.max(60, Math.min(bottom - labelHeight, point.y - 54 + dy)), width: labelWidth, height: labelHeight };
        const overlaps = placed.some(other => candidate.left < other.left + other.width + 6 && candidate.left + labelWidth + 6 > other.left && candidate.top < other.top + other.height + 6 && candidate.top + labelHeight + 6 > other.top);
        const coversPin = projected.some(other => other.point.x + 12 > candidate.left && other.point.x - 12 < candidate.left + labelWidth && other.point.y + 12 > candidate.top && other.point.y - 12 < candidate.top + labelHeight);
        if (!overlaps && !coversPin) { location = candidate; visible = true; break; }
      }
      if (visible) break;
    }
    if (visible) placed.push(location);
    labelLayout.set(stop.id, { x: location.left + labelWidth / 2 - point.x, y: location.top - point.y, visible });
  }
  const tiles = [];
  if (tileUrl) {
    const startX = Math.floor((center.x - width / 2) / MAP_TILE_SIZE), startY = Math.floor((center.y - height / 2) / MAP_TILE_SIZE);
    for (let y = startY; y <= Math.floor((center.y + height / 2) / MAP_TILE_SIZE); y++) for (let x = startX; x <= Math.floor((center.x + width / 2) / MAP_TILE_SIZE); x++) {
      if (y < 0 || y >= 2 ** zoom) continue;
      tiles.push({ key: `${zoom}/${x}/${y}`, url: mapTileUrl(tileUrl as string, x, y, zoom), x: x * MAP_TILE_SIZE - center.x + width / 2, y: y * MAP_TILE_SIZE - center.y + height / 2 });
    }
  }
  useEffect(() => {
    if (!expanded) {
      if (returnFocus.current) { root.current?.querySelector<HTMLButtonElement>(".agent-map-expand")?.focus(); returnFocus.current = false; }
      return;
    }
    returnFocus.current = true;
    const previous = document.body.style.overflow, focused = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    root.current?.querySelector<HTMLButtonElement>(".agent-map-expand")?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setExpanded(false); }
      if (event.key !== "Tab" || !root.current) return;
      const items = Array.from(root.current.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],select,[tabindex="0"]'));
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", keydown); if (focused?.isConnected) focused.focus(); };
  }, [expanded]);
  const reorderStop = (index: number, direction: -1 | 1) => {
    const neighbor = validStops[index + direction];
    if (!onReorder || !neighbor) return;
    const next = [...stops], actual = next.findIndex(stop => stop.id === validStops[index].id), adjacent = next.findIndex(stop => stop.id === neighbor.id);
    [next[actual], next[adjacent]] = [next[adjacent], next[actual]];
    onReorder(next);
  };
  const stopCards = validStops.map((stop, index) => <li key={stop.id} data-selected={activeId === stop.id}>
    <button className="agent-map-stop-card" type="button" aria-pressed={activeId === stop.id} onClick={() => focusStop(stop)}>
      {/* Native image keeps the exported component independent of Next.js. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="agent-map-stop-image">{stop.image ? <img src={stop.image} alt="" width={56} height={64} loading="lazy" draggable={false} /> : <MapPin size={22} aria-hidden="true" />}<span className="agent-map-stop-number" aria-hidden="true">{index + 1}</span></span>
      <span className="agent-map-stop-copy"><small>{stop.duration ?? (index === 0 ? "Start here" : `Stop ${index + 1}`)}</small><strong>{stop.name}</strong>{stop.rating || stop.category ? <span className="agent-map-rating">{stop.rating && <><Star size={11} fill="currentColor" aria-hidden="true" />{stop.rating}</>}{stop.category && `${stop.rating ? " / " : ""}${stop.category}`}</span> : stop.description && <span>{stop.description}</span>}</span>
    </button>
    {(onReorder || stop.href) && <div className="agent-map-stop-actions">
      {stop.href && <a href={stop.href} target="_blank" rel="noreferrer" aria-label={`${stop.name} place details`}><ArrowUpRight size={15} aria-hidden="true" /></a>}
      {onReorder && <><button type="button" aria-label={`Move ${stop.name} earlier`} disabled={index === 0} onClick={() => reorderStop(index, -1)}><ArrowUp size={13} aria-hidden="true" /></button><button type="button" aria-label={`Move ${stop.name} later`} disabled={index === validStops.length - 1} onClick={() => reorderStop(index, 1)}><ArrowDown size={13} aria-hidden="true" /></button></>}
    </div>}
  </li>);
  const content = <div ref={root} className={["creative-surface agent-map", className].filter(Boolean).join(" ")} data-theme={resolvedTheme} data-appearance={appearance} data-expanded={expanded} data-cards={showCards && validStops.length > 0} role={expanded ? "dialog" : "region"} aria-modal={expanded || undefined} aria-label={label} style={{ ...style, "--agent-map-accent": accent, "--agent-map-height": typeof frameHeight === "number" ? `${frameHeight}px` : frameHeight } as CSSProperties}>
    <div ref={map} className="agent-map-viewport" tabIndex={0} aria-label="Map. Drag to pan; arrow keys pan; plus and minus zoom; Home fits the route." onKeyDown={event => {
      if (event.target !== event.currentTarget) return;
      const offsets: Record<string, MapPoint> = { ArrowLeft: { x: -80, y: 0 }, ArrowRight: { x: 80, y: 0 }, ArrowUp: { x: 0, y: -80 }, ArrowDown: { x: 0, y: 80 } };
      if (offsets[event.key]) { event.preventDefault(); const p = offsets[event.key]; setView({ key: fitted, zoom, center: { x: center.x + p.x, y: center.y + p.y } }); }
      else if (["+", "=", "-", "Home"].includes(event.key)) { event.preventDefault(); if (event.key === "Home") fit(); else changeZoom(event.key === "-" ? -1 : 1); }
    }} onPointerDown={event => {
      if (event.button !== 0 || drag.current || (event.target as Element).closest("button,a,select,.agent-map-stops")) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, center };
      event.currentTarget.dataset.dragging = "true";
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerMove={event => {
      const state = drag.current; if (!state || state.pointer !== event.pointerId) return;
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect(), dx = (event.clientX - state.x) * width / box.width, dy = (event.clientY - state.y) * height / box.height;
      if (!box.width || !box.height) return;
      pendingView.current = { key: fitted, zoom, center: { x: state.center.x - dx, y: state.center.y - dy } };
      if (panFrame.current === null) panFrame.current = requestAnimationFrame(() => { panFrame.current = null; if (pendingView.current) { setView(pendingView.current); pendingView.current = null; } });
    }} onPointerUp={event => finishPan(event.currentTarget, event.pointerId)} onPointerCancel={event => finishPan(event.currentTarget, event.pointerId)} onLostPointerCapture={event => finishPan(event.currentTarget, event.pointerId)}>
      <div className="agent-map-pan-surface">
      <svg className="agent-map-drawing" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><filter id={`${id}-palette`} colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="-1" intercept="1" /><feFuncG type="linear" slope="-1" intercept="1" /><feFuncB type="linear" slope="-1" intercept="1" /></feComponentTransfer><feColorMatrix type="hueRotate" values="180" /><feComponentTransfer><feFuncR type="linear" slope=".78" intercept=".06" /><feFuncG type="linear" slope=".78" intercept=".08" /><feFuncB type="linear" slope=".78" intercept=".12" /></feComponentTransfer></filter><pattern id={`${id}-grid`} width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="currentColor" strokeWidth=".5" opacity=".12" /></pattern></defs>
        <rect width={width} height={height} fill="var(--agent-map-ground)" /><rect width={width} height={height} fill={`url(#${id}-grid)`} />
        <g className="agent-map-tiles" filter={resolvedTheme === "dark" && tileUrl === DEFAULT_TILES ? `url(#${id}-palette)` : undefined}>{tiles.map(tile => <image key={`${tile.url}/${tile.key}`} href={tile.url} x={tile.x} y={tile.y} width={MAP_TILE_SIZE + .5} height={MAP_TILE_SIZE + .5} onLoad={() => setFailedTiles(current => current.includes(tile.url) ? current.filter(url => url !== tile.url) : current)} onError={() => setFailedTiles(current => current.includes(tile.url) ? current : [...current.slice(-63), tile.url])} />)}</g>
        {routes.map(item => { const points = item.coordinates.filter(point => Number.isFinite(point.latitude) && Number.isFinite(point.longitude)).map(project); const path = points.map((point, i) => `${i ? "L" : "M"}${point.x},${point.y}`).join(" "); return <g key={item.id}><path d={path} fill="none" stroke="var(--agent-map-road-outline)" strokeWidth={item.id === activeRoute?.id ? 7 : 6} opacity=".65" /><path d={path} fill="none" stroke={item.id === activeRoute?.id ? accent : "#91a8c1"} strokeWidth={item.id === activeRoute?.id ? 4 : 3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={item.id === activeRoute?.id ? "1 11" : "1 10"} opacity={item.id === activeRoute?.id ? 1 : .65} /></g>; })}
        {!routes.length && validStops.length > 1 && <path d={validStops.map((stop, index) => { const point = project(stop); return `${index ? "L" : "M"}${point.x},${point.y}`; }).join(" ")} fill="none" stroke={accent} strokeWidth="3" strokeDasharray="5 7" />}
      </svg>
      {validStops.map((stop, index) => { const point = project(stop), layout = labelLayout.get(stop.id)!; const left = point.x / width * 100, top = point.y / height * 100; if (left < -10 || left > 110 || top < -10 || top > 110) return null; return <button key={stop.id} type="button" className="agent-map-marker" style={{ left: `${left}%`, top: `${top}%`, "--map-label-x": `${layout.x}px`, "--map-label-y": `${layout.y}px` } as CSSProperties} aria-label={`Select ${stop.name} ${index + 1}`} aria-pressed={activeId === stop.id} onClick={() => choose(stop.id)}>{layout.visible && <span className="agent-map-marker-label">{stop.name}{index > 0 && stop.duration && <small>{stop.duration}</small>}</span>}<span className="agent-map-marker-pin" aria-hidden="true" /></button>; })}
      </div>
      <div className="agent-map-toolbar">
        {routes.length ? <label className="agent-map-route">{(() => { const Icon = modeIcons[activeRoute?.mode ?? "walk"]; return <Icon size={15} />; })()}<span className="agent-map-route-copy" aria-hidden="true">{activeRoute?.mode === "cycle" ? "Cycle" : activeRoute?.mode === "transit" ? "Transit" : "Walk"}{activeRoute?.duration && <small>{activeRoute.duration}</small>}</span><select aria-label="Map route" value={activeRoute?.id ?? ""} onChange={event => { if (route === undefined) setLocalRoute(event.target.value); onRouteChange?.(event.target.value); fit(); }}>{routes.map(item => <option key={item.id} value={item.id}>{item.label}{item.duration ? ` / ${item.duration}` : ""}</option>)}</select><ChevronDown size={14} /></label> : <span className="agent-map-route"><MapPin size={15} />{validStops.length} places</span>}
        {showExpand && <button type="button" className="agent-map-expand" aria-label={expanded ? "Close full screen map" : "Expand map"} onClick={() => setExpanded(!expanded)}>{expanded ? <X size={17} /> : <Maximize2 size={17} />}</button>}
      </div>
      <div className="agent-map-zoom"><button type="button" aria-label="Zoom in" disabled={zoom === 18} onClick={() => changeZoom(1)}><Plus size={17} /></button><button type="button" aria-label="Zoom out" disabled={zoom === 1} onClick={() => changeZoom(-1)}><Minus size={17} /></button><button type="button" aria-label="Fit all places" onClick={fit}><LocateFixed size={17} /></button></div>
      {(!tileUrl || tiles.some(tile => failedTiles.includes(tile.url))) && <span className="agent-map-offline">{tileUrl ? "Map tiles unavailable. Route preview remains usable." : "Route preview"}</span>}
      {!validStops.length && <p className="agent-map-empty">Add places with latitude and longitude to show a map.</p>}
    {showCards && validStops.length > 0 && <ol className="agent-map-stops" aria-label="Map stops">{stopCards}</ol>}
      <div className="agent-map-attribution">{tileAttribution ?? (tileUrl === DEFAULT_TILES ? <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> : "")}</div>
    </div>
    {children && <div className="agent-map-composer">{children}</div>}
  </div>;
  return expanded ? createPortal(content, document.body) : content;
}
