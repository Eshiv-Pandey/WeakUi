"use client";

import { lazy } from "react";
import type { Appearance } from "../ui/appearance";
import { OpenWheelCar } from "../ui/open-wheel-car";
import { Superbike } from "../ui/superbike";
import { Helmet } from "../ui/helmet";
import { RaceStartLights } from "../ui/race-start-lights";
import { RaceProgress } from "../ui/race-progress";
const MotorsportDemo = lazy(() => import("./motorsport-demos").then(module => ({ default: module.MotorsportDemo })));

export default function MotorsportPreview({ slug, appearance, thumbnail }: { slug: string; appearance: Appearance; thumbnail: boolean }) {
  if (!thumbnail) return <MotorsportDemo slug={slug} appearance={appearance} />;
  if (slug === "open-wheel-car" || slug === "livery-editor") return <OpenWheelCar appearance={appearance} speed={70} size={320} />;
  if (slug === "superbike") return <Superbike appearance={appearance} speed={70} size={320} />;
  if (slug === "helmet-editor") return <div className="thumbnail-artwork"><Helmet appearance={appearance} size={210} interactive /></div>;
  if (slug === "race-start-lights") return <RaceStartLights appearance={appearance} />;
  return <RaceProgress appearance={appearance} label="Pit lane preparation" value={64} />;
}
