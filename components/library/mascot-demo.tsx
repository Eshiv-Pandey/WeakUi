"use client";

import { useState } from "react";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { CustomizerSelect } from "../ui/artwork-customizer";
import type { Appearance } from "../ui/appearance";
import { MascotAvatar, MASCOT_OPTIONS, type MascotKind, type MascotState } from "../ui/mascot-avatar";

export default function MascotDemo({ appearance, thumbnail = false }: { appearance: Appearance; thumbnail?: boolean }) {
  const [mascot, setMascot] = useState<MascotKind>("dune-hopper");
  const [state, setState] = useState<MascotState>("idle");
  if (thumbnail) return <div className="thumbnail-artwork"><MascotAvatar seed="studio-helper" mascot="dune-hopper" state="idle" size={176} appearance={appearance} /></div>;
  return <div className="creative-surface creative-demo mascot-demo"><CreativeWorkbench preview={<MascotAvatar seed="studio-helper" mascot={mascot} state={state} size={300} appearance={appearance} aria-label={`Mascot preview, ${state}`} />}><div className="mascot-demo-fields">
      <CustomizerSelect label="Character" value={mascot} onChange={(value) => setMascot(value as MascotKind)} options={MASCOT_OPTIONS.map(({ value, label }) => ({ value, label }))} />
      <CustomizerSelect label="Chat state" value={state} onChange={(value) => setState(value as MascotState)} options={["idle", "thinking", "talking", "error"].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
    </div>
    <p className="demo-feedback">Move your pointer, then click the character to say hello.</p></CreativeWorkbench>
  </div>;
}
