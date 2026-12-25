import { PROJECT_GITHUB_URL } from "../../lib/site-links";

// The public REST endpoint returns 404 while this repository is private.
// This snapshot is the authenticated count from November 28, 2026.
const lastVerified = { count: 0, date: "November 28, 2026" };

export async function LandingGithubStars({ className = "" }: { className?: string }) {
  let count = lastVerified.count;
  let publicRepository = false;
  try {
    const response = await fetch("https://api.github.com/repos/Eshiv-Pandey/WeakUi", {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    if (response.ok) {
      const repo = await response.json();
      if (repo.private === false && Number.isSafeInteger(repo.stargazers_count) && repo.stargazers_count >= 0) {
        count = repo.stargazers_count;
        publicRepository = true;
      }
    }
  } catch {
    // A timeout or upstream outage still leaves a dated, verified count.
  }
  const classes = `landing-github-stars ${className}`.trim();
  const content = <>
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M7 1h2v2h1v2h5v2h-1v1h-2v2h1v4h-2v-1H9v-1H7v1H5v1H3v-4h1V8H2V7H1V5h5V3h1z" />
    </svg>
    <span>GitHub stars</span><strong>{count.toLocaleString("en-US")}</strong>
  </>;
  return publicRepository
    ? <a className={classes} href={PROJECT_GITHUB_URL} aria-label={`Star WeakUi on GitHub, ${count} stars`}>{content}</a>
    : <span className={classes} title={`Last verified ${lastVerified.date}`}>{content}</span>;
}
