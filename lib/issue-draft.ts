import { PROJECT_GITHUB_URL } from "./site-links";

export type IssueDraft = { kind: "bug" | "idea"; title: string; component: string; details: string; expected: string; environment: string };
export function issueMarkdown(draft: IssueDraft) {
  return [`## ${draft.kind === "bug" ? "What happened" : "The idea"}`, draft.details.trim(), draft.component.trim() ? `## Component\n${draft.component.trim()}` : "", draft.expected.trim() ? `## ${draft.kind === "bug" ? "Expected behavior" : "Why it helps"}\n${draft.expected.trim()}` : "", draft.environment.trim() ? `## Environment\n${draft.environment.trim()}` : ""].filter(Boolean).join("\n\n");
}
export function issueDraftUrl(draft: IssueDraft) {
  const url = new URL(`${PROJECT_GITHUB_URL}/issues/new`);
  url.searchParams.set("title", draft.title.trim());
  url.searchParams.set("body", issueMarkdown(draft));
  return url.href;
}
