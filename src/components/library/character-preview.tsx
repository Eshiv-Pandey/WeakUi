"use client";

import { lazy } from "react";
import type { Appearance } from "../ui/appearance";
import { CharacterAvatar } from "../ui/character-avatar";
import { Helmet } from "../ui/helmet";
import { MiniDriver } from "../ui/mini-driver";
const CharacterDemo = lazy(() => import("./character-demos").then(module => ({ default: module.CharacterDemo })));
const HelmetDemo = lazy(() => import("./character-demos").then(module => ({ default: module.HelmetDemo })));
const MiniDriverDemo = lazy(() => import("./character-demos").then(module => ({ default: module.MiniDriverDemo })));

export default function CharacterPreview({ slug, appearance, thumbnail }: { slug: string; appearance: Appearance; thumbnail: boolean }) {
  if (!thumbnail) return slug === "character-avatar" ? <CharacterDemo appearance={appearance} /> : slug === "helmet" ? <HelmetDemo appearance={appearance} /> : <MiniDriverDemo appearance={appearance} />;
  return <div className="thumbnail-artwork">{slug === "character-avatar" ? <CharacterAvatar appearance={appearance} size={190} interactive /> : slug === "helmet" ? <Helmet appearance={appearance} size={210} interactive /> : <MiniDriver appearance={appearance} size={215} interactive />}</div>;
}
