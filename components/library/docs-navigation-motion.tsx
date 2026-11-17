"use client";

import { useRef, useState } from "react";
import { MorphIcon, type MorphIconName } from "../ui/morphing-icons";
import { compileMorphPath, morphEase, morphPathFrame } from "../ui/morph-icon-motion";
import { useMotionActivity } from "../ui/use-motion-activity";

const offeringIcons: Record<string, { name: MorphIconName; offset: number }> = {
  components: { name: "layout", offset: 0 },
  blocks: { name: "folder", offset: 175 },
  stickers: { name: "star", offset: 525 },
};

/** Each small glyph owns its clock, so the navigation does not render on frames. */
function DocsLibraryOfferingIcon({ offering }: { offering: string }) {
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

const offeringShapes = [
  "M12 4C20 4 20 4 20 12C20 20 20 20 12 20C4 20 4 20 4 12C4 4 4 4 12 4Z",
  "M12 4C16.418 4 20 7.582 20 12C20 16.418 16.418 20 12 20C7.582 20 4 16.418 4 12C4 7.582 7.582 4 12 4Z",
  "M12 3C15 6 18 9 21 12C18 15 15 18 12 21C9 18 6 15 3 12C6 9 9 6 12 3Z",
];
const offeringShapePaths = offeringShapes.map((from, index) => compileMorphPath({ from, to: offeringShapes[(index + 1) % offeringShapes.length] }));

/** A changing silhouette represents morphing, without implying a repeat action. */
function DocsMorphingShapesIcon() {
  const ref = useRef<HTMLSpanElement>(null), path = useRef<SVGPathElement>(null);
  useMotionActivity(ref, {
    onFrame: ({ time }) => {
      const clock = time + 350, segment = Math.floor(clock / 1350) % offeringShapePaths.length;
      const progress = morphEase(Math.max(0, (clock % 1350 - 450) / 900));
      path.current?.setAttribute("d", morphPathFrame(offeringShapePaths[segment], progress).d);
    },
  });
  return <span ref={ref} className="docs-nav-offering-icon" aria-hidden="true"><svg data-morph-icon="shapes" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path ref={path} d={offeringShapes[0]} /></svg></span>;
}

export function DocsOfferingIcon({ offering }: { offering: string }) {
  return offering === "morphing-icons" ? <DocsMorphingShapesIcon /> : <DocsLibraryOfferingIcon offering={offering} />;
}

export function DocsInstallationLabel() {
  const ref = useRef<HTMLSpanElement>(null);
  useMotionActivity(ref);
  return <span ref={ref} className="docs-nav-installation-label">Installation</span>;
}
