"use client";

import { CursorSurface, type PixelCursorProps } from "./cursor-surface";
import { FIRE_CURSOR_PALETTE } from "./fire-cursor-field";

export type FireCursorProps = PixelCursorProps;
export { FIRE_CURSOR_PALETTE } from "./fire-cursor-field";

export function FireCursor({ cellSize = 5, palette = FIRE_CURSOR_PALETTE, ...props }: FireCursorProps) {
  return <CursorSurface {...props} kind="fire" cellSize={cellSize} palette={palette} />;
}
