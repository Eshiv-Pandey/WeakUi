import Link from "next/link";
import { PixelLogo } from "../components/landing/pixel-icon";
import { DitherCta } from "../components/ui/dither-cta";
import { MaskedHeading } from "../components/ui/masked-heading";
import { TrailHero } from "../components/ui/trail-hero";
import "../styles/effect-landing.css";

export const metadata = {
  title: "WeakUi | Expressive React components",
  description: "Open source React components in five styles. Try the interactions, customize the details and take the source.",
  alternates: { canonical: "/" },
};

const github = "https://github.com/Eshiv-Pandey/WeakUi";
const photos = ["/photos/keepsakes/coast.jpg", "/photos/keepsakes/desert.jpg", "/photos/keepsakes/forest.jpg", "/photos/keepsakes/summit.jpg"];

export default function Home() {
  return <div className="effect-landing">
    <a className="effect-skip" href="#main">Skip to content</a>
    <header className="effect-header"><nav aria-label="Main navigation">
      <Link prefetch={false} href="/" className="effect-wordmark" aria-label="WeakUi home"><PixelLogo /><span>WeakUi<span>.</span></span></Link>
      <div className="effect-nav-links"><Link prefetch={false} href="/components">Components</Link><Link prefetch={false} href="/blocks">Blocks</Link><Link prefetch={false} href="/docs">Docs</Link><a href={github}>GitHub<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" /></svg></a></div>
    </nav></header>
    <main id="main">
      <DitherCta className="effect-main-hero" as="h1" title="Expressive React components." description="Open source. Five styles. Yours to build with." primaryHref="/components" primaryLabel="Explore components" secondaryHref={github} secondaryLabel="View source on GitHub" />
      <section className="effect-exhibits" aria-labelledby="exhibits-title">
        <div className="effect-section-heading"><h2 id="exhibits-title">Give them a try.</h2><Link prefetch={false} href="/components">All components<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></Link></div>
        <div className="effect-exhibit-grid">
          <article className="effect-exhibit"><div className="effect-mask-stage"><MaskedHeading text="Imagine." images={photos} loading="lazy" theme="dark" reveal="none" drift={6} /></div><div className="effect-exhibit-caption"><h3>Masked heading</h3><Link prefetch={false} href="/components/masked-heading">Try it</Link></div></article>
          <article className="effect-exhibit"><TrailHero title="Leave a little wonder." images={photos} theme="dark" imageSize={110} /><div className="effect-exhibit-caption"><h3>Image trail</h3><Link prefetch={false} href="/components/trail-hero">Try it</Link></div></article>
        </div>
      </section>
    </main>
    <footer className="effect-footer"><span>WeakUi. Made for the joy of building.</span><div><a href={`${github}/blob/main/LICENSE`}>MIT license</a><Link prefetch={false} href="/docs">Getting started</Link><a href={github}>GitHub</a></div></footer>
  </div>;
}
