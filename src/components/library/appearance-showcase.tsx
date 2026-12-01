"use client";

import Link from "next/link";
import { useState } from "react";
import { APPEARANCES } from "../ui/appearance";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { useLibrary } from "./library-shell";

/** Compare the five appearances using working examples. */
export function AppearanceShowcase() {
  const { appearance, chooseAppearance, href } = useLibrary();
  const [tried, setTried] = useState(false);
  const selected = APPEARANCES.find(item => item.value === appearance)!;
  return <section id="ui-styles" className="appearance-showcase" aria-labelledby="ui-styles-heading">
    <div className="appearance-showcase-intro"><h2 id="ui-styles-heading">Five styles. Your choice.</h2><p>Try a look here or switch styles inside any component.</p></div>
    <div className="appearance-showcase-choices" role="group" aria-label="Preview a UI style">
      {APPEARANCES.map(item => <button type="button" className="appearance-showcase-choice" key={item.value} aria-pressed={appearance === item.value} onClick={() => { chooseAppearance(item.value); setTried(false); }}>
        <span className="appearance-choice-sample" aria-hidden="true" inert><Button asChild appearance={item.value} variant="secondary"><span>Action</span></Button></span><span>{item.label}</span>
      </button>)}
    </div>
    <details className="appearance-showcase-demo"><summary><span>Try {selected.label}</span><span>{selected.description}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></summary>
      <div className="appearance-showcase-live" data-appearance={appearance}><Input appearance={appearance} label="Project name" defaultValue="Weekend build" /><Switch appearance={appearance} label="Notifications" defaultChecked /><Button appearance={appearance} onClick={() => setTried(!tried)}>{tried ? "That feels different." : "Try this button"}</Button><Link href={href("/docs#appearances")}>Use a style in your project</Link></div>
    </details>
  </section>;
}
