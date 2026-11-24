"use client";

import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import type { Appearance } from "../ui/appearance";
import { AIIcon, useAIActivity } from "../ui/ai-shared";
import { AIPromptComposer, type AIAttachment } from "../ui/ai-prompt-composer";
import { StreamingMessage } from "../ui/streaming-message";
import { ToolCallCard, type ToolCallStatus } from "../ui/tool-call-card";
import { ThinkingIndicator } from "../ui/thinking-indicator";
import { ReasoningTrace, type ReasoningStep } from "../ui/reasoning-trace";
import { AgentPlan, type AgentPlanStep } from "../ui/agent-plan";
import { ImageGeneration, type ImageGenerationStatus } from "../ui/image-generation";
import { InlineDiff } from "../ui/inline-diff";
import { ApprovalCard } from "../ui/approval-card";
import { AIChat, type AIChatMessage } from "../ui/ai-chat";
import { ChatOrb } from "../ui/chat-orb";
import { PixelImageGeneration } from "../ui/pixel-image-generation";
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

export function AIDemo({ slug, appearance, thumbnail = false }: { slug: string } & DemoProps) {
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

/** A fixed local example, started explicitly, with no provider request. */
export function StreamingMessageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [stream, dispatch] = useReducer(streamReducer, { position: 0, mode: "idle" }), [format, setFormat] = useState<"markdown" | "plain">("markdown");
  const [feedback, setFeedback] = useState<"good" | "bad" | undefined>(), root = useRef<HTMLDivElement>(null);
  const motion = useAIActivity(root, stream.mode === "streaming");
  useEffect(() => {
    if (stream.mode !== "streaming" || thumbnail || motion === "paused") return;
    if (motion === "reduced") { const timer = window.setTimeout(() => dispatch("finish"), 0); return () => window.clearTimeout(timer); }
    const timer = window.setInterval(() => dispatch("tick"), 80);
    return () => window.clearInterval(timer);
  }, [stream.mode, thumbnail, motion]);
  const content = thumbnail || stream.mode === "idle" ? response : words.slice(0, stream.position).join("");
  const label = stream.mode === "streaming" ? "Responding" : stream.mode === "stopped" ? "Response stopped" : stream.mode === "complete" ? "Response complete" : "Ready to preview";
  return <AIWorkspace thumbnail={thumbnail} preview={<div ref={root} className="ai-stream-demo"><StreamingMessage appearance={appearance} content={content} format={format} status={stream.mode === "streaming" ? "streaming" : stream.mode === "stopped" ? "stopped" : "complete"} statusLabel={thumbnail ? "" : label} onRegenerate={thumbnail ? undefined : () => dispatch("start")} feedback={feedback} onFeedback={thumbnail ? undefined : setFeedback} /></div>}>
    <ShaderSelect label="Message format" value={format} options={["markdown", "plain"]} onChange={setFormat} />
    <DemoButton onClick={() => dispatch("start")} disabled={stream.mode === "streaming"}>Start response</DemoButton>
    <DemoButton onClick={() => dispatch("stop")} disabled={stream.mode !== "streaming"}>Stop response</DemoButton>
    <DemoButton onClick={() => dispatch("reset")} disabled={stream.mode === "idle"}>Reset response</DemoButton>
    <DemoNote>This local preview reveals a fixed example. Its timer pauses offscreen and completes immediately with reduced motion.</DemoNote>
  </AIWorkspace>;
}

