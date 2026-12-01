"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Appearance } from "../ui/appearance";
import { AIIcon, useAIActivity } from "../ui/ai-shared";
import { AIPromptComposer, type AIAttachment } from "../ui/ai-prompt-composer";
import { StreamingMessage } from "../ui/streaming-message";
import { ToolCallCard, type ToolCallStatus } from "../ui/tool-call-card";
import { ThinkingIndicator } from "../ui/thinking-indicator";
import ThinkingStatesDemo from "./thinking-states-demo";
import { ReasoningTrace, type ReasoningStep } from "../ui/reasoning-trace";
import { AgentPlan, type AgentPlanStep } from "../ui/agent-plan";
import { ImageGeneration, type ImageGenerationStatus } from "../ui/image-generation";
import { InlineDiff } from "../ui/inline-diff";
import { ApprovalCard } from "../ui/approval-card";
import { AIChat, type AIChatMessage } from "../ui/ai-chat";
import { ChatOrb } from "../ui/chat-orb";
import { DEFAULT_PIXEL_DENSITY, PixelImageGeneration } from "../ui/pixel-image-generation";
import { KEEPSAKE_PHOTOS } from "../ui/keepsake-photos";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { useCreativeTheme } from "../ui/creative-surface";
import { ShaderCheck, ShaderRange, ShaderSelect } from "./shader-demo-controls";
import "../../styles/ai-demos.css";

export { AI_DEMO_SLUGS } from "../../lib/demo-groups";
type DemoProps = { appearance: Appearance; thumbnail?: boolean };
const models = [{ value: "standard", label: "Standard" }, { value: "detail", label: "Detailed" }, { value: "unavailable", label: "Unavailable", disabled: true }];
const response = "Start with the smallest useful interface.\n\nKeep the **primary action** visible, label it clearly, and preserve keyboard access as the viewport shrinks.";
const words = response.match(/\S+\s*/g) ?? [];
const sampleSteps: AgentPlanStep[] = [
  { id: "read", title: "Review the selected sources", detail: "Check the component and its public API.", status: "complete" },
  { id: "layout", title: "Refine the layout", detail: "Keep the preview visible at smaller widths.", status: "pending" },
  { id: "check", title: "Verify keyboard access", detail: "Try the controls with Tab and Enter.", status: "pending" },
];

function AIWorkspace({ preview, children, thumbnail = false, className = "" }: { preview: ReactNode; children?: ReactNode; thumbnail?: boolean; className?: string }) {
  const theme = useCreativeTheme();
  return <div className={`creative-surface ai-demo ${thumbnail ? "reference-thumbnail" : "creative-demo"} ${className}`} data-theme={theme}>
    {thumbnail ? <div className="ai-demo-thumbnail">{preview}</div> : <CreativeWorkbench preview={<div className="ai-demo-live">{preview}</div>}>{children}</CreativeWorkbench>}
  </div>;
}
function DemoButton({ children, onClick, disabled = false }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="button button-secondary" type="button" disabled={disabled} onClick={onClick}>{children}</button>;
}
function DemoNote({ children }: { children: ReactNode }) { return <p className="creative-help">{children}</p>; }

