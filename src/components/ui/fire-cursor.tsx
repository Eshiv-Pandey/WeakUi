"use client";

import { CursorSurface, type PixelCursorProps } from "./cursor-surface";
import { FIRE_CURSOR_DEFAULTS, FIRE_CURSOR_PALETTE } from "./fire-cursor-field";

export type FireCursorProps = PixelCursorProps;
export { FIRE_CURSOR_PALETTE } from "./fire-cursor-field";

export function FireCursor({ size = FIRE_CURSOR_DEFAULTS.size, cellSize = FIRE_CURSOR_DEFAULTS.cellSize, palette = FIRE_CURSOR_PALETTE, ...props }: FireCursorProps) {
  return <CursorSurface {...props} kind="fire" size={size} cellSize={cellSize} palette={palette} />;
}
