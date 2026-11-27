import Link from "next/link";
import { PixelLogo } from "./pixel-icon";
import { EffectMobileMenu } from "./effect-mobile-menu";
import { PROJECT_GITHUB_URL, MAINTAINER_URL } from "../../lib/site-links";

export function EffectHeader({ current }: { current?: "sponsors" | "report-issue" }) {
  const links = <><Link prefetch={false} href="/components">Components</Link><Link prefetch={false} href="/blocks">Blocks</Link><Link prefetch={false} href="/docs">Docs</Link><Link prefetch={false} href="/sponsors" aria-current={current === "sponsors" ? "page" : undefined}>Sponsors</Link><Link prefetch={false} href="/report-issue" aria-current={current === "report-issue" ? "page" : undefined}>Report an issue</Link><a href={PROJECT_GITHUB_URL}>GitHub ↗</a></>;
  return <header className="effect-header"><nav aria-label="Main navigation"><Link prefetch={false} href="/" className="effect-wordmark" aria-label="WeakUi home"><PixelLogo /><span>WeakUi<span>.</span></span></Link><div className="effect-nav-links">{links}</div><EffectMobileMenu>{links}</EffectMobileMenu></nav></header>;
}

export function EffectFooter() {
  return <footer className="effect-footer"><div className="effect-footer-main"><div className="effect-footer-brand"><Link prefetch={false} href="/" className="effect-wordmark" aria-label="WeakUi home"><PixelLogo /><span>WeakUi<span>.</span></span></Link><p>Build something with<br />a little character.</p><span>Open source components. Five styles.<br />Made for the joy of building.</span></div><nav aria-label="Explore WeakUi"><h2>Explore</h2><Link prefetch={false} href="/components">Components</Link><Link prefetch={false} href="/blocks">Blocks</Link><Link prefetch={false} href="/stickers">Stickers</Link><Link prefetch={false} href="/docs">Documentation</Link></nav><nav aria-label="Project links"><h2>Project</h2><Link prefetch={false} href="/privacy">Privacy</Link><a href={PROJECT_GITHUB_URL}>GitHub ↗</a><a href="/license">MIT license</a><a href={`${PROJECT_GITHUB_URL}/blob/main/CHANGELOG.md`}>Changelog ↗</a></nav><nav aria-label="Support WeakUi"><h2>Keep it growing</h2><Link prefetch={false} href="/sponsors">Sponsor the project</Link><Link prefetch={false} href="/report-issue">Report an issue</Link><a href={MAINTAINER_URL}>Meet the maker ↗</a></nav></div><div className="effect-footer-bottom"><span>© {new Date().getUTCFullYear()} WeakUi</span><span>Made by <a href={MAINTAINER_URL}>Eshiv</a>. Yours to build with.</span><Link prefetch={false} href="/components">Find your next component <span aria-hidden="true">↗</span></Link></div></footer>;
}
