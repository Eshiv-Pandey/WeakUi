"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { InkSweepButton } from "../ui/ink-sweep-button";
import { OrigamiSwitch } from "../ui/origami-switch";
import { LanternCheckbox } from "../ui/lantern-checkbox";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { EditorColor } from "../ui/editor-controls";
import "../../styles/creative-demos.css";

export default function AnimeDemos({ slug, appearance, thumbnail }: { slug: string; appearance: Appearance; thumbnail?: boolean }) {
  const [accent, setAccent] = useState(slug === "origami-switch" ? "#68b7a0" : slug === "lantern-checkbox" ? "#ffc165" : "#e86d43");
  const [label, setLabel] = useState(slug === "origami-switch" ? "Focus mode" : slug === "lantern-checkbox" ? "Sketch the scene" : "Send message");
  const [checked, setChecked] = useState(false), [disabled, setDisabled] = useState(false), [sent, setSent] = useState(0);
  const preview = <div style={{ minHeight: thumbnail ? 230 : 300, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 28 }}>
    {slug === "ink-sweep-button" ? <><InkSweepButton appearance={appearance} accent={accent} disabled={disabled} onClick={() => setSent(value => value + 1)}>{label}</InkSweepButton>{!thumbnail && <p role="status" style={{ minHeight: 24, margin: 0, color: "var(--muted)", fontSize: 13 }}>{sent ? `Message sent${sent > 1 ? ` (${sent})` : ""}.` : "A little flourish when your message takes flight."}</p>}</> : slug === "origami-switch" ? <OrigamiSwitch appearance={appearance} accent={accent} label={label} checked={checked} onCheckedChange={setChecked} disabled={disabled} /> : <div style={{ display: "grid", gap: 6 }}><LanternCheckbox appearance={appearance} accent={accent} label={label} checked={checked} onCheckedChange={setChecked} disabled={disabled} />{!thumbnail && <><LanternCheckbox appearance={appearance} accent={accent} label="Polish the motion" /><LanternCheckbox appearance={appearance} accent={accent} label="Ship the idea" /></>}</div>}
  </div>;
  if (thumbnail) return preview;
  return <CreativeWorkbench preview={preview}><label>Label<input value={label} maxLength={64} onChange={event => setLabel(event.target.value)} /></label><EditorColor label="Accent" value={accent} onChange={setAccent} />{slug !== "ink-sweep-button" && <label className="creative-check"><input type="checkbox" checked={checked} onChange={event => setChecked(event.target.checked)} />Checked</label>}<label className="creative-check"><input type="checkbox" checked={disabled} onChange={event => setDisabled(event.target.checked)} />Disabled</label></CreativeWorkbench>;
}