function ComposerDemo({ appearance, thumbnail = false }: DemoProps) {
  const [draft, setDraft] = useState(""), [model, setModel] = useState("standard"), [submitting, setSubmitting] = useState(false), [error, setError] = useState(false), [sent, setSent] = useState("");
  const [attachments, setAttachments] = useState<AIAttachment[]>([]), sequence = useRef(0);
  const preview = <div><AIPromptComposer appearance={appearance} value={draft} onValueChange={setDraft} onSubmit={text => { setSent(text); setDraft(""); setAttachments([]); setSubmitting(true); }} placeholder="What would you like to build?" models={models} model={model} onModelChange={setModel} attachments={attachments} onFilesSelected={thumbnail ? undefined : files => setAttachments(current => [...current, ...files.map(file => ({ id: String(++sequence.current), name: file.name, detail: `${Math.max(1, Math.ceil(file.size / 1024))} KB` }))])} onRemoveAttachment={id => setAttachments(current => current.filter(file => file.id !== id))} submitting={submitting} onStop={() => { setSubmitting(false); setSent("Response stopped in this preview."); }} error={error ? "The example request failed. Edit the draft and try again." : undefined} />
    {!thumbnail && <p className="ai-demo-feedback" role="status">{sent ? sent === "Response stopped in this preview." ? sent : `Draft received locally: ${sent}` : "Enter sends. Shift+Enter adds a line."}</p>}</div>;
  return <AIWorkspace thumbnail={thumbnail} preview={preview}>
    <ShaderSelect label="Selected model" value={model} options={["standard", "detail"]} onChange={setModel} />
    <ShaderCheck label="Response in progress" value={submitting} onChange={setSubmitting} />
    <ShaderCheck label="Show request error" value={error} onChange={setError} />
    <DemoButton onClick={() => { setDraft(""); setSent(""); setAttachments([]); setSubmitting(false); setError(false); }}>Reset composer</DemoButton>
    <DemoNote>Local draft and file selection only. Model names are illustrative. Your application supplies the transport.</DemoNote>
  </AIWorkspace>;
}

function ToolCallDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<ToolCallStatus>("success"), [open, setOpen] = useState(false);
  return <AIWorkspace thumbnail={thumbnail} preview={<ToolCallCard appearance={appearance} name="Search component files" status={status} summary={status === "success" ? "Found three matching files" : "Look for theme definitions"} input={{ query: "theme tokens", directory: "styles" }} output={status === "success" ? { files: ["tokens.css", "appearances.css", "library-base.css"] } : undefined} durationMs={status === "success" ? 1240 : undefined} open={open} onOpenChange={setOpen} error={status === "error" ? "The source is unavailable. Try the example again." : undefined} actions={status === "error" ? <button className="ai-text-button" onClick={() => setStatus("running")}>Retry search</button> : undefined} />}>
    <ShaderSelect label="Tool state" value={status} options={["pending", "running", "success", "error"]} onChange={setStatus} />
    <ShaderCheck label="Show tool details" value={open} onChange={setOpen} />
    <DemoNote>Choose a state to inspect the same local tool receipt. No file search runs in this preview.</DemoNote>
  </AIWorkspace>;
}

function ThinkingDemo({ appearance, thumbnail = false }: DemoProps) {
  const [active, setActive] = useState(true);
  return <AIWorkspace thumbnail={thumbnail} preview={<div className="ai-thinking-preview"><ThinkingIndicator appearance={appearance} active={active && !thumbnail} label={active ? "Preparing the response" : "Thinking paused"} /></div>}>
    <ShaderCheck label="Animate indicator" value={active} onChange={setActive} /><DemoNote>A small CSS activity matrix, with no animation frame loop.</DemoNote>
  </AIWorkspace>;
}

function ReasoningDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"running" | "complete" | "error">(thumbnail ? "complete" : "running"), [open, setOpen] = useState(false);
  const steps: ReasoningStep[] = sampleSteps.map((step, index) => ({ ...step, status: status === "complete" ? "complete" : status === "error" && index === 1 ? "error" : index === 0 ? "complete" : index === 1 ? "running" : "pending" }));
  return <AIWorkspace thumbnail={thumbnail} preview={<ReasoningTrace appearance={appearance} steps={steps} status={status} label="Reviewing the component" summary="Component review complete" open={open} onOpenChange={setOpen} />}>
    <ShaderSelect label="Trace state" value={status} options={["running", "complete", "error"]} onChange={setStatus} />
    <ShaderCheck label="Show task steps" value={open} onChange={setOpen} />
    <DemoNote>Example task summaries supplied by the application. This component displays activity you choose to share.</DemoNote>
  </AIWorkspace>;
}

function ImageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<ImageGenerationStatus>(thumbnail ? "complete" : "generating"), [progress, setProgress] = useState(.56), [photo, setPhoto] = useState(0);
  const image = KEEPSAKE_PHOTOS[photo];
  const download = () => { const link = document.createElement("a"); link.href = image.src; link.download = `weakui-example-${image.id}.jpg`; link.click(); };
  return <AIWorkspace thumbnail={thumbnail} className="ai-image-demo" preview={<div className="ai-image-thread"><StreamingMessage role="user" content="A landscape study at dusk." appearance={appearance} actions={false} /><ImageGeneration appearance={appearance} src={status === "idle" ? undefined : image.src} alt={image.alt} label="Landscape study" aspectRatio="2 / 3" status={status} progress={progress} onCancel={thumbnail ? undefined : () => setStatus("cancelled")} onRegenerate={thumbnail ? undefined : () => { setStatus("generating"); setProgress(0); setPhoto(current => (current + 1) % 3); }} onDownload={thumbnail ? undefined : download} /></div>}>
    <ShaderSelect label="Image state" value={status} options={["idle", "generating", "complete", "error", "cancelled"]} onChange={setStatus} />
    <ShaderRange label="Generation progress" value={progress} onChange={setProgress} />
    <DemoButton onClick={() => { setStatus("complete"); setProgress(1); }}>Show completed image</DemoButton>
    <DemoNote>This is a local image-state demonstration using a licensed photo. Connect your own provider for generation. <a href="/photos/keepsakes/NOTICE.md">Photo credits</a>.</DemoNote>
  </AIWorkspace>;
}

function PlanDemo({ appearance, thumbnail = false }: DemoProps) {
  const [steps, setSteps] = useState(sampleSteps), [running, setRunning] = useState(false), [open, setOpen] = useState(true);
  return <AIWorkspace thumbnail={thumbnail} preview={<AgentPlan appearance={appearance} title="A focused component review" steps={steps} open={open} onOpenChange={setOpen} running={running} onStepChange={thumbnail ? undefined : (id, complete) => setSteps(current => current.map(step => step.id === id ? { ...step, status: complete ? "complete" : "pending" } : step))} onRun={thumbnail ? undefined : () => setRunning(true)} onStop={thumbnail ? undefined : () => setRunning(false)} />}>
    <ShaderCheck label="Plan running" value={running} onChange={setRunning} /><ShaderCheck label="Show plan steps" value={open} onChange={setOpen} />
    <DemoButton onClick={() => { setSteps(current => current.map(step => ({ ...step, status: "complete" }))); setRunning(false); }}>Mark example complete</DemoButton>
    <DemoButton onClick={() => { setSteps(sampleSteps); setRunning(false); }}>Reset plan</DemoButton>
    <DemoNote>Step selection and execution state belong to this preview. Running the example does not execute external work.</DemoNote>
  </AIWorkspace>;
}

const initialMessages: AIChatMessage[] = [{ id: "question", role: "user", content: "Help me review a component." }, { id: "answer", role: "assistant", content: "Start with its public API, then check the layout and keyboard controls." }];
export function AIChatDemo({ appearance, thumbnail = false }: DemoProps) {
  const [draft, setDraft] = useState(""), [messages, setMessages] = useState<AIChatMessage[]>(thumbnail ? initialMessages : []), [submitting, setSubmitting] = useState(false), sequence = useRef(0);
  const reset = () => { setMessages([]); setDraft(""); setSubmitting(false); };
  const preview = <AIChat appearance={appearance} title="New chat" subtitle="Local example conversation" headerActions={<button className="ai-icon-button" type="button" aria-label="Start new conversation" title="Start new conversation" onClick={reset}><AIIcon name="refresh" /></button>} messages={messages} value={draft} onValueChange={setDraft} onSubmit={text => { setMessages(current => [...current, { id: `message-${++sequence.current}`, role: "user", content: text }]); setDraft(""); setSubmitting(true); }} submitting={submitting} onStop={() => setSubmitting(false)} composerProps={{ models, placeholder: "What would you like to build?" }} />;
  return <AIWorkspace thumbnail={thumbnail} className="ai-conversation-demo" preview={preview}>
    <ShaderCheck label="Response in progress" value={submitting} onChange={setSubmitting} />
    <DemoButton onClick={() => { setMessages(current => [...current, { id: `example-${++sequence.current}`, role: "assistant", content: response }]); setSubmitting(false); }}>Add example reply</DemoButton>
    <DemoButton onClick={() => { setMessages([]); setDraft(""); setSubmitting(false); }}>Clear conversation</DemoButton>
    <DemoButton onClick={() => { setMessages(initialMessages); setDraft(""); setSubmitting(false); }}>Reset chat</DemoButton>
    <DemoNote>Messages are kept locally. Send a draft, then add the fixed example reply to inspect a full conversation.</DemoNote>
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
  const [status, setStatus] = useState<"pending" | "approved" | "denied">("pending"), [risk, setRisk] = useState<"read" | "write" | "external">("read");
  return <AIWorkspace thumbnail={thumbnail} preview={<ApprovalCard appearance={appearance} title="Read the selected folder?" description="Inspect filenames and source files for the component review." command="Read: components/ui and styles" risk={risk} status={status} onApprove={() => setStatus("approved")} onDeny={() => setStatus("denied")} />}>
    <ShaderSelect label="Access scope" value={risk} options={["read", "write", "external"]} onChange={setRisk} />
    <ShaderSelect label="Approval decision" value={status} options={["pending", "approved", "denied"]} onChange={setStatus} />
    <DemoButton onClick={() => setStatus("pending")}>Reset decision</DemoButton>
    <DemoNote>A local permission example. The preview records your choice and performs no filesystem or external action.</DemoNote>
  </AIWorkspace>;
}