/** Active-time local demo clocks suspend with the preview and never request a provider. */
function useDemoTimeline(ref: RefObject<HTMLDivElement | null>, enabled: boolean, duration: number, tick: (progress: number) => void, complete: () => void) {
  const elapsed = useRef(0), latest = useRef({ tick, complete });
  const [cycle, setCycle] = useState(0);
  const motion = useAIActivity(ref, enabled);
  useEffect(() => { latest.current = { tick, complete }; }, [tick, complete]);
  useEffect(() => {
    if (!enabled || motion === "paused") return;
    if (motion === "reduced") {
      const timer = window.setTimeout(() => { elapsed.current = duration; latest.current.tick(1); latest.current.complete(); }, 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setInterval(() => {
      elapsed.current = Math.min(duration, elapsed.current + 80);
      latest.current.tick(elapsed.current / duration);
      if (elapsed.current >= duration) { window.clearInterval(timer); latest.current.complete(); }
    }, 80);
    return () => window.clearInterval(timer);
  }, [enabled, duration, motion, cycle]);
  const restart = useCallback(() => { elapsed.current = 0; setCycle(value => value + 1); }, []);
  const seek = useCallback((progress: number) => { elapsed.current = Math.max(0, Math.min(1, progress)) * duration; }, [duration]);
  return { restart, seek };
}

function useDemoConversation(root: RefObject<HTMLDivElement | null>, active: boolean, thumbnail = false) {
  const [draft, setDraft] = useState(""), [messages, setMessages] = useState<AIChatMessage[]>(thumbnail ? initialMessages : []), [submitting, setSubmitting] = useState(false), [paused, setPaused] = useState(false);
  const sequence = useRef(0), replyId = useRef("");
  const updateReply = (progress: number, complete = false) => {
    if (progress < .2 && !complete) return;
    const position = complete ? words.length : Math.max(1, Math.floor((progress - .2) / .8 * words.length));
    const message: AIChatMessage = { id: replyId.current, role: "assistant", content: words.slice(0, position).join(""), status: complete ? "complete" : "streaming", statusLabel: complete ? "Response complete" : "Responding" };
    setMessages(current => current.some(item => item.id === message.id) ? current.map(item => item.id === message.id ? message : item) : [...current, message]);
  };
  const timeline = useDemoTimeline(root, active && submitting && !paused, 3200, updateReply, () => { updateReply(1, true); setSubmitting(false); });
  const send = (text: string) => {
    timeline.restart(); replyId.current = `reply-${++sequence.current}`;
    setMessages(current => [...current, { id: `message-${sequence.current}`, role: "user", content: text }]);
    setDraft(""); setPaused(false); setSubmitting(true);
  };
  const stop = () => { setSubmitting(false); setMessages(current => current.map(item => item.status === "streaming" ? { ...item, status: "stopped", statusLabel: "Response stopped" } : item)); };
  const reset = () => { stop(); setMessages([]); setDraft(""); setPaused(false); };
  const replay = () => { setMessages([]); send("Help me review a component."); };
  const example = () => { replyId.current ||= `reply-${++sequence.current}`; updateReply(1, true); setSubmitting(false); };
  const regenerate = (id: string) => {
    timeline.restart(); replyId.current = id;
    setMessages(current => current.map(item => item.id === id ? { ...item, content: "", status: "streaming", statusLabel: "Responding", feedback: undefined } : item.status === "streaming" ? { ...item, status: "stopped", statusLabel: "Response stopped" } : item));
    setPaused(false); setSubmitting(true);
  };
  const feedback = (id: string, value: "good" | "bad") => setMessages(current => current.map(item => item.id === id ? { ...item, feedback: value } : item));
  return { draft, setDraft, messages, setMessages, submitting, paused, setPaused, send, stop, reset, replay, example, regenerate, feedback };
}

function DemoPlayback({ label, replay, paused, setPaused, running }: { label: string; replay: () => void; paused: boolean; setPaused: (value: boolean) => void; running: boolean }) {
  return <div className="ai-demo-playback" aria-label="Preview playback">
    <button className="ai-text-button" type="button" onClick={replay}><AIIcon name="refresh" size={14} />Replay {label}</button>
    {running && <button className="ai-text-button" type="button" onClick={() => setPaused(!paused)}><AIIcon name={paused ? "play" : "stop"} size={14} />{paused ? "Resume preview" : "Pause preview"}</button>}
  </div>;
}

export function AIDemo({ slug, appearance, thumbnail = false }: { slug: string } & DemoProps) {
  if (slug === "thinking-states") return <ThinkingStatesDemo appearance={appearance} thumbnail={thumbnail} />;
  const props = { appearance, thumbnail };
  switch (slug) {
    case "thinking-indicator": return <ThinkingDemo {...props} />;
    case "ai-prompt-composer": return <ComposerDemo {...props} />;
    case "streaming-message": return <StreamingMessageDemo {...props} />;
    case "reasoning-trace": return <ReasoningDemo {...props} />;
    case "image-generation": return <ImageDemo {...props} />;
    case "tool-call-card": return <ToolCallDemo {...props} />;
    case "agent-plan": return <PlanDemo {...props} />;
    case "ai-chat": return <AIChatDemo {...props} />;
    case "inline-diff": return <DiffDemo {...props} />;
    case "approval-card": return <ApprovalDemo {...props} />;
    case "chat-orb": return <OrbDemo {...props} />;
    case "pixel-image-generation": return <PixelImageDemo {...props} />;
    default: return null;
  }
}

type StreamState = { position: number; mode: "idle" | "streaming" | "stopped" | "complete" };
function streamReducer(state: StreamState, action: "start" | "stop" | "reset" | "tick" | "finish"): StreamState {
  if (action === "start") return { position: 0, mode: "streaming" };
  if (action === "reset") return { position: 0, mode: "idle" };
  if (action === "stop") return state.mode === "streaming" ? { ...state, mode: "stopped" } : state;
  if (state.mode !== "streaming") return state;
  const position = action === "finish" ? words.length : Math.min(words.length, state.position + 1);
  return { position, mode: position === words.length ? "complete" : "streaming" };
}

/** A fixed local response streams once on opening, with no provider request. */
export function StreamingMessageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [stream, dispatch] = useReducer(streamReducer, { position: thumbnail ? words.length : 0, mode: thumbnail ? "complete" : "streaming" }), [format, setFormat] = useState<"markdown" | "plain">("markdown");
  const [feedback, setFeedback] = useState<"good" | "bad" | undefined>(), root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const motion = useAIActivity(root, stream.mode === "streaming" && !paused);
  useEffect(() => {
    if (stream.mode !== "streaming" || thumbnail || paused || motion === "paused") return;
    if (motion === "reduced") { const timer = window.setTimeout(() => dispatch("finish"), 0); return () => window.clearTimeout(timer); }
    const timer = window.setInterval(() => dispatch("tick"), 80);
    return () => window.clearInterval(timer);
  }, [stream.mode, thumbnail, paused, motion]);
  const content = thumbnail || stream.mode === "idle" ? response : words.slice(0, stream.position).join("");
  const label = stream.mode === "streaming" ? "Responding" : stream.mode === "stopped" ? "Response stopped" : stream.mode === "complete" ? "Response complete" : "Ready to preview";
  const start = () => { setFeedback(undefined); setPaused(false); dispatch("start"); };
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} className="ai-stream-demo" data-ai-demo-scene="streaming-message" data-motion-control={paused ? "paused" : undefined}><StreamingMessage appearance={appearance} content={content} format={format} status={stream.mode === "streaming" ? "streaming" : stream.mode === "stopped" ? "stopped" : "complete"} statusLabel={thumbnail ? "" : label} onRegenerate={thumbnail ? undefined : start} feedback={feedback} onFeedback={thumbnail ? undefined : setFeedback} />{!thumbnail && <DemoPlayback label="response" replay={start} paused={paused} setPaused={setPaused} running={stream.mode === "streaming"} />}</div>}>
    <ShaderSelect label="Message format" value={format} options={["markdown", "plain"]} onChange={setFormat} />
    <DemoButton onClick={start} disabled={stream.mode === "streaming"}>Start response</DemoButton>
    <DemoButton onClick={() => dispatch("stop")} disabled={stream.mode !== "streaming"}>Stop response</DemoButton>
    <DemoButton onClick={() => { setFeedback(undefined); dispatch("reset"); }} disabled={stream.mode === "idle"}>Reset response</DemoButton>
    <DemoNote>This local preview reveals a fixed example. It starts on opening, pauses offscreen and completes immediately with reduced motion.</DemoNote>
  </AIWorkspace>;
}

