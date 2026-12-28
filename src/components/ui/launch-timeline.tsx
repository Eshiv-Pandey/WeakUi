"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/launch-timeline.css";

export type LaunchEvent = { title: string; description: string };
export type LaunchTimelineProps = AppearanceProps & {
  entries?: readonly LaunchEvent[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  label?: string;
  id?: string;
};

const launches: readonly LaunchEvent[] = [
  { title: "Preview · New dashboard", description: "The first group of teams gets access to the new workspace." },
  { title: "Launch 1 · Billing redesign", description: "Invoices move into the dashboard. The old portal retires." },
  { title: "Launch 2 · Team invites", description: "Invite an entire team with a single, expiring link." },
  { title: "Launch 3 · Quick search", description: "Jump to a project, a file or a teammate from anywhere." },
  { title: "Launch 4 · Drafts", description: "Pick up an unfinished note on any of your devices." },
  { title: "Launch 5 · Activity log", description: "See who moved, archived or renamed a project and when." },
  { title: "Launch 6 · Pinned views", description: "Keep the boards you use every day at the top of your sidebar." },
  { title: "Launch 7 · Offline mode", description: "Read saved documents on the train, even between stations." },
  { title: "Launch 8 · Comments", description: "Start a discussion by selecting a passage in a document." },
  { title: "Launch 9 · Mentions", description: "Bring a teammate into the thread with an @ mention." },
  { title: "Launch 10 · Reminders", description: "Choose a time for a conversation to return to your inbox." },
  { title: "Launch 11 · Weekly digest", description: "One email covers the week’s decisions and open questions." },
  { title: "Launch 12 · Guest roles", description: "Give clients read access to just the work you share." },
  { title: "Launch 13 · Version history", description: "Compare edits and restore a previous version in one click." },
  { title: "Launch 14 · Project export", description: "Download a whole project with its files and comments." },
  { title: "Launch 15 · Shared templates", description: "Turn your team’s best project into a reusable starting point." },
];

const lengths = [52, 36, 36, 31, 35, 19, 15, 13, 22, 12, 12, 12, 22, 12, 12, 18];

export function LaunchTimeline({
  entries = launches, defaultIndex = 1, label = "Product launches", onIndexChange, id, className = "", appearance = "polished",
}: LaunchTimelineProps) {
  const [index, setIndex] = useState(Number.isFinite(defaultIndex) ? Math.round(defaultIndex) : 0);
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
      default: return;
    }
    event.preventDefault();
  }

  return <div id={id} className={`launch-timeline ${className}`} data-appearance={appearance}
    style={{ "--lt-last": last, "--lt-active": current } as CSSProperties}>
    <div role="slider" className="lt-rail" tabIndex={0} aria-orientation="vertical" aria-label={label}
      aria-valuemin={1} aria-valuemax={entries.length} aria-valuenow={current + 1}
      aria-valuetext={`${entry.title}. ${entry.description}`} onKeyDown={navigate}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event);
      }}
      onPointerMove={event => {
        if (event.pointerType === "mouse" || event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
      }}>
      {entries.map((_, i) => {
        const distance = Math.abs(i - current);
        return <span key={i} aria-hidden="true" data-active={distance === 0 || undefined}
          style={{ width: lengths[i % lengths.length], opacity: distance === 0 ? 1 : .25 + .46 / (distance + .36) }} />;
      })}
    </div>
    <div className="lt-detail" aria-hidden="true">
      <strong>{entry.title}</strong>
      <p>{entry.description}</p>
    </div>
  </div>;
}
