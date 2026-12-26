"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMotionActivity } from "../ui/use-motion-activity";
import { createRootScene } from "./root-scene";

export function RootLandscape() {
  const surface = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createRootScene>>(undefined);
  const elapsed = useRef(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!surface.current) return;
    const landscape = createRootScene(surface.current);
    scene.current = landscape;
    return () => landscape?.destroy();
  }, []);
  useMotionActivity(surface, {
    paused,
    publishClock: false,
    onFrame({ delta }) {
      elapsed.current += delta / 1000;
      scene.current?.update(elapsed.current);
    },
  });

  return <>
    <canvas className="roots-landscape" ref={surface} aria-hidden="true" />
    <button type="button" aria-label={paused ? "Resume scene" : "Pause scene"} onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
    </button>
  </>;
}
