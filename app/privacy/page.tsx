import Link from "next/link";
import { EffectHeader, EffectFooter } from "../../components/landing/effect-chrome";
import { AnalyticsPreference } from "../../components/landing/analytics-preference";
import "../../styles/effect-landing.css";
import "../../styles/support-pages.css";

export const metadata = {
  title: "Privacy | WeakUi",
  description: "Choose whether to share usage data and learn how WeakUi handles downloads, device permissions and demo content.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="effect-landing support-page">
      <a className="effect-skip" href="#main">Skip to content</a>
      <EffectHeader />
      <main id="main" className="support-main privacy-main">
        <header>
          <h1>Privacy</h1>
          <p>Eshiv Pandey runs WeakUi. Browsing, trying a component and downloading its source work with analytics switched off.</p>
        </header>
        <AnalyticsPreference />
        <section>
          <h2>When you allow analytics</h2>
          <p>WeakUi sends PostHog page views and counts of source views, successful copies, sticker exports and successful source downloads on the production site. Events can include the catalogue item, appearance, export format, referring site and campaign labels. A random visit ID for this page session lives in memory and expires on reload. Each download event has its own ID.</p>
          <p>WeakUi excludes report drafts, clipboard contents, form text, filenames, photos and audio from analytics. Session replay and user profiles are off. PostHog receives network connection information when your browser sends an event.</p>
          <p>Allowing analytics sets a first-party preference cookie for up to 180 days. Switching it off removes that cookie and stops new events. Clearing cookies for this site returns the choice to off. Do Not Track and Global Privacy Control also turn collection off. Command-line downloads without this consent cookie generate no WeakUi analytics event.</p>
        </section>
        <section>
          <h2>Hosting and interactive demos</h2>
          <p>Vercel serves the site, files and downloads. It receives the connection details needed to respond, including IP address, requested URL, request time and browser headers. Hosting logs follow the retention settings for the WeakUi deployment.</p>
          <p>The library saves preferences such as theme, saved artwork settings and palettes in your browser. Clearing site data removes these. Camera and microphone demos request browser permission when you start them. They process captured media on your device.</p>
          <p>AgentMap requests map images from OpenStreetMap, which receives your IP address and the requested tile coordinates. Looking up a live contribution graph sends the GitHub username you enter to the GitHub Contributions API at jogruber.de.</p>
          <p><a href="https://vercel.com/legal/privacy-policy">Vercel privacy policy</a> · <a href="https://osmfoundation.org/wiki/Privacy_Policy">OpenStreetMap privacy policy</a></p>
        </section>
        <section>
          <h2>Issue reports and sponsorship</h2>
          <p>The <Link href="/report-issue">issue form</Link> prepares your draft in the browser. Continuing to GitHub sends the title and draft to GitHub for review. GitHub handles submissions, account information and any sponsorship payments you choose to make there.</p>
        </section>
        <section>
          <h2>Questions or deletion requests</h2>
          <p>Withdrawing consent stops future collection. Previously sent events remain subject to the retention settings for the WeakUi PostHog project. To ask about retention or request deletion, contact Eshiv privately and include the approximate date and page you visited. The in-memory visit ID can limit which individual records can be located.</p>
          <p><a href="https://eshiv.in/contact">Contact Eshiv privately</a> · <a href="https://posthog.com/privacy">PostHog privacy policy</a></p>
        </section>
      </main>
      <EffectFooter />
    </div>
  );
}
