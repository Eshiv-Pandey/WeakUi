import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WeakUiMark } from "../components/landing/pixel-icon";
import { EffectMobileMenu } from "../components/landing/effect-mobile-menu";
import { RootLandscape } from "../components/landing/root-landscape";
import { LiquidMetal } from "../components/ui/liquid-metal";
import { MorphIcon } from "../components/ui/morphing-icons";
import { MAINTAINER_URL, PROJECT_GITHUB_URL } from "../lib/site-links";
import "../styles/roots.css";

export const metadata = {
  title: "WeakUi | Expressive React components",
  description: "Open source React components in five styles. Try the interactions, customize the details and take the source.",
  alternates: { canonical: "/" },
};

const links = <>
  <Link href="/components" prefetch={false}>Components</Link>
  <Link href="/blocks" prefetch={false}>Blocks</Link>
  <Link href="/components/morphing-icons" prefetch={false}>Morphing icons</Link>
  <Link href="/stickers" prefetch={false}>Stickers</Link>
  <Link href="/docs" prefetch={false}>Docs</Link>
  <a href={PROJECT_GITHUB_URL}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
</>;

export default function Home() {
  return <div className="roots-page">
    <a className="roots-skip" href="#main">Skip to content</a>
    <main>
      <section className="roots-landing" aria-label="Introduction">
        <nav className="roots-nav" aria-label="Main navigation">
          <Link className="roots-wordmark" aria-label="WeakUi home" href="/"><WeakUiMark />WeakUi.</Link>
          <div className="roots-links">{links}</div>
          <EffectMobileMenu>{links}</EffectMobileMenu>
        </nav>
        <div id="main" className="roots-intro" tabIndex={-1}>
          <p>Open source React components</p>
          <h1>Build with<br /><em>character.</em></h1>
        </div>
        <div className="roots-actions">
          <Link href="/components" prefetch={false}>Explore library <ArrowUpRight size={19} aria-hidden="true" /></Link>
          <RootLandscape />
        </div>
      </section>

      <section className="roots-obsidian" aria-labelledby="roots-library-heading">
        <div className="roots-shell">
          <header className="roots-catalog-head">
            <h2 id="roots-library-heading">Explore <em>the library.</em></h2>
            <p className="roots-catalog-copy">
              Preview a component, adjust its settings, and copy the React source.{" "}
              <Link href="/docs" prefetch={false} className="roots-docs-link">
                Read the docs <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </p>
          </header>

          <div className="roots-showcase-grid">
            <Link href="/components" prefetch={false} className="roots-item">
              <div className="roots-stage roots-preview-components" aria-hidden="true">
                <LiquidMetal theme="dark" color="#c62218" speed={0.24} ribbons={4} interactive={false} />
              </div>
              <div className="roots-item-caption">
                <h3>Components</h3>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
            </Link>

            <Link href="/blocks" prefetch={false} className="roots-item">
              <div className="roots-stage roots-preview-blocks" aria-hidden="true" />
              <div className="roots-item-caption">
                <h3>Blocks</h3>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
            </Link>

            <Link href="/components/morphing-icons" prefetch={false} className="roots-item">
              <div className="roots-stage roots-preview-morph" aria-hidden="true">
                <div className="roots-morph-row">
                  <MorphIcon name="microphone" active size={56} decorative />
                  <MorphIcon name="heart" size={56} decorative />
                  <MorphIcon name="sun-moon" size={56} decorative />
                </div>
              </div>
              <div className="roots-item-caption">
                <h3>Morphing icons</h3>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
            </Link>

            <Link href="/stickers" prefetch={false} className="roots-item">
              <div className="roots-stage roots-preview-stickers" aria-hidden="true">
                <div className="roots-sticker-cluster">
                  <span className="roots-sticker roots-sticker-spark" />
                  <span className="roots-sticker roots-sticker-sun" />
                  <span className="roots-sticker roots-sticker-smile" />
                </div>
              </div>
              <div className="roots-item-caption">
                <h3>Stickers</h3>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </main>

    <footer className="roots-footer">
      <div className="roots-shell">
        <div className="roots-footer-top">
          <div className="roots-footer-brand">
            <Link className="roots-footer-mark" href="/" aria-label="WeakUi home">
              <WeakUiMark />
              <span>WeakUi.</span>
            </Link>
            <p>
              Made by <a href={MAINTAINER_URL} className="roots-credit-link">Eshiv Pandey</a>.
            </p>
          </div>

          <nav className="roots-footer-nav" aria-label="Footer navigation">
            <div className="roots-footer-col">
              <h2>Library</h2>
              <ul>
                <li><Link href="/components" prefetch={false}>Components</Link></li>
                <li><Link href="/blocks" prefetch={false}>Blocks</Link></li>
                <li><Link href="/components/morphing-icons" prefetch={false}>Morphing icons</Link></li>
                <li><Link href="/stickers" prefetch={false}>Stickers</Link></li>
              </ul>
            </div>
            <div className="roots-footer-col">
              <h2>Resources</h2>
              <ul>
                <li><Link href="/docs" prefetch={false}>Docs</Link></li>
                <li><Link href="/brand" prefetch={false}>Brand</Link></li>
                <li><Link href="/sponsors" prefetch={false}>Sponsors</Link></li>
                <li>
                  <a href={PROJECT_GITHUB_URL}>
                    GitHub <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
            <div className="roots-footer-col">
              <h2>Project</h2>
              <ul>
                <li><Link href="/license" prefetch={false}>License</Link></li>
                <li><Link href="/privacy" prefetch={false}>Privacy</Link></li>
                <li><Link href="/report-issue" prefetch={false}>Report issue</Link></li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="roots-footer-display" aria-hidden="true">
          <span>Weak<em>Ui</em><b className="roots-footer-dot">.</b></span>
        </div>
      </div>
    </footer>
  </div>;
}
