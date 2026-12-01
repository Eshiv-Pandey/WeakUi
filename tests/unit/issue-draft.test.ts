import { describe, expect, it } from "vitest";
import { issueDraftUrl, issueMarkdown, type IssueDraft } from "../../src/lib/issue-draft";

const draft: IssueDraft = { kind: "bug", title: " Menu: हिंदी & animation? ", component: "OrigamiSwitch", details: "Open the page.\nUse Space & resize.", expected: "The state stays visible.", environment: "Chrome, React 19" };
describe("GitHub report drafts", () => {
  it("preserves Unicode and lines in a fixed GitHub issue destination", () => {
    const url = new URL(issueDraftUrl(draft));
    expect(url.origin).toBe("https://github.com");
    expect(url.pathname).toBe("/Eshiv-Pandey/WeakUi/issues/new");
    expect(url.searchParams.get("title")).toBe(draft.title.trim());
    expect(url.searchParams.get("body")).toContain("Open the page.\nUse Space & resize.");
    expect(url.searchParams.get("body")).toContain("## Expected behavior");
  });
  it("formats ideas and omits empty optional report sections", () => {
    const body = issueMarkdown({ ...draft, kind: "idea", component: "", expected: "", environment: "" });
    expect(body).toContain("## The idea");
    expect(body).not.toContain("## Component");
    expect(body).not.toContain("## Environment");
  });
});
