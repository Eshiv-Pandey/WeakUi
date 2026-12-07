"use client";
import { CursorSurface, type PixelCursorProps } from "./cursor-surface";
export type PixelHeartCursorProps = PixelCursorProps;
export function PixelHeartCursor(props: PixelHeartCursorProps) { return <CursorSurface {...props} kind="heart" />; }
