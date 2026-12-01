import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APPEARANCE_VALUES } from "../../src/components/ui/appearance";
import { AIPromptComposer } from "../../src/components/ui/ai-prompt-composer";
import { StreamingMessage } from "../../src/components/ui/streaming-message";
import { splitStreamingBlocks } from "../../src/components/ui/streaming-blocks";
import { ThinkingIndicator } from "../../src/components/ui/thinking-indicator";
import { ToolCallCard, formatToolValue } from "../../src/components/ui/tool-call-card";
import { ReasoningTrace } from "../../src/components/ui/reasoning-trace";
import { AgentPlan } from "../../src/components/ui/agent-plan";
import { ApprovalCard } from "../../src/components/ui/approval-card";
import { ImageGeneration } from "../../src/components/ui/image-generation";
import { InlineDiff } from "../../src/components/ui/inline-diff";
import { createAIDiff } from "../../src/components/ui/ai-diff";
import { AIChat } from "../../src/components/ui/ai-chat";
import { aiTestBrowser } from "../support/ai-browser";

let browser: ReturnType<typeof aiTestBrowser>;
beforeEach(() => { browser = aiTestBrowser(); });
afterEach(() => { cleanup(); browser.restore(); vi.restoreAllMocks(); });

describe("AI prompt composer", () => {
  it("honors native required validation for both Enter and the submit button", async () => {
    const submit = vi.fn(), view = render(<AIPromptComposer value="" onValueChange={vi.fn()} onSubmit={submit} attachments={[{ id: "one", name: "notes.txt" }]} textareaProps={{ required: true }} />);
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    await userEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(submit).not.toHaveBeenCalled();
    view.rerender(<AIPromptComposer value="Valid text" onValueChange={vi.fn()} onSubmit={submit} textareaProps={{ required: true }} />);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(submit).toHaveBeenCalledWith("Valid text", undefined);
  });
  it("submits exact caller text and retains controlled ownership", async () => {
    const user = userEvent.setup(), submit = vi.fn();
    function Example() { const [draft, setDraft] = useState(""); return <AIPromptComposer value={draft} onValueChange={setDraft} onSubmit={submit} />; }
    render(<Example />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await user.type(input, "  Exact text  ");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(submit).toHaveBeenCalledWith("  Exact text  ", undefined);
    expect(input).toHaveValue("  Exact text  ");
  });

  it("preserves IME, Shift+Enter and caller keyboard overrides", () => {
    const submit = vi.fn(), change = vi.fn();
    const view = render(<AIPromptComposer value="Draft" onValueChange={change} onSubmit={submit} />);
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(submit).not.toHaveBeenCalled();
    view.rerender(<AIPromptComposer value="Draft" onValueChange={change} onSubmit={submit} textareaProps={{ onKeyDown: event => event.preventDefault() }} />);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(submit).not.toHaveBeenCalled();
    view.rerender(<AIPromptComposer value="Draft" onValueChange={change} onSubmit={submit} />);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(submit).toHaveBeenCalledWith("Draft", undefined);
  });

  it("blocks empty, disabled, read-only, unavailable-model and busy sends", async () => {
    const user = userEvent.setup(), submit = vi.fn(), stop = vi.fn(), change = vi.fn();
    const view = render(<AIPromptComposer value={" \n "} onValueChange={change} onSubmit={submit} />);
    fireEvent.submit(screen.getByRole("form"));
    view.rerender(<AIPromptComposer value="Draft" disabled onValueChange={change} onSubmit={submit} />);
    fireEvent.submit(screen.getByRole("form"));
    expect(screen.getByRole("textbox")).toBeDisabled();
    view.rerender(<AIPromptComposer value="Draft" onValueChange={change} onSubmit={submit} textareaProps={{ readOnly: true }} />);
    fireEvent.submit(screen.getByRole("form"));
    view.rerender(<AIPromptComposer value="Draft" onValueChange={change} onSubmit={submit} models={[{ value: "closed", label: "Closed", disabled: true }]} />);
    fireEvent.submit(screen.getByRole("form"));
    view.rerender(<AIPromptComposer value="Draft" submitting onStop={stop} onValueChange={change} onSubmit={submit} />);
    fireEvent.submit(screen.getByRole("form"));
    await user.click(screen.getByRole("button", { name: "Stop response" }));
    expect(stop).toHaveBeenCalledOnce(); expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toHaveValue("Draft");
  });

  it("supports local and caller-owned model selection", async () => {
    const user = userEvent.setup(), submit = vi.fn(), change = vi.fn();
    const models = [{ value: "first", label: "First" }, { value: "second", label: "Second" }];
    const view = render(<AIPromptComposer value="Draft" onValueChange={vi.fn()} onSubmit={submit} models={models} />);
    await user.selectOptions(screen.getByRole("combobox", { name: "Response model" }), "second");
    fireEvent.submit(screen.getByRole("form")); expect(submit).toHaveBeenLastCalledWith("Draft", "second");
    view.rerender(<AIPromptComposer value="Draft" onValueChange={vi.fn()} onSubmit={submit} models={models} model="first" onModelChange={change} />);
    await user.selectOptions(screen.getByRole("combobox"), "second"); expect(change).toHaveBeenCalledWith("second");
    expect(screen.getByRole("combobox")).toHaveValue("first");
  });

  it("receives attachments without clearing caller state or uploading", async () => {
    const user = userEvent.setup(), files = vi.fn(), remove = vi.fn(), submit = vi.fn();
    const view = render(<AIPromptComposer value="" onValueChange={vi.fn()} onSubmit={submit} attachments={[{ id: "a", name: "notes.txt" }]} onRemoveAttachment={remove} onFilesSelected={files} />);
    await user.click(screen.getByRole("button", { name: "Remove notes.txt" }));
    expect(remove).toHaveBeenCalledWith("a"); expect(screen.getByText("notes.txt")).toBeInTheDocument();
    const file = new File(["Example"], "notes.txt", { type: "text/plain" });
    const input = view.container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, file); expect(files).toHaveBeenCalledWith([file]); expect(input.value).toBe("");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(submit).toHaveBeenCalledWith("", undefined);
  });

  it("retains native constraints and external error descriptions", () => {
    render(<><span id="hint">Keep it concise.</span><AIPromptComposer value="Draft" onValueChange={vi.fn()} onSubmit={vi.fn()} error="Try again." textareaProps={{ "aria-describedby": "hint", maxLength: 500 }} /></>);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Keep it concise. Try again.");
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "500");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("streaming message", () => {
  it("retains the same Markdown nodes and text arrangement when a stream completes", () => {
    const content = "A first paragraph.\n\nKeep the **primary action** visible and preserve keyboard access.";
    const view = render(<StreamingMessage content={content} status="streaming" />);
    const body = view.container.querySelector(".ai-message-content")!, markdown = body.firstElementChild, html = body.innerHTML;
    view.rerender(<StreamingMessage content={content} status="complete" />);
    expect(body.firstElementChild).toBe(markdown);
    expect(body.innerHTML).toBe(html);
    expect(body).not.toHaveAttribute("aria-busy");
    view.rerender(<StreamingMessage content={content} status="stopped" />);
    expect(body.innerHTML).toBe(html);
  });

  it("selects mutually exclusive feedback without requiring a callback", async () => {
    const user = userEvent.setup(), view = render(<StreamingMessage content="An answer" />);
    await user.click(screen.getByRole("button", { name: "Good response" }));
    expect(screen.getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Bad response" }));
    expect(screen.getByRole("button", { name: "Bad response" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "false");
    view.rerender(<StreamingMessage content="A new answer" />);
    expect(screen.getByRole("button", { name: "Bad response" })).toHaveAttribute("aria-pressed", "false");
    view.rerender(<StreamingMessage content="An answer" />);
    expect(screen.getByRole("button", { name: "Bad response" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "false");
  });

  it("keeps growing text outside live announcements and escapes executable Markdown", () => {
    const view = render(<StreamingMessage author="Helper" status="streaming" content={'A **stable** block.\n\n<script>unsafe()</script>'} />);
    const article = screen.getByRole("article", { name: "Helper" });
    expect(article.querySelector(".ai-message-content")).toHaveAttribute("aria-busy", "true");
    expect(article.querySelector(".ai-message-content")).not.toHaveAttribute("aria-live");
    expect(within(article).getByRole("status")).toHaveTextContent("Responding");
    expect(article.querySelector("strong")?.textContent).toBe("Helper");
    expect(article.querySelector(".ui-markdown strong")).toHaveTextContent("stable");
    view.rerender(<StreamingMessage author="Helper" content={'<script>unsafe()</script>\n\n[Unsafe](javascript:alert%281%29)'} />);
    expect(article.querySelector("script")).toBeNull();
    expect(article.querySelector('a[href^="javascript:"]')).toBeNull();
  });

  it("copies exact content and invalidates old copy feedback as tokens change", async () => {
    const user = userEvent.setup(), copy = vi.fn();
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: write } });
    const view = render(<StreamingMessage content={"  Exact\ntext  "} format="plain" onCopy={copy} />);
    await user.click(screen.getByRole("button", { name: "Copy response" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Response copied"));
    expect(write).toHaveBeenCalledWith("  Exact\ntext  "); expect(copy).toHaveBeenCalledWith("  Exact\ntext  ");
    view.rerender(<StreamingMessage content="Updated content" status="streaming" onCopy={copy} />);
    expect(screen.getByRole("status")).toHaveTextContent("Responding");
  });

  it("offers copy recovery and controlled feedback without claiming success", async () => {
    const user = userEvent.setup(), feedback = vi.fn(), regenerate = vi.fn();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error("Denied")) } });
    render(<StreamingMessage content="Answer" status="streaming" onFeedback={feedback} feedback="good" onRegenerate={regenerate} />);
    await user.click(screen.getByRole("button", { name: "Copy response" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Copy unavailable"));
    expect(screen.getByRole("button", { name: "Regenerate response" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Bad response" }));
    expect(feedback).toHaveBeenCalledWith("bad"); expect(screen.getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps blank lines in an unfinished fenced code block out of stable Markdown", () => {
    const value = "A paragraph.\n\n```ts\nconst a = 1;\n\nconst b =";
    expect(splitStreamingBlocks(value)).toEqual({ stable: "A paragraph.\n\n", tail: "```ts\nconst a = 1;\n\nconst b =" });
    const complete = value + " 2;\n```\n\nTail";
    expect(splitStreamingBlocks(complete).tail).toBe("Tail");
    expect(splitStreamingBlocks(complete).stable).toContain("const b = 2;");
  });
});

describe("tool and plan receipts", () => {
  it("keeps tool disclosure controlled and names escaped input and output", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const props = { name: "Search files", summary: "Found three matches", status: "success" as const, input: { query: "<script>example</script>" }, output: "Found 3 files", durationMs: 1240, onOpenChange: change };
    const view = render(<ToolCallCard {...props} open={false} />);
    const trigger = screen.getByRole("button", { name: "Search files Found three matches Complete 1.2 s" });
    await user.click(trigger); expect(change).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("region", { name: "Search files input" })).toBeNull();
    view.rerender(<ToolCallCard {...props} open />);
    expect(screen.getByRole("region", { name: "Search files input" })).toHaveTextContent("<script>example</script>");
    expect(screen.getByRole("region", { name: "Search files output" })).toHaveTextContent("Found 3 files");
    expect(view.container.querySelector("script")).toBeNull();
  });

  it("formats cycles and bigint while preserving repeated shared objects", () => {
    const circular: { self?: unknown } = {}; circular.self = circular;
    expect(formatToolValue(circular)).toContain("[Circular]");
    expect(formatToolValue({ value: 9n })).toContain('"9"');
    const shared = { count: 2 }; expect(JSON.parse(formatToolValue({ a: shared, b: shared }))).toEqual({ a: { count: 2 }, b: { count: 2 } });
  });

  it("exposes tool error recovery and a useful pending state", async () => {
    const user = userEvent.setup(), retry = vi.fn();
    const view = render(<ToolCallCard name="Read document" status="error" error="Document unavailable." defaultOpen actions={<button onClick={retry}>Retry</button>} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Document unavailable.");
    await user.click(screen.getByRole("button", { name: "Retry" })); expect(retry).toHaveBeenCalledOnce();
    view.rerender(<ToolCallCard name="Read document" status="pending" defaultOpen />);
    expect(screen.getByText("Waiting to start.")).toBeInTheDocument();
  });

  it("collapses supplied trace summaries and announces completion", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const view = render(<ReasoningTrace steps={["Read source", "Check API"]} open onOpenChange={change} />);
    await user.click(screen.getByRole("button", { name: "Working through the task" }));
    expect(change).toHaveBeenCalledWith(false); expect(screen.getByText("Read source")).toBeInTheDocument();
    view.rerender(<ReasoningTrace steps={["Read source", "Check API"]} status="complete" summary="Review complete" open={false} />);
    expect(screen.queryByRole("list")).toBeNull(); expect(screen.getByRole("status")).toHaveTextContent("Review complete");
  });

  it("keeps plan completion and execution with the caller", async () => {
    const user = userEvent.setup(), step = vi.fn(), run = vi.fn(), stop = vi.fn();
    const steps = [{ id: "a", title: "Read", status: "complete" as const }, { id: "b", title: "Check", status: "pending" as const }];
    const view = render(<AgentPlan steps={steps} onStepChange={step} onRun={run} onStop={stop} />);
    await user.click(screen.getByRole("checkbox", { name: "Check" })); expect(step).toHaveBeenCalledWith("b", true);
    expect(screen.getByRole("checkbox", { name: "Check" })).not.toBeChecked(); expect(screen.getByRole("status")).toHaveTextContent("1 of 2 steps complete");
    await user.click(screen.getByRole("button", { name: "Run plan" })); expect(run).toHaveBeenCalledOnce();
    view.rerender(<AgentPlan steps={steps} running onStepChange={step} onRun={run} onStop={stop} />);
    expect(screen.getByRole("checkbox", { name: "Check" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Stop plan" })); expect(stop).toHaveBeenCalledOnce();
  });

  it("requires explicit approval and retains pending state until caller confirmation", async () => {
    const user = userEvent.setup(), allow = vi.fn(), deny = vi.fn();
    const view = render(<ApprovalCard title="Read this folder?" command="<script>unsafe()</script>" onApprove={allow} onDeny={deny} />);
    expect(allow).not.toHaveBeenCalled(); expect(view.container.querySelector("script")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Allow" })); expect(allow).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Deny" })).toBeInTheDocument();
    view.rerender(<ApprovalCard title="Read this folder?" status="approved" onApprove={allow} onDeny={deny} />);
    expect(screen.queryByRole("button")).toBeNull(); expect(screen.getByRole("status")).toHaveTextContent("Allowed");
  });
});

describe("images and edits", () => {
  it("shows bounded caller progress, cancellation and image-load recovery", async () => {
    const user = userEvent.setup(), cancel = vi.fn(), retry = vi.fn(), download = vi.fn();
    const view = render(<ImageGeneration src="/result.jpg" alt="A mountain" status="generating" progress={1.8} onCancel={cancel} onRegenerate={retry} onDownload={download} />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    fireEvent.load(screen.getByRole("img"));
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    await user.click(screen.getByRole("button", { name: "Cancel" })); expect(cancel).toHaveBeenCalledOnce();
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("alert")).toHaveTextContent("could not be loaded");
    expect(screen.getByRole("button", { name: "Download image" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Try again" })); expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("img", { name: "A mountain" })).toBeInTheDocument();
    view.rerender(<ImageGeneration src="/new.jpg" alt="A lake" status="complete" onDownload={download} />);
    expect(screen.getByRole("button", { name: "Download image" })).toBeDisabled();
    fireEvent.load(screen.getByRole("img"));
    await user.click(screen.getByRole("button", { name: "Download image" })); expect(download).toHaveBeenCalledOnce();
  });

  it("announces image readiness once and resets readiness for each source", () => {
    const ready = vi.fn(), view = render(<ImageGeneration src="/a.jpg" status="complete" onReady={ready} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading image");
    fireEvent.load(screen.getByRole("img"));
    expect(ready).toHaveBeenCalledExactlyOnceWith("/a.jpg");
    fireEvent.load(screen.getByRole("img"));
    expect(ready).toHaveBeenCalledOnce();
    view.rerender(<ImageGeneration src="/b.jpg" status="complete" onReady={ready} />);
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Loading image");
    fireEvent.load(screen.getByRole("img"));
    expect(ready).toHaveBeenLastCalledWith("/b.jpg");
    expect(ready).toHaveBeenCalledTimes(2);
  });

  it("notifies playback when an image was already cached before its ref attached", () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(800);
    const ready = vi.fn();
    const view = render(<ImageGeneration src="/cached.jpg" status="complete" onReady={ready} />);
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "true");
    expect(ready).toHaveBeenCalledExactlyOnceWith("/cached.jpg");
  });

  it("preserves both exact sides of Unicode, whitespace and large edits", () => {
    for (const [before, after] of [
      ["Hello 👩🏽‍💻.\r\n  Café\t世界", "Hello 👩🏽‍💻!\r\n  Café\t地球"],
      ["", "New"], ["Old", ""], ["Same", "Same"],
      [Array.from({ length: 850 }, (_, i) => `old${i} `).join("") + " shared", Array.from({ length: 850 }, (_, i) => `new${i} `).join("") + " shared"],
    ]) {
      const parts = createAIDiff(before, after);
      expect(parts.filter(part => part.type !== "insert").map(part => part.value).join("")).toBe(before);
      expect(parts.filter(part => part.type !== "delete").map(part => part.value).join("")).toBe(after);
    }
  });

  it("collapses long context and preserves controlled accept or reject decisions", async () => {
    const user = userEvent.setup(), accept = vi.fn(), reject = vi.fn(), context = "Unchanged context. ".repeat(35);
    const view = render(<InlineDiff before={context + "Old action."} after={context + "New action."} onAccept={accept} onReject={reject} />);
    expect(screen.getByLabelText("Unchanged context collapsed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show full context" }));
    expect(screen.queryByLabelText("Unchanged context collapsed")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Accept" })); expect(accept).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
    view.rerender(<InlineDiff before="Old action." after="New action." status="rejected" onAccept={accept} onReject={reject} />);
    expect(screen.getByRole("status")).toHaveTextContent("Edit rejected"); expect(screen.getByText("Old action.")).toBeInTheDocument();
  });

  it("shows request activity until a caller-owned assistant stream arrives", () => {
    const props = { value: "", onValueChange: vi.fn(), onSubmit: vi.fn(), submitting: true };
    const view = render(<AIChat {...props} messages={[{ id: "question", role: "user", content: "A question" }]} />);
    expect(screen.getByText("Preparing the response").closest('[role="status"]')).toBeInTheDocument();
    view.rerender(<AIChat {...props} messages={[{ id: "question", role: "user", content: "A question" }, { id: "answer", role: "assistant", status: "streaming", content: "A caller response" }]} />);
    expect(screen.queryByText("Preparing the response")).toBeNull();
    expect(screen.getByText("A caller response")).toBeInTheDocument();
    expect(screen.getByText("Responding").closest('[role="status"]')).toBeInTheDocument();
  });

  it("routes the full chat action row to the selected stable message ID", async () => {
    const user = userEvent.setup(), regenerate = vi.fn(), feedback = vi.fn(), override = vi.fn();
    const messages = [{ id: "first", content: "First answer" }, { id: "second", content: "Second answer", onRegenerate: override }];
    render(<AIChat messages={messages} value="" onValueChange={vi.fn()} onSubmit={vi.fn()} onRegenerate={regenerate} onFeedback={feedback} />);
    const articles = screen.getAllByRole("article");
    expect(within(articles[0]).getByRole("group", { name: "Response actions" }).querySelectorAll("button")).toHaveLength(4);
    await user.click(within(articles[0]).getByRole("button", { name: "Regenerate response" }));
    expect(regenerate).toHaveBeenCalledExactlyOnceWith("first");
    await user.click(within(articles[1]).getByRole("button", { name: "Good response" }));
    expect(feedback).toHaveBeenCalledExactlyOnceWith("second", "good");
    expect(within(articles[1]).getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(articles[1]).getByRole("button", { name: "Regenerate response" }));
    expect(override).toHaveBeenCalledOnce(); expect(regenerate).toHaveBeenCalledOnce();
  });

  it("keeps chat scroll position when visitors review older messages", () => {
    const props = { value: "", onValueChange: vi.fn(), onSubmit: vi.fn() };
    const view = render(<AIChat {...props} messages={[{ id: "a", content: "First" }]} />);
    const log = screen.getByRole("region", { name: "Conversation" });
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1000 }); Object.defineProperty(log, "clientHeight", { configurable: true, value: 200 });
    log.scrollTop = 100; fireEvent.scroll(log);
    view.rerender(<AIChat {...props} messages={[{ id: "a", content: "First with more content" }]} />); expect(log.scrollTop).toBe(100);
    log.scrollTop = 800; fireEvent.scroll(log);
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1200 });
    view.rerender(<AIChat {...props} messages={[{ id: "a", content: "First with more content" }, { id: "b", content: "Second" }]} />);
    expect(log.scrollTop).toBe(1200);
  });
});

describe("thinking loader", () => {
  it("pauses offscreen and in reduced motion without requesting animation frames", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame"), view = render(<ThinkingIndicator />), indicator = screen.getByRole("status");
    expect(indicator).toHaveAttribute("data-motion", "paused");
    act(() => browser.visible(indicator, true)); expect(indicator).toHaveAttribute("data-motion", "running");
    act(() => browser.visible(indicator, false)); expect(indicator).toHaveAttribute("data-motion", "paused");
    act(() => browser.reduced(true)); expect(indicator).toHaveAttribute("data-motion", "reduced");
    expect(raf).not.toHaveBeenCalled(); view.unmount();
    expect(browser.observers.every(observer => observer.disconnected)).toBe(true);
  });

  it("honors explicit inactivity and ancestor preview pause", async () => {
    const view = render(<div data-motion-control="paused"><ThinkingIndicator /></div>), indicator = screen.getByRole("status");
    act(() => browser.visible(indicator, true)); expect(indicator).toHaveAttribute("data-motion", "paused");
    view.container.firstElementChild!.removeAttribute("data-motion-control");
    await waitFor(() => expect(indicator).toHaveAttribute("data-motion", "running"));
    view.rerender(<ThinkingIndicator active={false} announce={false} />);
    const inactive = screen.getByText("Thinking").parentElement!; act(() => browser.visible(inactive, true));
    expect(inactive).toHaveAttribute("data-motion", "paused"); expect(screen.queryByRole("status")).toBeNull();
  });
});

it("renders portable semantic shells for all appearances on the server", () => {
  for (const appearance of APPEARANCE_VALUES) {
    const html = renderToStaticMarkup(<><StreamingMessage content="Hello" appearance={appearance} /><ThinkingIndicator appearance={appearance} /><AIPromptComposer value="" onValueChange={() => {}} onSubmit={() => {}} appearance={appearance} /><ToolCallCard name="Read" status="pending" appearance={appearance} /><AgentPlan steps={[]} appearance={appearance} /><ApprovalCard title="Read?" appearance={appearance} /><ImageGeneration appearance={appearance} /><InlineDiff before="A" after="B" appearance={appearance} /></>);
    expect(html.match(new RegExp(`data-appearance="${appearance}"`, "g"))!.length).toBeGreaterThanOrEqual(8);
    expect(html).toContain("Hello"); expect(html).toContain("Suggested edit");
  }
});
