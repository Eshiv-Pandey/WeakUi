import type { ComponentDefinition, PropDoc } from "./components";

const prop = (name: string, type: string, defaultValue: string, description: string): PropDoc => ({ name, type, defaultValue, description });
const stateImport = 'import { useState } from "react";';
const disclosure = prop("open / defaultOpen / onOpenChange", "boolean / boolean / (open: boolean) => void", "Uncontrolled", "Choose caller-owned disclosure or an initial open state.");
const AI_CATEGORY = "AI & chat" as const;

/** Original components with caller-owned provider state and portable source. */
export const AI_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "thinking-states", name: "ThinkingStates", displayName: "Thinking States", category: AI_CATEGORY, customizerPreview: true,
    description: "36 animated dot-matrix thinking patterns, from orbit and ripple to waveform, radar and gathering lights.",
    file: "components/ui/thinking-states.tsx", usage: '<ThinkingStates pattern="orbit" label="Considering your request" color="#5889d4" size={64} />',
    props: [
      prop("pattern", "ThinkingPattern", '"orbit"', "Choose any of the 36 exported THINKING_PATTERNS. Invalid runtime patterns use orbit."),
      prop("label / showLabel / announce", "string / boolean / boolean", '"Thinking" / true / true', "Visible label and polite status announcement. Set announce=false for decorative repeated samples."),
      prop("color / size / speed", "string / number / number", "Accent / 64 / 1", "Hexadecimal foreground, 24-256px size and motion speed from 0.1 to 3."),
      prop("active", "boolean", "true", "Pause native SVG animation. Offscreen, hidden-page, reduced-motion and playground pause preferences also apply."),
    ],
    keyboard: "Adds no focus stop. The label remains readable when motion is paused or reduced. The demo's native buttons and select switch patterns.",
    notes: ["Original light-field geometry informed by the supplied public thinking-state video. No external animation code, video or assets are included. The existing ThinkingIndicator and its props remain available.", "A bounded 8 by 8 SVG uses native animation, with no JavaScript animation frame loop or runtime dependency. Each instance pauses when hidden or offscreen; reduced motion keeps a still pattern."],
  },
  {
    slug: "thinking-indicator", name: "ThinkingIndicator", displayName: "Thinking Loader", category: AI_CATEGORY,
    description: "A quiet thinking loader with a small, animated dot matrix.",
    props: [
      prop("label", "string", "Thinking", "The activity label beside the decorative matrix."),
      prop("active / announce", "boolean", "true", "Control motion and polite status announcements independently."),
    ],
    keyboard: "Adds no focus stop. Animation pauses offscreen, in hidden documents and when its preview is paused. Reduced motion shows static dots.",
    usage: '<ThinkingIndicator label="Preparing the response" />', file: "components/ui/thinking-indicator.tsx", customizerPreview: true,
  },
  {
    slug: "ai-prompt-composer", name: "AIPromptComposer", displayName: "AI Prompt Composer", category: AI_CATEGORY,
    description: "A growing prompt composer with attachments, model selection and send or stop controls.",
    props: [
      prop("value / onValueChange / onSubmit", "string / callbacks", "Required", "The caller owns the exact draft and receives the draft plus selected model."),
      prop("models / model / onModelChange", "AIModel[] / string / callback", "[] / Uncontrolled", "Use available model choices, with optional caller-owned selection."),
      prop("attachments / onFilesSelected / onRemoveAttachment", "AIAttachment[] / callbacks", "[]", "Receive local file selections and removal requests. The component performs no upload."),
      prop("submitting / onStop / disabled / error", "boolean / callback / boolean / string", "false", "Expose provider state, cancellation, disabled behavior and errors."),
      prop("onVoiceInput / toolbar / textareaProps", "callback / ReactNode / native props", "Not set", "Optional voice capture trigger, tools and native writing constraints."),
    ],
    keyboard: "Enter submits. Shift+Enter adds a line. IME composition and caller keyboard overrides are preserved. Tab reaches attachments, model selection and send or stop.",
    usageImports: [stateImport], usageSetup: 'const [draft, setDraft] = useState("");\nconst [sent, setSent] = useState("");',
    usage: '<><AIPromptComposer value={draft} onValueChange={setDraft} onSubmit={(text) => { setSent(text); setDraft(""); }} models={[{ value: "local", label: "Local model" }]} /><p role="status">{sent ? "Draft received by your application." : "Write a message."}</p></>',
    file: "components/ui/ai-prompt-composer.tsx", customizerPreview: true,
  },
  {
    slug: "streaming-message", name: "StreamingMessage", displayName: "Streaming Message", category: AI_CATEGORY,
    description: "Readable streamed answers with stable Markdown and compact response actions.",
    props: [
      prop("content / role / author", "string / assistant | user / string", "Required / assistant", "Render caller-provided content with message identity."),
      prop("status / statusLabel / format", "streaming | complete | stopped | error / string / markdown | plain", "complete / Automatic / markdown", "Keep the same safe text renderer through streaming and completion. Announce status without announcing every token."),
      prop("onRegenerate / onCopy / onFeedback / feedback", "callbacks / good | bad", "Not set", "Copy exact text, request another response and fill the feedback icons with color. Feedback is local unless supplied by the caller."),
      prop("timestamp / sources / actions", "ReactNode / ReactNode / boolean", "Not set / Not set / true", "Optional metadata, sources and the response action row."),
    ],
    keyboard: "Tab reaches response actions and safe Markdown links. Growing text stays outside live announcements. Streaming and completed text use the same renderer, with a writing dot that never changes line wrapping.",
    usage: '<StreamingMessage content="Keep the primary action visible and give it a clear label." onRegenerate={() => console.log("Request another response")} />',
    file: "components/ui/streaming-message.tsx", customizerPreview: true,
  },
  {
    slug: "reasoning-trace", name: "ReasoningTrace", displayName: "Reasoning Trace", category: AI_CATEGORY,
    description: "A collapsible trace of task steps and caller-provided activity summaries.",
    props: [
      prop("steps", "ReasoningStep[] | string[]", "Required", "Explicit summaries and pending, running, complete or error states from your application."),
      prop("label / summary / status", "string / string / running | complete | error", "Working through the task", "A concise in-progress label and completion summary."), disclosure,
    ],
    keyboard: "Enter or Space toggles the trace. Collapsed steps leave the focus order. The component displays supplied summaries and does not infer private model reasoning.",
    usage: '<ReasoningTrace status="complete" summary="Sources checked" steps={[{ id: "read", title: "Read the selected sources", status: "complete" }, { id: "compare", title: "Compare the available options", status: "complete" }]} />',
    file: "components/ui/reasoning-trace.tsx", customizerPreview: true,
  },
  {
    slug: "image-generation", name: "ImageGeneration", displayName: "Image Generation", category: AI_CATEGORY,
    description: "An image result that resolves from a coarse preview, with progress and recovery actions.",
    props: [
      prop("src / alt / prompt / label", "string", "Not set / Generated image / Not set / Image", "The provider image, accessible alternative and result context."),
      prop("status / progress / error", "idle | generating | complete | error | cancelled / number / string", "idle / Not set", "Caller-owned generation state and optional progress from 0 to 1."),
      prop("onCancel / onDownload / onRegenerate", "callbacks", "Not set", "Application-owned cancel, download and generation requests."),
      prop("onReady / onLoad / onError", "callbacks", "Not set", "onReady receives the source once the image is loaded, including cached images. Native load and error callbacks support recovery."),
      prop("aspectRatio", "string", "4 / 3", "The CSS aspect ratio of the image stage."),
    ],
    keyboard: "Tab reaches available actions. Downloads require a completed and loaded result. The preview waits for its image; broken sources expose an error and reduced motion removes blur transitions.",
    usage: '<ImageGeneration status="idle" prompt="A mountain lake at dawn" onRegenerate={() => console.log("Start your image request")} />',
    file: "components/ui/image-generation.tsx", customizerPreview: true,
  },
  {
    slug: "tool-call-card", name: "ToolCallCard", displayName: "Tool Call Card", category: AI_CATEGORY,
    description: "A compact tool receipt with readable input, output and execution state.",
    props: [
      prop("name / status", "string / pending | running | success | error", "Required", "The tool identity and actual caller-owned execution state."),
      prop("input / output", "unknown", "Not set", "Escaped text or JSON, preserving shared objects and marking circular references."),
      prop("summary / durationMs / error", "string / number / string", "Not set", "Result summary, measured duration and recovery text."),
      prop("actions / children", "ReactNode", "Not set", "Application-owned recovery controls or a custom output renderer."), disclosure,
    ],
    keyboard: "Enter or Space toggles tool details. Collapsed code leaves the focus order. Input and output regions are named, and state changes announce independently.",
    usage: '<ToolCallCard name="Search files" status="success" summary="Found two references" input={{ query: "theme" }} output={{ files: ["tokens.css", "theme.ts"] }} durationMs={240} defaultOpen />',
    file: "components/ui/tool-call-card.tsx", customizerPreview: true,
  },
  {
    slug: "agent-plan", name: "AgentPlan", displayName: "Agent Plan", category: AI_CATEGORY,
    description: "A task plan with explicit steps, completion counts and run or stop actions.",
    props: [
      prop("title / steps", "string / AgentPlanStep[]", "A plan before we begin / Required", "Caller-provided step titles, detail and execution status."),
      prop("onStepChange", "(id: string, complete: boolean) => void", "Not set", "Editable completion requests. Steps remain controlled."),
      prop("running / onRun / onStop", "boolean / callbacks", "false", "Application-owned execution and cancellation."), disclosure,
    ],
    keyboard: "Enter or Space toggles the plan. Tab reaches enabled step checkboxes and run or stop. Completion counts reflect supplied step states.",
    usageImports: [stateImport, 'import type { AgentPlanStep } from "./components/ui/agent-plan";'],
    usageSetup: 'const [steps, setSteps] = useState<AgentPlanStep[]>([{ id: "review", title: "Review the sources", status: "pending" }, { id: "test", title: "Check keyboard access", status: "pending" }]);',
    usage: '<AgentPlan steps={steps} onStepChange={(id, complete) => setSteps(current => current.map(step => step.id === id ? { ...step, status: complete ? "complete" : "pending" } : step))} />',
    file: "components/ui/agent-plan.tsx", customizerPreview: true,
  },
  {
    slug: "ai-chat", name: "AIChat", displayName: "AI Chat", category: AI_CATEGORY,
    description: "A complete conversation surface with streamed messages and a growing composer.",
    props: [
      prop("messages", "AIChatMessage[]", "Required", "Caller-owned history with stable IDs and StreamingMessage properties."),
      prop("value / onValueChange / onSubmit", "string / callbacks", "Required", "Controlled writing and a transport callback."),
      prop("title / subtitle / emptyState / headerActions", "string / ReactNode", "Workspace assistant", "Conversation identity, empty content and header tools. Pass an empty title to compose inside a panel that already supplies a heading."),
      prop("submitting / onStop / composerProps", "boolean / callback / AIPromptComposer props", "false / Not set", "Provider state, cancellation and optional composer settings."),
      prop("onRegenerate / onFeedback", "(messageId) => void / (messageId, good | bad) => void", "Not set", "Shared response actions receive the stable message ID. Per-message callbacks take precedence; feedback can also stay local."),
    ],
    keyboard: "Tab reaches the scrollable history and composer. History follows new content while near its bottom and preserves position when the visitor scrolls back.",
    usageImports: [stateImport, 'import type { AIChatMessage } from "./components/ui/ai-chat";'],
    usageSetup: 'const [draft, setDraft] = useState("");\nconst [messages, setMessages] = useState<AIChatMessage[]>([]);',
    usage: '<AIChat title="Your assistant" messages={messages} value={draft} onValueChange={setDraft} onSubmit={(text) => { setMessages(current => [...current, { id: crypto.randomUUID(), role: "user", content: text }]); setDraft(""); }} />',
    file: "components/ui/ai-chat.tsx", customizerPreview: true,
  },
  {
    slug: "inline-diff", name: "InlineDiff", displayName: "Inline Diff", category: AI_CATEGORY,
    description: "A precise text edit with added and removed words, collapsible context and explicit decisions.",
    props: [
      prop("before / after / title", "string", "Required / Required / Suggested edit", "Exact original and replacement text, preserving whitespace and Unicode."),
      prop("status / onAccept / onReject / disabled", "pending | accepted | rejected / callbacks / boolean", "pending / Not set / false", "Caller-owned review decisions. Buttons never apply edits automatically."),
      prop("contextLength", "number", "160", "Characters shown around long unchanged regions. The LCS comparison uses bounded memory."),
    ],
    keyboard: "Tab reaches full-context, reject and accept controls. Added text is underlined and removed text is struck through, so color is supplementary.",
    usageImports: [stateImport], usageSetup: 'const [decision, setDecision] = useState<"pending" | "accepted" | "rejected">("pending");',
    usage: '<InlineDiff before="Send your request to get started." after="Write a message to begin." status={decision} onAccept={() => setDecision("accepted")} onReject={() => setDecision("rejected")} />',
    file: "components/ui/inline-diff.tsx", customizerPreview: true,
  },
  {
    slug: "approval-card", name: "ApprovalCard", displayName: "Approval Card", category: AI_CATEGORY,
    description: "An explicit permission request with action context and a compact decision receipt.",
    props: [
      prop("title / description / command / risk", "string / ReactNode / string / read | write | external", "Required / Not set / write", "Explain the requested action and its access scope."),
      prop("status / onApprove / onDeny / disabled", "pending | approved | denied / callbacks / boolean", "pending / Not set / false", "The application owns the authorization decision and resulting operation."),
      prop("approveLabel / denyLabel", "string", "Allow / Deny", "Clear action-specific decision labels."),
    ],
    keyboard: "Tab reaches Deny and Allow. The preview shows activity before the request. Approval and denial always require explicit input. Outcome changes use a polite status receipt.",
    usageImports: [stateImport], usageSetup: 'const [decision, setDecision] = useState<"pending" | "approved" | "denied">("pending");',
    usage: '<ApprovalCard title="Read the selected folder?" description="Inspect filenames and source files." risk="read" status={decision} onApprove={() => setDecision("approved")} onDeny={() => setDecision("denied")} />',
    file: "components/ui/approval-card.tsx", customizerPreview: true,
  },
  {
    slug: "chat-orb", name: "ChatOrb", displayName: "Chat Orb", category: AI_CATEGORY,
    description: "An expressive eye-bearing chat launcher that opens your conversation panel.",
    props: [
      prop("children / title / label / teaser", "ReactNode / string", "Caller panel / Chat / Open chat / Click me to chat", "Provide the actual chat content and clickable invitation. An empty teaser hides the invitation."),
      prop("open / defaultOpen / onOpenChange", "boolean / boolean / callback", "Uncontrolled", "Caller-owned or local panel disclosure."),
      prop("size / paused / disabled", "number / boolean", "64 / false", "Launcher size, explicit motion pause and disabled access."),
    ],
    keyboard: "Enter or Space opens the panel. Escape closes it and returns focus to the launcher. Reduced motion and preview pause suspend gaze and blinking.",
    usage: '<ChatOrb title="Project assistant" teaser="Click me to chat"><p>Place your chat conversation here.</p></ChatOrb>',
    file: "components/ui/chat-orb.tsx", customizerPreview: true,
  },
  {
    slug: "pixel-image-generation", name: "PixelImageGeneration", displayName: "Pixel Image Generation", category: AI_CATEGORY,
    description: "An image preview that reveals individual pixels in a scattered order as generation progresses.",
    props: [
      prop("src / alt / label", "string", "Required alt", "The result image, meaningful alternative and preview title."),
      prop("status / progress / error / onRetry", "idle | generating | complete | error / number / string / callback", "idle / 0", "Actual application state and normalized progress from 0 to 1."),
      prop("columns / aspectRatio / paused", "number / string / boolean", "14 / 1 / 1 / false", "Pixel density from 8 to 32, frame proportion and explicit motion pause. Default reveal pixels are about 1.4 CSS pixels wide. Higher density makes them finer."),
      prop("onReady / onLoad / onError", "callbacks", "Not set", "onReady receives the loaded source once, including cached images, so playback can wait for readiness. Native events support recovery."),
    ],
    keyboard: "Tab reaches retry when available. Broken sources expose a readable error. Pixel reveal uses the supplied progress and does not invent a generation request.",
    usage: '<PixelImageGeneration alt="Your generated landscape" status="idle" label="Landscape" />',
    file: "components/ui/pixel-image-generation.tsx", customizerPreview: true,
  },
];