function ComposerDemo({ appearance, thumbnail = false }: DemoProps) {
  const root = useRef<HTMLDivElement>(null), conversation = useDemoConversation(root, !thumbnail, thumbnail);
  const [model, setModel] = useState("standard"), [error, setError] = useState(false), [attachments, setAttachments] = useState<AIAttachment[]>([]), sequence = useRef(0);
  const { draft, setDraft, messages, submitting, paused, setPaused } = conversation;
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} data-ai-demo-scene="ai-prompt-composer" data-motion-control={paused ? "paused" : undefined} className="ai-demo-sequence">
    {!thumbnail && messages.map(({ id, ...message }) => <StreamingMessage key={id} {...message} appearance={appearance} onRegenerate={message.role === "user" ? undefined : () => conversation.regenerate(id)} onFeedback={value => conversation.feedback(id, value)} />)}
    {submitting && messages.at(-1)?.role === "user" && <ThinkingIndicator label="Preparing the example response" appearance={appearance} active={!paused} />}
    <AIPromptComposer appearance={appearance} value={draft} onValueChange={setDraft} onSubmit={text => { setAttachments([]); conversation.send(text); }} placeholder="What would you like to build?" models={models} model={model} onModelChange={setModel} attachments={attachments} onFilesSelected={thumbnail ? undefined : files => setAttachments(current => [...current, ...files.map(file => ({ id: String(++sequence.current), name: file.name, detail: `${Math.max(1, Math.ceil(file.size / 1024))} KB` }))])} onRemoveAttachment={id => setAttachments(current => current.filter(file => file.id !== id))} submitting={submitting} onStop={conversation.stop} error={error ? "The example request failed. Edit the draft and try again." : undefined} />
    {!thumbnail && <><p className="ai-demo-feedback">Enter sends. Shift+Enter adds a line.</p><DemoPlayback label="composer" replay={conversation.replay} paused={paused} setPaused={setPaused} running={submitting} /></>}
  </div>}>
    <ShaderSelect label="Selected model" value={model} options={["standard", "detail"]} onChange={setModel} />
    <ShaderCheck label="Response in progress" value={submitting} onChange={value => { if (value) conversation.send(draft.trim() || "Help me review a component."); else conversation.stop(); }} />
    <ShaderCheck label="Show request error" value={error} onChange={value => { setError(value); if (value) conversation.stop(); }} />
    <DemoButton onClick={() => { conversation.reset(); setAttachments([]); setError(false); }}>Reset composer</DemoButton>
    <DemoNote>Send a draft to see a local streamed response. Attachments stay in this browser; no provider request runs.</DemoNote>
  </AIWorkspace>;
}

function ToolCallDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<ToolCallStatus>(thumbnail ? "success" : "pending"), [open, setOpen] = useState(false), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null), running = status === "pending" || status === "running";
  const timeline = useDemoTimeline(root, !thumbnail && running && !paused, 2000, progress => { if (progress > .15) setStatus("running"); }, () => setStatus("success"));
  const replay = () => { timeline.restart(); setStatus("pending"); setPaused(false); };
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} data-ai-demo-scene="tool-call-card" data-motion-control={paused ? "paused" : undefined} className="ai-demo-sequence"><ToolCallCard appearance={appearance} name="Search component files" status={status} summary={status === "success" ? "Found three matching files" : "Look for theme definitions"} input={{ query: "theme tokens", directory: "styles" }} output={status === "success" ? { files: ["tokens.css", "appearances.css", "library-base.css"] } : undefined} durationMs={status === "success" ? 2000 : undefined} open={open} onOpenChange={setOpen} error={status === "error" ? "The source is unavailable. Try the example again." : undefined} actions={status === "error" ? <button className="ai-text-button" type="button" onClick={replay}>Retry search</button> : undefined} />{!thumbnail && <DemoPlayback label="tool call" replay={replay} paused={paused} setPaused={setPaused} running={running} />}</div>}>
    <ShaderSelect label="Tool state" value={status} options={["pending", "running", "success", "error"]} onChange={value => { if (value === "pending" || value === "running") { timeline.restart(); setPaused(false); } setStatus(value); }} />
    <ShaderCheck label="Show tool details" value={open} onChange={setOpen} />
    <DemoNote>A local tool request moves from pending to running to a result. Open its details to inspect example input and output.</DemoNote>
  </AIWorkspace>;
}

