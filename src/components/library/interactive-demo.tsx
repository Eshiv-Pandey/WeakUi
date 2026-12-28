"use client";

import { useState, type ReactNode } from "react";
import type { Appearance } from "../ui/appearance";
import { CustomizerRange, CustomizerSelect, CustomizerToggle } from "../ui/artwork-customizer";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import { CrumpledPaperReveal } from "../ui/crumpled-paper-reveal";
import { LaunchTimeline, sampleLaunches } from "../ui/launch-timeline";
import { PrismLensCarousel } from "../ui/prism-lens-carousel";
import { PrismServiceCard, sampleServices } from "../ui/prism-service-card";
import "../../styles/interactive-demo.css";

const destinations = ["spindle-studio#spindle/services", "maren-portfolio#maren/work", "spindle-studio#spindle/work", "spindle-studio#spindle/about"];
const services = sampleServices.map((item, i) => ({ ...item, href: "/preview/blocks/" + destinations[i] }));
const paper = [
  { value: "letter", label: "Letter to Robin" },
  { value: "print", label: "Mountain print" },
] as const;

export default function InteractiveDemo({ slug, appearance, thumbnail }: {
  slug: string; appearance: Appearance; thumbnail: boolean;
}) {
  const [strength, setStrength] = useState(.86);
  const [strips, setStrips] = useState(12);
  const [numbers, setNumbers] = useState(true);
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState("all");
  const [launch, setLaunch] = useState(2);
  const [editingLaunch, setEditingLaunch] = useState(false);
  let example: ReactNode, controls: ReactNode;
  if (slug === "prism-lens-carousel") {
    example = <PrismLensCarousel appearance={appearance} strength={strength} />;
    controls = <CustomizerRange label="Lens strength" value={strength} onChange={setStrength} formatValue={value => Math.round(value * 100) + "%"} />;
  } else if (slug === "prism-service-card") {
    example = <PrismServiceCard appearance={appearance} strips={strips} showNumbers={numbers} services={thumbnail ? services.slice(0, 2) : services} />;
    controls = <>
      <CustomizerRange label="Rotating panels" value={strips} min={3} max={24} step={1} onChange={setStrips} />
      <CustomizerToggle label="Card numbers" checked={numbers} onChange={setNumbers} />
    </>;
  } else if (slug === "crumpled-paper-reveal") {
    example = <div className="interactive-papers">
      {paper.filter(item => sheet === "all" || sheet === item.value).map(({ value, label }) =>
        <CrumpledPaperReveal key={value + open} appearance={appearance} label={label} variant={value} defaultOpen={open} />)}
    </div>;
    controls = <>
      <CustomizerSelect label="Paper" value={sheet} onChange={setSheet} options={[{ value: "all", label: "Both papers" }, ...paper]} />
      <CustomizerToggle label="Start unfolded" checked={open} onChange={setOpen} />
    </>;
  } else {
    example = <LaunchTimeline appearance={appearance} key={launch + "-" + editingLaunch}
      defaultIndex={thumbnail ? 7 : launch - 1} defaultOpen={thumbnail || editingLaunch} />;
    controls = <div onFocus={() => setEditingLaunch(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setEditingLaunch(false);
    }}>
      <CustomizerRange label="Starting entry" min={1} max={sampleLaunches.length} step={1} value={launch} onChange={setLaunch} />
    </div>;
  }
  return <>
    <div className={`interactive-demo interactive-${slug}`} data-thumbnail={thumbnail || undefined} data-main-preview="">
      {example}
    </div>
    {!thumbnail && <WorkbenchInspector><div className="artwork-customizer-settings">{controls}</div></WorkbenchInspector>}
  </>;
}
