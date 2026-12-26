"use client";

import { useEffect, useRef, useState } from "react";
import { createMotionActivity } from "../use-motion-activity";

const emphasisDuration = 4000;
const countDuration = 1100;

// Let the cards move past the viewport edge before starting their entrances.
function bentoViewportMargin() {
  return `-64px 0px -${Math.min(160, Math.round(window.innerHeight / 4))}px 0px`;
}

/** Play once on entry, and leave the authored grid in place afterwards. */
export function useBentoEntrance(animate: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const grid = ref.current;
    if (!animate || !grid || typeof window.matchMedia !== "function") return;

    const activity = createMotionActivity(grid, {
      publishClock: false,
      intersectionRootMargin: bentoViewportMargin(),
      onStatus(status) {
        if (status === "running") grid.dataset.bentoMotion = "active";
        if (status === "reduced") delete grid.dataset.bentoMotion;
      },
      onFrame({ time }) {
        if (time < emphasisDuration + 50) return;
        delete grid.dataset.bentoMotion;
        activity.destroy();
      },
    });
    return () => {
      activity.destroy();
      delete grid.dataset.bentoMotion;
    };
  }, [animate]);
  return ref;
}

export function BentoCount({ value, format, animate }: {
  value: number;
  format: (value: number) => string;
  animate: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState<{ target: number; value: number }>();
  const final = format(value);
  const display = animate && frame?.target === value ? format(frame.value) : final;

  useEffect(() => {
    const metric = ref.current;
    if (!animate || !metric || !Number.isFinite(value) || value === 0 || typeof window.matchMedia !== "function") return;

    const activity = createMotionActivity(metric, {
      publishClock: false,
      intersectionRootMargin: bentoViewportMargin(),
      onStatus(status, time) {
        if (status === "running" && time === 0) setFrame({ target: value, value: 0 });
        if (status === "reduced") setFrame(undefined);
      },
      onFrame({ time }) {
        const progress = Math.min(1, time / countDuration);
        const next = value * (1 - (1 - progress) ** 3);
        setFrame({ target: value, value: next });
        if (progress === 1) activity.destroy();
      },
    });
    return () => activity.destroy();
  }, [animate, value]);

  return <span ref={ref} className="sb-animated-number">
    {display === final ? final : <><span className="sr-only">{final}</span><span aria-hidden="true">{display}</span></>}
  </span>;
}

export function BentoNumericText({ text, animate }: { text: string; animate: boolean }) {
  const parsed = /^([+-]?)(\d+(?:\.\d+)?)(%?)$/.exec(text);
  if (!parsed) return text;
  const [, sign, digits, suffix] = parsed;
  const precision = digits.split(".")[1]?.length ?? 0;
  return <BentoCount value={Number(digits)} format={value => sign + value.toFixed(precision) + suffix} animate={animate} />;
}