function ThinkingDemo({ appearance, thumbnail = false }: DemoProps) {
  const [active, setActive] = useState(true);
  return <AIWorkspace thumbnail={thumbnail} preview={<div className="ai-thinking-preview"><ThinkingIndicator appearance={appearance} active={active && !thumbnail} label={active ? "Preparing the response" : "Thinking paused"} /></div>}>
    <ShaderCheck label="Animate indicator" value={active} onChange={setActive} /><DemoNote>A small CSS activity matrix, with no animation frame loop.</DemoNote>
  </AIWorkspace>;
}

function ReasoningDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"running" | "complete" | "error">(thumbnail ? "complete" : "running"), [open, setOpen] = useState(!thumbnail), [progress, setProgress] = useState(thumbnail ? 1 : 0), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timeline = useDemoTimeline(root, !thumbnail && status === "running" && !paused, 3000, setProgress, () => setStatus("complete"));
  const replay = () => { timeline.restart(); setProgress(0); setStatus("running"); setPaused(false); };
  const steps: ReasoningStep[] = sampleSteps.map((step, index) => ({ ...step, status: status === "complete" || index < Math.floor(progress * 3) ? "complete" : status === "error" && index === Math.floor(progress * 3) ? "error" : index === Math.floor(progress * 3) ? "running" : "pending" }));
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} data-ai-demo-scene="reasoning-trace" data-motion-control={paused ? "paused" : undefined} className="ai-demo-sequence"><ReasoningTrace appearance={appearance} steps={steps} status={status} label="Reviewing the component" summary="Component review complete" open={open} onOpenChange={setOpen} />{!thumbnail && <DemoPlayback label="reasoning" replay={replay} paused={paused} setPaused={setPaused} running={status === "running"} />}</div>}>
    <ShaderSelect label="Trace state" value={status} options={["running", "complete", "error"]} onChange={value => { if (value === "running") replay(); else setStatus(value); }} />
    <ShaderCheck label="Show task steps" value={open} onChange={setOpen} />
    <DemoNote>Example task summaries progress automatically. The public component displays the activity supplied by your application.</DemoNote>
  </AIWorkspace>;
}

function ImageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<ImageGenerationStatus>(thumbnail ? "complete" : "generating"), [progress, setProgress] = useState(thumbnail ? 1 : 0), [photo, setPhoto] = useState(0), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null), image = KEEPSAKE_PHOTOS[photo], [readySrc, setReadySrc] = useState<string | null>(null);
  const timeline = useDemoTimeline(root, !thumbnail && status === "generating" && readySrc === image.src && !paused, 4000, setProgress, () => setStatus("complete"));
  const replay = () => { timeline.restart(); setProgress(0); setStatus("generating"); setPaused(false); };
  const changeState = (value: ImageGenerationStatus) => { if (value === "idle") setReadySrc(null); if (value === "generating") replay(); else setStatus(value); };
  const download = () => { const link = document.createElement("a"); link.href = image.src; link.download = `weakui-example-${image.id}.jpg`; link.click(); };
  return <AIWorkspace thumbnail={thumbnail} className="ai-image-demo" preview={<div ref={root} data-ai-demo-scene="image-generation" data-motion-control={paused ? "paused" : undefined} className="ai-image-thread"><StreamingMessage role="user" content="A landscape study at dusk." appearance={appearance} actions={false} /><ImageGeneration appearance={appearance} src={status === "idle" ? undefined : image.src} alt={image.alt} label="Landscape study" aspectRatio="2 / 3" status={status} progress={progress} onReady={setReadySrc} onError={() => { setReadySrc(null); setStatus("error"); }} onCancel={thumbnail ? undefined : () => setStatus("cancelled")} onRegenerate={thumbnail ? undefined : () => { setPhoto(current => (current + 1) % 3); replay(); }} onDownload={thumbnail ? undefined : download} />{!thumbnail && <DemoPlayback label="generation" replay={replay} paused={paused} setPaused={setPaused} running={status === "generating"} />}</div>}>
    <ShaderSelect label="Image state" value={status} options={["idle", "generating", "complete", "error", "cancelled"]} onChange={changeState} />
    <ShaderRange label="Generation progress" value={progress} onChange={value => { timeline.seek(value); setProgress(value); if (value === 1) setStatus("complete"); }} />
    <DemoButton onClick={() => { setStatus("complete"); setProgress(1); }}>Show completed image</DemoButton>
    <DemoNote>Local generation preview using a licensed photo. The reveal starts once the image is ready; Replay starts a new pass. <a href="/photos/keepsakes/NOTICE.md">Photo credits</a>.</DemoNote>
  </AIWorkspace>;
}

