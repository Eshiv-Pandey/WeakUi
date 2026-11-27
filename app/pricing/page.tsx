import Link from "next/link";
import { ReferenceNavigation } from "../../components/landing/reference-navigation";
import "../../styles/reference-landing.css";

export const metadata = { title: "Pricing | WeakUi", description: "Use WeakUi component source for free under the MIT license. Bundled media have their own terms.", alternates: { canonical: "/pricing" } };

export default function Pricing() {
  return <div className="reference-pricing">
    <ReferenceNavigation pricing />
    <main className="reference-pricing-content">
      <h1>Free to build with.</h1>
      <p>WeakUi component source is free to use and adapt in personal and commercial projects under the MIT license. Keep the copyright and license notice with copies of the source.</p>
      <p>Fonts, sample photographs, portfolio artwork and audio have their own terms. Keep the credits included with each download.</p>
      <div><Link className="reference-start" href="/components">Explore components</Link><a href="/license">Read the license</a></div>
    </main>
    <footer className="reference-pricing-footer"><Link href="/">Back to WeakUi</Link><Link href="/docs">Installation guide</Link></footer>
  </div>;
}
