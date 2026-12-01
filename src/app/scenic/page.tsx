import { ReferenceNavigation } from "../../components/landing/reference-navigation";
import "../../styles/reference-landing.css";

export const metadata = { title: "WeakUi | Scenic landing", alternates: { canonical: "/scenic" }, robots: { index: false } };
export default function ScenicLanding() {
  return (
    <div className="reference-landing">
      <a href="#main" className="reference-skip">Skip to content</a>
      <div className="scenic-engraving" aria-hidden="true" />
      <ReferenceNavigation />
      <main id="main" className="reference-content">
        <div className="reference-heading"><h1>WeakUi</h1><p>Components with a little more warmth.</p></div>
      </main>
    </div>
  );
}