function PlanDemo({ appearance, thumbnail = false }: DemoProps) {
  const [steps, setSteps] = useState<AgentPlanStep[]>(sampleSteps.map(step => ({ ...step, status: thumbnail ? "complete" : "pending" }))), [running, setRunning] = useState(!thumbnail), [open, setOpen] = useState(true), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timeline = useDemoTimeline(root, running && !thumbnail && !paused, 2400, progress => setSteps(sampleSteps.map((step, index) => ({ ...step, status: index < Math.floor(progress * 3) ? "complete" : index === Math.floor(progress * 3) ? "running" : "pending" }))), () => { setSteps(sampleSteps.map(step => ({ ...step, status: "complete" }))); setRunning(false); });
  const replay = () => { timeline.restart(); setSteps(sampleSteps.map(step => ({ ...step, status: "pending" }))); setRunning(true); setPaused(false); };
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} data-ai-demo-scene="agent-plan" data-motion-control={paused ? "paused" : undefined} className="ai-demo-sequence"><AgentPlan appearance={appearance} title="A focused component review" steps={steps} open={open} onOpenChange={setOpen} running={running} onStepChange={thumbnail ? undefined : (id, complete) => { setRunning(false); setSteps(current => current.map(step => step.id === id ? { ...step, status: complete ? "complete" : "pending" } : step)); }} onRun={thumbnail ? undefined : replay} onStop={thumbnail ? undefined : () => setRunning(false)} />{!thumbnail && <DemoPlayback label="plan" replay={replay} paused={paused} setPaused={setPaused} running={running} />}</div>}>
    <ShaderCheck label="Plan running" value={running} onChange={value => { if (value) replay(); else setRunning(false); }} /><ShaderCheck label="Show plan steps" value={open} onChange={setOpen} />
    <DemoButton onClick={() => { setSteps(sampleSteps.map(step => ({ ...step, status: "complete" }))); setRunning(false); }}>Mark example complete</DemoButton>
    <DemoButton onClick={replay}>Reset plan</DemoButton>
    <DemoNote>The local plan advances through three steps. Pause or stop it, edit a step, or replay the example.</DemoNote>
  </AIWorkspace>;
}

const initialMessages: AIChatMessage[] = [{ id: "question", role: "user", content: "Help me review a component." }, { id: "answer", role: "assistant", content: "Start with its public API, then check the layout and keyboard controls." }];
export function AIChatDemo({ appearance, thumbnail = false }: DemoProps) {
  const root = useRef<HTMLDivElement>(null), conversation = useDemoConversation(root, !thumbnail, thumbnail);
  const { messages, draft, setDraft, submitting, paused, setPaused } = conversation;
  return <AIWorkspace thumbnail={thumbnail} className="ai-conversation-demo" preview={<div ref={root} data-ai-demo-scene="ai-chat" data-motion-control={paused ? "paused" : undefined}>
    <AIChat appearance={appearance} title="New chat" subtitle="Local example conversation" headerActions={<button className="ai-icon-button" type="button" aria-label="Start new conversation" title="Start new conversation" onClick={conversation.reset}><AIIcon name="refresh" /></button>} messages={messages} value={draft} onValueChange={setDraft} onSubmit={conversation.send} submitting={submitting} onStop={conversation.stop} onRegenerate={thumbnail ? undefined : conversation.regenerate} onFeedback={thumbnail ? undefined : conversation.feedback} composerProps={{ models, placeholder: "What would you like to build?" }} />
    {!thumbnail && <DemoPlayback label="conversation" replay={conversation.replay} paused={paused} setPaused={setPaused} running={submitting} />}
  </div>}>
    <ShaderCheck label="Response in progress" value={submitting} onChange={value => { if (value) conversation.send(draft.trim() || "Help me review a component."); else conversation.stop(); }} />
    <DemoButton onClick={conversation.example}>Add example reply</DemoButton>
    <DemoButton onClick={conversation.reset}>Clear conversation</DemoButton>
    <DemoButton onClick={conversation.replay}>Reset chat</DemoButton>
    <DemoNote>Send a message to see thinking followed by a local streamed reply. Replay runs the example conversation.</DemoNote>
  </AIWorkspace>;
}

function DiffDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"pending" | "accepted" | "rejected">("pending"), [long, setLong] = useState(false);
  const context = long ? "Keep navigation predictable, preserve useful keyboard controls, and give each component enough space to show its behavior. ".repeat(4) : "";
  return <AIWorkspace thumbnail={thumbnail} preview={<InlineDiff appearance={appearance} title="Make the action clearer" before={`${context}Click here to get started with the interface.`} after={`${context}Write a message to begin.`} status={status} onAccept={() => setStatus("accepted")} onReject={() => setStatus("rejected")} />}>
    <ShaderSelect label="Edit decision" value={status} options={["pending", "accepted", "rejected"]} onChange={setStatus} />
    <ShaderCheck label="Show long context" value={long} onChange={setLong} />
    <DemoButton onClick={() => setStatus("pending")}>Reset edit</DemoButton>
    <DemoNote>Accept and Reject update the local decision receipt. Your application applies the actual text change.</DemoNote>
  </AIWorkspace>;
}

function ApprovalDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"pending" | "approved" | "denied">("pending"), [risk, setRisk] = useState<"read" | "write" | "external">("read"), [waiting, setWaiting] = useState(!thumbnail), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timeline = useDemoTimeline(root, waiting && !thumbnail && !paused, 1800, () => {}, () => setWaiting(false));
  const replay = () => { timeline.restart(); setStatus("pending"); setWaiting(true); setPaused(false); };
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} data-ai-demo-scene="approval-card" data-motion-control={paused ? "paused" : undefined} className="ai-demo-sequence">
    <StreamingMessage role="user" content="Review the selected component." actions={false} appearance={appearance} />
    <ToolCallCard name="Review request" summary="The example needs access to the selected folder" status={waiting ? "running" : "success"} appearance={appearance} />
    <div className="ai-demo-approval-slot">{waiting ? <ThinkingIndicator label="Preparing an access request" appearance={appearance} active={!paused} /> : <ApprovalCard appearance={appearance} title="Read the selected folder?" description="Inspect filenames and source files for the component review." command="Read: components/ui and styles" risk={risk} status={status} onApprove={() => setStatus("approved")} onDeny={() => setStatus("denied")} />}</div>
    {!thumbnail && <DemoPlayback label="approval" replay={replay} paused={paused} setPaused={setPaused} running={waiting} />}
  </div>}>
    <ShaderSelect label="Decision" value={status} options={["pending", "approved", "denied"]} onChange={value => { setWaiting(false); setStatus(value); }} />
    <ShaderSelect label="Access scope" value={risk} options={["read", "write", "external"]} onChange={setRisk} />
    <DemoButton onClick={replay}>Reset decision</DemoButton>
    <DemoNote>A local request shows activity before asking for approval. Allow and Deny require your choice; no folder is read.</DemoNote>
  </AIWorkspace>;
}

