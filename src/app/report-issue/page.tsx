import { EffectHeader, EffectFooter } from "../../components/landing/effect-chrome";
import { IssueComposer } from "../../components/landing/issue-composer";
import { PROJECT_GITHUB_URL } from "../../lib/site-links";
import "../../styles/effect-landing.css";
import "../../styles/support-pages.css";

export const metadata = { title: "Report an issue | WeakUi", description: "Report a bug or suggest a component. Prepare a clear report and review it on GitHub Issues.", alternates: { canonical: "/report-issue" } };

export default async function ReportIssue({ searchParams }: { searchParams: Promise<{ component?: string | string[] }> }) {
  const params = await searchParams;
  const component = (Array.isArray(params.component) ? params.component[0] : params.component)?.slice(0,160) ?? "";
  return <div className="effect-landing support-page"><a className="effect-skip" href="#main">Skip to content</a><EffectHeader current="report-issue" /><main id="main" className="support-main"><div className="support-layout"><section className="support-intro"><span className="support-kicker">Better, together.</span><h1>Found a<br /><em>rough edge?</em></h1><p>A broken interaction, a missing detail, a new idea. Help make the next version a little better.</p><a className="support-inline-link" href={`${PROJECT_GITHUB_URL}/issues`}>Browse existing issues <span aria-hidden="true">↗</span></a><div className="support-note"><span aria-hidden="true">01 / 02 / 03</span><h2>A useful report includes</h2><ul><li>The component or page you were using.</li><li>Steps we can follow to see the same problem.</li><li>What happened and what you expected.</li></ul><p>For a security concern or trouble accessing GitHub Issues, <a className="support-inline-link" href="https://eshiv.in/contact">contact Eshiv privately</a>.</p></div></section><IssueComposer initialComponent={component} /></div></main><EffectFooter /></div>;
}
