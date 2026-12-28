"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/launch-timeline.css";

export type LaunchEvent = { title: string; description: string };
export type LaunchTimelineProps = AppearanceProps & {
  entries?: readonly LaunchEvent[];
  defaultIndex?: number;
  defaultOpen?: boolean;
  onIndexChange?: (index: number) => void;
  label?: string;
  id?: string;
};

export const sampleLaunches: readonly LaunchEvent[] = [
  { title: "Preview · New dashboard", description: "The first group of teams gets access to the new workspace." },
  { title: "Launch 1 · Billing redesign", description: "Invoices move into the dashboard. The old portal retires." },
  { title: "Launch 2 · Team spaces", description: "Shared folders with roles. Beta with twelve customers." },
  { title: "Launch 3 · Offline mode", description: "Read and edit saved documents without a connection." },
  { title: "Release order", description: "Can we move offline access ahead of team spaces?" },
  { title: "Customer feedback", description: "Field teams need a way to save work on the train." },
  { title: "Then offline goes first", description: "Moved to week 6. Team spaces follow in week 9." },
  { title: "Sync changes", description: "Show pending edits until the connection returns." },
  { title: "Rollout plan", description: "Open the preview to one workspace at a time." },
  { title: "Migration", description: "Move invoices in the background." },
  { title: "Pilot results", description: "All twelve teams can see their invoices." },
  { title: "Risks", description: "Large workspaces take longer to backfill. We’ll batch them." },
  { title: "Support", description: "Put a link to the migration guide in the dashboard." },
  { title: "Launch email", description: "Send after the last batch finishes." },
  { title: "Final checks", description: "Test the export link on a read-only account." },
  { title: "Ready to ship", description: "The last invoice has moved." },
  { title: "Anything blocking?", description: "Legal sign-off on the new terms." },
  { title: "Legal signed off", description: "The terms are approved with two small wording changes." },
  { title: "Wrap-up", description: "Dates locked. Next check-in on Monday." },
];

// Keep the major ticks legible as the local swell travels along the rail.
const swell = [24, 22, 18, 12, 5];

export function LaunchTimeline({
  entries = sampleLaunches, defaultIndex = 1, defaultOpen = false, label = "Product launches", onIndexChange, id, className = "", appearance = "polished",
}: LaunchTimelineProps) {
  const [index, setIndex] = useState(Number.isFinite(defaultIndex) ? Math.round(defaultIndex) : 0);
  const [active, setActive] = useState(defaultOpen);
  const last = entries.length - 1;
  const clamp = (value: number) => Math.min(last, Math.max(0, value));
  const current = clamp(index);
  if (!entries.length) return null;
  const entry = entries[current];

  function select(next: number) {
    const value = clamp(next);
    if (value === current) return;
    setIndex(value);
    onIndexChange?.(value);
  }
  function scrub(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setActive(true);
    if (rect.height) select(Math.floor((event.clientY - rect.top) / rect.height * entries.length));
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "ArrowDown": case "ArrowRight": select(current + 1); break;
      case "ArrowUp": case "ArrowLeft": select(current - 1); break;
      case "PageDown": select(current + 5); break;
      case "PageUp": select(current - 5); break;
      case "Home": select(0); break;
      case "End": select(last); break;
      case "Escape": setActive(false); return;
      default: return;
    }
    setActive(true);
    event.preventDefault();
  }

  return <div id={id} className={`launch-timeline ${className}`} data-appearance={appearance}
    data-active={active} style={{ "--lt-offset": current - last / 2 } as CSSProperties}>
    <div role="slider" className="lt-rail" tabIndex={0} aria-orientation="vertical" aria-label={label}
      aria-valuemin={1} aria-valuemax={entries.length} aria-valuenow={current + 1}
      aria-valuetext={`${entry.title}. ${entry.description}`} onKeyDown={navigate}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setActive(true); }}
      onBlur={() => setActive(false)}
      onPointerEnter={event => { if (event.pointerType !== "touch") scrub(event); }}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event);
      }}
      onPointerMove={event => {
        if (event.isPrimary && (event.pointerType !== "touch" || event.currentTarget.hasPointerCapture(event.pointerId))) scrub(event);
      }}
      onPointerLeave={event => {
        if (event.pointerType !== "touch" && !event.currentTarget.hasPointerCapture(event.pointerId)) setActive(false);
      }}
      onPointerCancel={() => setActive(false)}>
      {entries.map((_, i) => {
        const distance = Math.abs(i - current);
        const base = i === 0 ? 30 : i === last ? 17 : i % 4 === 0 ? 22 : 12;
        return <span key={i} aria-hidden="true" data-current={distance === 0 || undefined}
          style={{ "--lt-base": base, "--lt-grow": swell[distance] ?? 0 } as CSSProperties} />;
      })}
    </div>
    <div className="lt-detail" aria-hidden="true">
      <strong>{entry.title}</strong>
      <p>{entry.description}</p>
    </div>
  </div>;
}
