"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

type CatalogueSearchProps = {
  label: string;
  subject: "components" | "blocks" | "stickers";
  value: string;
  onChange: (value: string) => void;
};

/** Search the open collection. Ctrl/Cmd K remains the site-wide command palette. */
export function CatalogueSearch({ label, subject, value, onChange }: CatalogueSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const field = input.current;
    if (!field || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width < { components: 152, stickers: 118, blocks: 104 }[subject]);
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [subject]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const field = input.current;
      if (!field?.getClientRects().length || field.closest("[inert], [aria-hidden=true]")) return;
      event.preventDefault();
      field.focus();
      field.select();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <div className={`dp-search catalogue-search ${subject === "stickers" ? "sticker-search" : ""}`}>
      <Search size={17} className="dp-i" aria-hidden="true" />
      <input ref={input} id={`${subject}-search`} aria-label={label} type="search" aria-keyshortcuts="/"
        placeholder={compact ? "search" : `search ${subject}`} value={value} onChange={event => onChange(event.target.value)} />
      {value ? <button type="button" aria-label={`Clear ${subject === "stickers" ? "sticker" : subject} search`} onClick={() => {
        onChange("");
        input.current?.focus();
      }}><X size={16} aria-hidden="true" /></button> : <kbd className="dp-kbd" aria-hidden="true">/</kbd>}
    </div>
  );
}
