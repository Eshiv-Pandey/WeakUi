"use client";
import { CursorSurface, type PixelCursorProps } from "./cursor-surface";
export type ThermalCursorProps = PixelCursorProps;
export function ThermalCursor(props: ThermalCursorProps) { return <CursorSurface {...props} kind="thermal" />; }
