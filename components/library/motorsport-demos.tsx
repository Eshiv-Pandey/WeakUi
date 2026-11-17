"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { Button } from "../ui/button";
import { CustomizerRange, CustomizerSelect } from "../ui/artwork-customizer";
import { HelmetEditor } from "../ui/helmet-editor";
import { generateHelmetConfig } from "../ui/helmet-art";
import { LiveryEditor } from "../ui/livery-editor";
import { generateVehicleConfig } from "../ui/vehicle-art";
import { RaceProgress } from "../ui/race-progress";
import { RaceStartLights } from "../ui/race-start-lights";
import { WorkbenchInspector } from "../ui/workbench-inspector";

export function MotorsportDemo({ slug, appearance }: { slug: string; appearance: Appearance }) {
  const [config, setConfig] = useState(() => generateVehicleConfig("weakui:motorsport"));
  const [helmet, setHelmet] = useState(() => generateHelmetConfig("weakui:helmet"));
  if (slug === "helmet-editor") return <HelmetEditor value={helmet} onChange={setHelmet} appearance={appearance} />;
  if (slug === "race-start-lights") return <StartLightsDemo appearance={appearance} />;
  if (slug === "race-progress") return <RaceProgressDemo appearance={appearance} />;
  return <LiveryEditor value={config} onChange={setConfig} vehicle={slug === "open-wheel-car" ? "car" : slug === "superbike" ? "bike" : undefined} appearance={appearance} />;
}

function StartLightsDemo({ appearance }: { appearance: Appearance }) {
  const [running, setRunning] = useState(false);
  const [sequence, setSequence] = useState(0);
  const [interval, setInterval] = useState(800);
  return <div className="race-start-demo"><RaceStartLights running={running} sequenceKey={sequence} intervalMs={interval} appearance={appearance} /><div className="race-start-demo-actions"><Button appearance={appearance} onClick={() => { setRunning(true); setSequence((value) => value + 1); }}>{running ? "Restart sequence" : "Start sequence"}</Button><Button appearance={appearance} variant="secondary" onClick={() => setRunning(false)} disabled={!running}>Reset lights</Button></div><WorkbenchInspector><div className="race-start-demo-settings"><CustomizerRange label="Light interval" value={interval} min={200} max={1500} step={100} onChange={setInterval} formatValue={(value) => `${value}ms`} /></div></WorkbenchInspector></div>;
}

function RaceProgressDemo({ appearance }: { appearance: Appearance }) {
  const [value, setValue] = useState(42);
  const [vehicle, setVehicle] = useState<"car" | "bike">("car");
  return <div className="race-progress-demo"><RaceProgress label="Pit lane preparation" value={value} vehicle={vehicle} appearance={appearance} /><p className="race-progress-demo-caption">{value === 100 ? "Ready for the starting grid." : "A little racing character for uploads, onboarding and anything in progress."}</p><WorkbenchInspector><div className="race-progress-demo-settings"><CustomizerRange label="Progress" value={value} min={0} max={100} step={1} onChange={setValue} formatValue={(next) => `${next}%`} /><CustomizerSelect label="Progress vehicle" value={vehicle} options={[{ value: "car", label: "Open-wheel car" }, { value: "bike", label: "Superbike" }]} onChange={setVehicle} /><div className="race-progress-demo-milestones" role="group" aria-label="Progress milestones">{[0, 25, 50, 75, 100].map((milestone) => <button key={milestone} type="button" aria-pressed={value === milestone} onClick={() => setValue(milestone)}>{milestone}%</button>)}</div><div className="demo-row"><Button appearance={appearance} onClick={() => setValue((previous) => Math.min(100, previous + 20))} disabled={value === 100}>Advance progress</Button><Button appearance={appearance} variant="secondary" onClick={() => setValue(0)}>Start again</Button></div><p className="artwork-customizer-note">The vehicle follows your value. Use it for real task progress; motion stops off screen and respects reduced motion.</p></div></WorkbenchInspector></div>;
}
