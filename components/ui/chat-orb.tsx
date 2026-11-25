"use client";

import { Popover as Primitive } from "radix-ui";
import { useEffect, useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";
import "../../styles/ai-orb-pixel.css";

export type ChatOrbProps = AppearanceProps & {
  children?: ReactNode;
  title?: string;
  label?: string;
  teaser?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  size?: number;
  paused?: boolean;
};

/** A small expressive launcher. The caller provides the actual conversation. */
export function ChatOrb({ children, title = "Chat", label = "Open chat", teaser = "Click me to chat", open, defaultOpen = false, onOpenChange, disabled = false, size = 64, paused = false, appearance = "polished", className }: ChatOrbProps) {
  const id = useId(), root = useRef<HTMLDivElement>(null), launcher = useRef<HTMLButtonElement>(null), content = useRef<HTMLDivElement>(null);
  const motion = useAIActivity(root, !paused && !disabled);
  const diameter = Number.isFinite(size) ? Math.max(44, Math.min(128, size)) : 64;

  useEffect(() => {
    if (motion !== "running") {
      launcher.current?.style.removeProperty("--chat-orb-gaze-x");
      launcher.current?.style.removeProperty("--chat-orb-gaze-y");
    }
  }, [motion]);

  function resetGaze() {
    launcher.current?.style.removeProperty("--chat-orb-gaze-x");
    launcher.current?.style.removeProperty("--chat-orb-gaze-y");
  }

  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    if (motion !== "running" || event.pointerType === "touch") return;
    const sphere = event.currentTarget.querySelector<HTMLElement>(".chat-orb-sphere");
    const sphereBounds = sphere?.getBoundingClientRect();
    const bounds = sphereBounds?.width ? sphereBounds : event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    event.currentTarget.style.setProperty("--chat-orb-gaze-x", `${(x * 3).toFixed(2)}px`);
    event.currentTarget.style.setProperty("--chat-orb-gaze-y", `${(y * 2.5).toFixed(2)}px`);
  }

  return <div ref={root} className={uiClass("ai-surface chat-orb", className)} data-appearance={appearance} data-motion={motion} style={{ "--chat-orb-size": `${diameter}px` } as CSSProperties}>
    <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={false}>
      <Primitive.Trigger asChild>
        <button ref={launcher} className="chat-orb-launcher" type="button" aria-label={label} aria-describedby={teaser ? `${id}-teaser` : undefined} disabled={disabled} onPointerMove={followPointer} onPointerLeave={resetGaze} onBlur={resetGaze}>
          {teaser && <span className="chat-orb-teaser" id={`${id}-teaser`}>{teaser}</span>}
          <span className="chat-orb-sphere" aria-hidden="true"><span className="chat-orb-gaze"><span className="chat-orb-eye" /><span className="chat-orb-eye" /></span></span>
        </button>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content ref={content} className="ui ai-surface chat-orb-panel" data-appearance={appearance} data-motion={motion} aria-labelledby={`${id}-title`} side="top" align="end" sideOffset={14} collisionPadding={12} sticky="always" onOpenAutoFocus={(event) => {
          const candidates = content.current?.querySelectorAll<HTMLElement>(".chat-orb-body :is([data-autofocus], textarea:not(:disabled), input:not(:disabled):not([type='hidden']), select:not(:disabled))");
          const target = candidates && [...candidates].find(element => !element.closest("[hidden], [inert], [aria-hidden='true']"));
          if (target) { event.preventDefault(); target.focus({ preventScroll: true }); }
        }}>
          <header className="chat-orb-heading"><h3 id={`${id}-title`}>{title}</h3><Primitive.Close className="ai-icon-button" type="button" aria-label="Close chat"><AIIcon name="close" /></Primitive.Close></header>
          <div className="chat-orb-body">{children}</div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  </div>;
}
