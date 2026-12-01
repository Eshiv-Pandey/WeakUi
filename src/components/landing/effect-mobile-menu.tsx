"use client";
import { useRef, type ReactNode } from "react";

export function EffectMobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return <details ref={ref} className="effect-mobile-menu" onKeyDown={event => { if (event.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); event.preventDefault(); } }} onClick={event => { if ((event.target as Element).closest("a") && ref.current) ref.current.open = false; }}><summary>Menu <span aria-hidden="true">+</span></summary><div>{children}</div></details>;
}
