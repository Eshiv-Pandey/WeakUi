"use client";

import { useRef, useState } from "react";
import { MorphIcon, type MorphIconName } from "../ui/morphing-icons";
import { useMotionActivity } from "../ui/use-motion-activity";

const offeringIcons: Record<string, { name: MorphIconName; offset: number }> = {
  components: { name: "layout", offset: 0 },
  blocks: { name: "folder", offset: 175 },
  "morphing-icons": { name: "repeat", offset: 350 },
  stickers: { name: "star", offset: 525 },
};

/** Each small glyph owns its clock, so the navigation does not render on frames. */
export function DocsOfferingIcon({ offering }: { offering: string }) {
  const ref = useRef<HTMLSpanElement>(null), phase = useRef(false);
  const [active, setActive] = useState(false), [running, setRunning] = useState(false);
  const { name, offset } = offeringIcons[offering] ?? offeringIcons.components;
  useMotionActivity(ref, {
    onStatus: status => setRunning(status === "running"),
    onFrame: ({ time }) => {
      const next = Math.floor((time + offset) / 1350) % 2 === 1;
      if (next !== phase.current) { phase.current = next; setActive(next); }
    },
  });
  return <span ref={ref} className="docs-nav-offering-icon" aria-hidden="true"><MorphIcon name={name} active={active} size={18} strokeWidth={1.5} duration={900} animateActivity={false} reducedMotion={!running} decorative /></span>;
}

export function DocsInstallationLabel() {
  const ref = useRef<HTMLSpanElement>(null);
  useMotionActivity(ref);
  return <span ref={ref} className="docs-nav-installation-label">Installation</span>;
}
