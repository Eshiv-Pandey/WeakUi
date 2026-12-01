import Link from "next/link";
import { ReferenceNavigation } from "../../components/landing/reference-navigation";
import "../../styles/reference-landing.css";

export const metadata = { title: "Pricing | WeakUi", description: "WeakUi licenses its code under MIT. Check the rights and credits for bundled media and adapted designs.", alternates: { canonical: "/pricing" } };

export default function Pricing() {
  return <div className="reference-pricing">
    <ReferenceNavigation pricing />
    <main className="reference-pricing-content">
      <h1>Free to build with.</h1>
      <p>WeakUi licenses its own code under MIT for personal and commercial use. Keep the copyright and license notice with copies of the source.</p>
      <p>Fonts, photos, audio and adapted designs have separate rights and credits. Review the <a href="/license/notices">third-party notices</a> for the component you plan to use.</p>
      <div><Link className="reference-start" href="/components">Explore components</Link><a href="/license">Read the license</a></div>
    </main>
    <footer className="reference-pricing-footer"><Link href="/">Back to WeakUi</Link><Link href="/docs">Installation guide</Link></footer>
  </div>;
}
