"use client";

import { useState } from "react";
import { issueDraftUrl, issueMarkdown, type IssueDraft } from "../../lib/issue-draft";

export function IssueComposer({ initialComponent = "" }: { initialComponent?: string }) {
  const [draft, setDraft] = useState<IssueDraft>({ kind: "bug", title: "", component: initialComponent, details: "", expected: "", environment: "" });
  const [message, setMessage] = useState("");
  const change = (name: keyof IssueDraft, value: string) => { setDraft(previous => ({ ...previous, [name]: value })); setMessage(""); };
  return <form className="support-form" onSubmit={event => { event.preventDefault(); const url = issueDraftUrl(draft); if (url.length > 7500) { setMessage("Please shorten the details before opening GitHub. You can also copy the draft below."); return; } window.location.assign(url); }}>
    <div className="support-form-heading"><h2>Start with the details.</h2><p>You’ll review and submit your report on GitHub.</p></div>
    <label>What would you like to share?<select value={draft.kind} onChange={event => change("kind", event.target.value)}><option value="bug">A bug or something that feels wrong</option><option value="idea">A component idea or improvement</option></select></label>
    <label>Short title<input required maxLength={120} value={draft.title} onChange={event => change("title", event.target.value)} placeholder="For example: the menu clips on small screens" /></label>
    <label>Component or page <span>Optional</span><input maxLength={160} value={draft.component} onChange={event => change("component", event.target.value)} placeholder="Component name or a page URL" /></label>
    <label>{draft.kind === "bug" ? "What happened?" : "What would you like to see?"}<textarea required rows={5} maxLength={2500} value={draft.details} onChange={event => change("details", event.target.value)} placeholder={draft.kind === "bug" ? "Include the steps to reproduce it and what you saw." : "Describe the component or improvement and where you would use it."} /></label>
    <label>{draft.kind === "bug" ? "What did you expect?" : "Why would it help?"} <span>Optional</span><textarea rows={3} maxLength={1200} value={draft.expected} onChange={event => change("expected", event.target.value)} /></label>
    <label>Browser, device or package version <span>Optional</span><input maxLength={250} value={draft.environment} onChange={event => change("environment", event.target.value)} placeholder="For example: Chrome on Android, React 19" /></label>
    <div className="support-form-actions"><button type="submit" className="support-primary">Continue on GitHub <span aria-hidden="true">↗</span></button><button type="button" className="support-secondary" onClick={async () => { try { await navigator.clipboard.writeText(issueMarkdown(draft)); setMessage("Draft copied."); } catch { setMessage("Copy is unavailable here. Open the draft below to select and copy it."); } }}>Copy draft</button></div>
    <p className="support-form-note">A GitHub account is required. You can attach screenshots when you review the report there.</p>
    {message && <p className="support-form-status" role="status">{message}</p>}
    <details className="support-draft"><summary>Preview the GitHub draft</summary><pre>{issueMarkdown(draft) || "Your details will appear here."}</pre></details>
  </form>;
}
