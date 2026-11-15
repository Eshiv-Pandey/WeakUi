"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { useMotionActivity } from "./use-motion-activity";
import { bounded, graphemes } from "./interaction-utils";
import { InteractionIcon } from "./interaction-icons";
import "../../styles/interaction-text.css";

export type FlipBoardProps = AppearanceProps & {
  phrases?: readonly string[];
  interval?: number;
  autoPlay?: boolean;
  showControls?: boolean;
  flipDuration?: number;
  stagger?: number;
  flips?: number;
  tileColor?: string;
  textColor?: string;
  onPhraseChange?: (phrase: string, index: number) => void;
  theme?: CreativeTheme;
  label?: string;
};
const DEFAULT_PHRASES = ["MAKE GOOD THINGS", "STAY CURIOUS", "KEEP EXPLORING"];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
type Tile = { current: string; next: string; flipping: boolean; tick: number };
type Plan = { from: string; sequence: string[]; delay: number; step: number };
const staticTiles = (letters: string[]) => letters.map(current => ({ current, next: current, flipping: false, tick: 0 }));

export function FlipBoard(props: FlipBoardProps) {
  return <FlipBoardContent key={(props.phrases ?? DEFAULT_PHRASES).join("\u0000")} {...props} />;
}
function FlipBoardContent({ phrases = DEFAULT_PHRASES, interval = 3200, autoPlay = true, showControls = true, flipDuration = 130, stagger = 45, flips = 5, tileColor = "#252522", textColor = "#f5f0df", onPhraseChange, theme = "auto", appearance = "polished", className, label = "Split-flap message board" }: FlipBoardProps) {
  const words = phrases.length ? phrases : [""], letters = words.map(graphemes), maxLength = Math.max(1, ...letters.map(word => word.length));
  const padded = (index: number) => Array.from({ length: maxLength }, (_, slot) => letters[index]?.[slot] ?? " ");
  const [current, setCurrent] = useState(0), [tiles, setTiles] = useState<Tile[]>(() => staticTiles(padded(0))), [paused, setPaused] = useState(false);
  const [fitColumns, setFitColumns] = useState(18);
  const root = useRef<HTMLElement>(null), position = useRef(0), hold = useRef(0), elapsed = useRef(0), plans = useRef<Plan[]>([]), shown = useRef(tiles);
  const resolved = useCreativeTheme(theme), id = useId(), turnDuration = bounded(flipDuration, 80, 450, 130);
  const columns = Math.min(fitColumns, maxLength), slots = Math.ceil(maxLength / columns) * columns;
  const paint = (next: Tile[]) => { shown.current = next; setTiles(next); };
  function advance() {
    const next = (position.current + 1) % words.length, target = padded(next);
    position.current = next; hold.current = 0; elapsed.current = 0; setCurrent(next);
    if (paused || root.current?.dataset.motion === "reduced") { plans.current = []; paint(staticTiles(target)); }
    else {
      plans.current = target.map((letter, index) => {
        const from = shown.current[index]?.next ?? " ";
        const count = letter === from ? 0 : Math.round(bounded(flips, 0, 12, 5));
        const start = Math.max(0, ALPHABET.indexOf(from));
        const sequence = Array.from({ length: count }, (_, step) => ALPHABET[(start + (step + 1) * 3 + index) % ALPHABET.length]);
        if (from !== letter) sequence.push(letter);
        return { from, sequence, delay: index * bounded(stagger, 0, 150, 45), step: -1 };
      });
      paint(staticTiles(plans.current.map(plan => plan.from)));
    }
    onPhraseChange?.(words[next], next);
  }
  useEffect(() => {
    const element = root.current;
    if (!element || typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(([entry]) => setFitColumns(Math.max(1, Math.min(18, Math.floor(entry.contentRect.width / 24)))));
    observer.observe(element); return () => observer.disconnect();
  }, []);
  useMotionActivity(root, {
    onStatus: status => { if (status === "reduced" && plans.current.length) { plans.current = []; paint(staticTiles(padded(position.current))); } },
    onFrame: ({ delta }) => {
      if (paused) return;
      if (plans.current.length) {
        elapsed.current += delta;
        let changed = false, active = false;
        const nextTiles = plans.current.map((plan, index) => {
          if (!plan.sequence.length) return shown.current[index];
          const step = Math.floor((elapsed.current - plan.delay) / turnDuration);
          if (step < plan.sequence.length) active = true;
          if (step < 0 || step === plan.step) return shown.current[index];
          plan.step = step; changed = true;
          const complete = step >= plan.sequence.length, next = plan.sequence[Math.min(step, plan.sequence.length - 1)];
          return { current: complete ? next : step === 0 ? plan.from : plan.sequence[step - 1], next, flipping: !complete, tick: shown.current[index].tick + 1 };
        });
        if (changed) paint(nextTiles);
        if (!active) plans.current = [];
        return;
      }
      if (!autoPlay || words.length < 2) return;
      hold.current += delta;
      if (hold.current >= bounded(interval, 1000, 30000, 3200)) advance();
    },
  });
  return <section ref={root} className={["creative-surface interaction-surface flip-board", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} data-paused={paused} aria-label={label} style={{ "--flap-columns": columns, "--flap-duration": `${turnDuration}ms`, "--flap-tile": tileColor, "--flap-ink": textColor } as CSSProperties}>
    <div className="flip-board-housing" aria-hidden="true">{Array.from({ length: slots }, (_, index) => {
      const tile = tiles[index] ?? { current: " ", next: " ", flipping: false, tick: 0 };
      return <span className="flap-cell" key={index} data-flipping={tile.flipping}>
        <span className="flap-half flap-top"><span>{tile.flipping ? tile.next : tile.current}</span></span>
        <span className="flap-half flap-bottom"><span>{tile.current}</span></span>
        {tile.flipping && <><span key={`front-${tile.tick}`} className="flap-moving"><span>{tile.current}</span></span><span key={`back-${tile.tick}`} className="flap-arriving"><span>{tile.next}</span></span></>}
        <span className="flap-seam" /><span className="flap-hinges" />
      </span>;
    })}</div>
    <span className="ix-sr" role="status" aria-live={autoPlay && !paused ? "off" : "polite"} id={id}>{words[current]}</span>
    {showControls && <div className="flip-board-controls"><div className="ix-controls">{autoPlay && words.length > 1 && <button type="button" className="ix-button" onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"} flipping</button>}<button className="ix-icon" type="button" aria-label="Next message" aria-describedby={id} disabled={words.length < 2} onClick={advance}><InteractionIcon name="next" /></button></div></div>}
  </section>;
}
