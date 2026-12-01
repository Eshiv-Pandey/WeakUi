"use client";

import { useState, type ReactNode } from "react";
import type { Appearance } from "../ui/appearance";
import { InkSweepButton } from "../ui/ink-sweep-button";
import { OrigamiSwitch } from "../ui/origami-switch";
import { LanternCheckbox } from "../ui/lantern-checkbox";
import { PaperFanDisclosure } from "../ui/paper-fan-disclosure";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { EditorColor } from "../ui/editor-controls";
import "../../styles/creative-demos.css";

const defaults: Record<string, { label: string; accent: string }> = {
  "ink-sweep-button": { label: "Send message", accent: "#e86d43" },
  "origami-switch": { label: "Focus mode", accent: "#68b7a0" },
  "lantern-checkbox": { label: "Sketch the scene", accent: "#ffc165" },
  "paper-fan-disclosure": { label: "Scene notes", accent: "#f19d78" },
};

type AnimeDemoProps = { slug: string; appearance: Appearance; thumbnail?: boolean };

export default function AnimeDemos({ slug, appearance, thumbnail }: AnimeDemoProps) {
  const [accent, setAccent] = useState(defaults[slug].accent);
  const [label, setLabel] = useState(defaults[slug].label);
  const [checked, setChecked] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [sent, setSent] = useState(0);
  const [sceneNote, setSceneNote] = useState("Let the last drawing hold for three frames before the cut.");
  const visibleLabel = label.trim() || defaults[slug].label;
  const common = { appearance, accent, disabled };

  let control: ReactNode;
  if (slug === "ink-sweep-button") {
    control = <>
      <InkSweepButton {...common} onClick={() => setSent(count => count + 1)}>{visibleLabel}</InkSweepButton>
      {!thumbnail && (
        <p className="anime-demo-status" role="status">
          {sent === 1 ? "Message sent." : sent > 1 ? `Message sent (${sent}).` : ""}
        </p>
      )}
    </>;
  } else if (slug === "origami-switch") {
    control = <OrigamiSwitch {...common} label={visibleLabel} checked={checked} onCheckedChange={setChecked} />;
  } else if (slug === "paper-fan-disclosure") {
    control = <PaperFanDisclosure appearance={appearance} accent={accent} label={visibleLabel}>{sceneNote}</PaperFanDisclosure>;
  } else {
    control = (
      <div className="anime-demo-checklist">
        <LanternCheckbox {...common} label={visibleLabel} checked={checked} onCheckedChange={setChecked} />
        {!thumbnail && <>
          <LanternCheckbox {...common} label="Polish the motion" defaultChecked />
          <LanternCheckbox {...common} label="Ship the idea" />
        </>}
      </div>
    );
  }

  const preview = <div className="anime-demo-stage" data-thumbnail={thumbnail || undefined}>{control}</div>;
  if (thumbnail) return preview;

  return (
    <CreativeWorkbench preview={preview}>
      <label>
        {slug === "lantern-checkbox" ? "First item label" : "Label"}
        <input value={label} maxLength={64} onChange={event => setLabel(event.target.value)} />
      </label>
      <EditorColor label="Accent" value={accent} onChange={setAccent} />
      {slug === "paper-fan-disclosure" && (
        <label>Note<textarea value={sceneNote} maxLength={360} onChange={event => setSceneNote(event.target.value)} /></label>
      )}
      {(slug === "origami-switch" || slug === "lantern-checkbox") && (
        <label className="creative-check">
          <input type="checkbox" checked={checked} onChange={event => setChecked(event.target.checked)} />
          {slug === "lantern-checkbox" ? "First item checked" : "Checked"}
        </label>
      )}
      {slug !== "paper-fan-disclosure" && (
        <label className="creative-check">
          <input type="checkbox" checked={disabled} onChange={event => setDisabled(event.target.checked)} />
          Disabled
        </label>
      )}
    </CreativeWorkbench>
  );
}