function OrbDemo({ appearance, thumbnail = false }: DemoProps) {
  const [open, setOpen] = useState(false), [teaser, setTeaser] = useState(true), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null), conversation = useDemoConversation(root, open && !thumbnail && !paused, thumbnail);
  return <AIWorkspace thumbnail={thumbnail} className="ai-orb-demo" preview={<div ref={root} data-ai-demo-scene="chat-orb" data-motion-control={paused || conversation.paused ? "paused" : undefined} className="ai-demo-sequence"><div className="ai-orb-demo-stage"><ChatOrb appearance={appearance} title="Workspace helper" label="Open chat" teaser={teaser ? "Click me to chat" : ""} open={open} onOpenChange={setOpen} paused={paused || conversation.paused || thumbnail}><AIChat appearance={appearance} title="" messages={conversation.messages} value={conversation.draft} onValueChange={conversation.setDraft} onSubmit={conversation.send} submitting={conversation.submitting} onStop={conversation.stop} onRegenerate={thumbnail ? undefined : conversation.regenerate} onFeedback={thumbnail ? undefined : conversation.feedback} /></ChatOrb></div>
    {!thumbnail && <DemoPlayback label="orb conversation" replay={() => { setOpen(true); setPaused(false); conversation.replay(); }} paused={conversation.paused} setPaused={conversation.setPaused} running={conversation.submitting} />}
  </div>}>
    <ShaderCheck label="Open chat panel" value={open} onChange={setOpen} /><ShaderCheck label="Show teaser" value={teaser} onChange={setTeaser} /><ShaderCheck label="Pause orb motion" value={paused} onChange={setPaused} />
    <DemoNote>Open the chat and send a message for a local streamed reply. Closing the panel suspends its response.</DemoNote>
  </AIWorkspace>;
}

function PixelImageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"idle" | "generating" | "complete" | "error">(thumbnail ? "complete" : "generating"), [progress, setProgress] = useState(thumbnail ? 1 : 0), [columns, setColumns] = useState(DEFAULT_PIXEL_DENSITY), [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null), image = KEEPSAKE_PHOTOS[4], [readySrc, setReadySrc] = useState<string | null>(null);
  const timeline = useDemoTimeline(root, !thumbnail && status === "generating" && readySrc === image.src && !paused, 5000, setProgress, () => setStatus("complete"));
  const replay = () => { timeline.restart(); setProgress(0); setStatus("generating"); setPaused(false); };
  return <AIWorkspace thumbnail={thumbnail} className="ai-image-demo" preview={<div ref={root} data-ai-demo-scene="pixel-image-generation" data-motion-control={paused ? "paused" : undefined} className="ai-image-thread"><StreamingMessage role="user" content="A forest study in soft afternoon light." appearance={appearance} actions={false} /><PixelImageGeneration appearance={appearance} src={status === "idle" ? undefined : image.src} alt={image.alt} label="Forest study" aspectRatio="2 / 3" status={status} progress={progress} columns={columns} paused={paused || thumbnail} onReady={setReadySrc} onError={() => { setReadySrc(null); setStatus("error"); }} onRetry={thumbnail ? undefined : replay} />{!thumbnail && <DemoPlayback label="pixel reveal" replay={replay} paused={paused} setPaused={setPaused} running={status === "generating"} />}</div>}>
    <ShaderSelect label="Image state" value={status} options={["idle", "generating", "complete", "error"]} onChange={value => { if (value === "idle") setReadySrc(null); if (value === "generating") replay(); else setStatus(value); }} />
    <ShaderRange label="Reveal progress" value={progress} onChange={value => {
      timeline.seek(value);
      setProgress(value);
      if (status !== "generating" && value < 1) setPaused(true);
      setStatus(value === 1 ? "complete" : "generating");
    }} />
    <ShaderRange label="Pixel density" value={columns} min={8} max={32} step={1} onChange={setColumns} />
    <DemoButton onClick={() => { setStatus("complete"); setProgress(1); }}>Reveal full image</DemoButton>
    <DemoNote>Pixels appear across the photo in a fresh random order on each replay. <a href="/photos/keepsakes/NOTICE.md">Photo credits</a>.</DemoNote>
  </AIWorkspace>;
}
