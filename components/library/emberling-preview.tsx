"use client";

import type { Appearance } from "../ui/appearance";
import { Emberling } from "../ui/emberling";
import { EmberlingDemo } from "./emberling-demo";
import { useLibrary } from "./library-shell";

export function EmberlingPagePreview() {
  const { appearance } = useLibrary();
  return <EmberlingDemo appearance={appearance} />;
}

export default function EmberlingPreview({ appearance, thumbnail }: { appearance: Appearance; thumbnail: boolean }) {
  return thumbnail ? <Emberling appearance={appearance} size={160} interactive blink /> : <EmberlingDemo appearance={appearance} />;
}