function OrbDemo({ appearance, thumbnail = false }: DemoProps) {
  const [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [teaser, setTeaser] = useState(true), [draft, setDraft] = useState(""), [messages, setMessages] = useState(initialMessages);
  return <AIWorkspace thumbnail={thumbnail} className="ai-orb-demo" preview={<div className="ai-orb-demo-stage"><ChatOrb appearance={appearance} title="Workspace helper" label="Open chat" teaser={teaser ? "Need a hand?" : undefined} open={open} onOpenChange={setOpen} paused={paused || thumbnail}><AIChat appearance={appearance} title="" messages={messages} value={draft} onValueChange={setDraft} onSubmit={text => { setMessages(current => [...current, { id: String(current.length), role: "user", content: text }]); setDraft(""); }} /></ChatOrb></div>}>
    <ShaderCheck label="Open chat panel" value={open} onChange={setOpen} /><ShaderCheck label="Show teaser" value={teaser} onChange={setTeaser} /><ShaderCheck label="Pause orb motion" value={paused} onChange={setPaused} />
    <DemoNote>The eye-bearing launcher opens a real chat panel. This example keeps messages in the browser.</DemoNote>
  </AIWorkspace>;
}

function PixelImageDemo({ appearance, thumbnail = false }: DemoProps) {
  const [status, setStatus] = useState<"idle" | "generating" | "complete" | "error">("generating"), [progress, setProgress] = useState(.65), [columns, setColumns] = useState(20);
  const image = KEEPSAKE_PHOTOS[4];
  return <AIWorkspace thumbnail={thumbnail} className="ai-image-demo" preview={<div className="ai-image-thread"><StreamingMessage role="user" content="A forest study in soft afternoon light." appearance={appearance} actions={false} /><PixelImageGeneration appearance={appearance} src={image.src} alt={image.alt} label="Forest study" aspectRatio="2 / 3" status={status} progress={progress} columns={columns} paused={thumbnail} onRetry={thumbnail ? undefined : () => { setStatus("generating"); setProgress(0); }} /></div>}>
    <ShaderSelect label="Image state" value={status} options={["idle", "generating", "complete", "error"]} onChange={setStatus} />
    <ShaderRange label="Reveal progress" value={progress} onChange={setProgress} />
    <ShaderRange label="Pixel columns" value={columns} min={8} max={40} step={1} onChange={setColumns} />
    <DemoButton onClick={() => { setStatus("complete"); setProgress(1); }}>Reveal full image</DemoButton>
    <DemoNote>Reveal a licensed local photo with explicit progress. This preview does not contact an image provider. <a href="/photos/keepsakes/NOTICE.md">Photo credits</a>.</DemoNote>
  </AIWorkspace>;
}
