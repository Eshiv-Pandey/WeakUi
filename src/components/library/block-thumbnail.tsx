"use client";

import { Sun, Sparkles, Check, Folder, ArrowUpRight, Mail, Upload, Bell, Plus, Puzzle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { BlockDefinition } from "../../lib/blocks";
import "../../styles/navbar-previews.css";

const Photo = ({ scene }: { scene: string }) => <div className={`bt-photo bt-${scene}`} />;
const Brand = () => <span className="bt-brand"><Sun />Daylight</span>;
const Action = ({ children = "Let's begin" }: { children?: ReactNode }) => <b>{children}<ArrowUpRight /></b>;
const Field = ({ label }: { label: string }) => <div className="bt-field"><span>{label}</span><i /></div>;
const projectNames = ["A fresh identity", "The everyday journal", "A better welcome"];
const capturedPreviews = new Set([
  "dot-stats", "pulse-stats", "poster-stats", "poster-announcement", "reminder-announcement", "scene-announcement",
  "editorial-contact", "channel-contact", "signal-contact", "poster-contact", "collage-team", "flip-team", "character-team", "poster-team",
  "stacked-testimonials", "collage-testimonials", "portrait-testimonials", "infinite-testimonials", "glass-pricing", "ticket-pricing",
  "folder-faq", "bubble-faq", "poster-faq", "accordion-faq", "wildseed-bento", "current-bento", "revenue-bento", "studio-bento", "neon-bento",
  "playground-hero", "oddkin-hero", "woven-hero", "neon-hero", "blue-hour-footer", "studio-footer", "colony-footer", "skyline-footer",
  "neon-sign-404", "chai-break-404", "pavilion-footer",
]);
function CapturedThumbnail({ block, eager }: { block: BlockDefinition; eager: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const compact = ["neon-sign-404", "chai-break-404", "pavilion-footer"].includes(block.slug);
  useEffect(() => {
    const node = img.current;
    if (node?.complete && node.naturalWidth > 0) setState("ready");
  }, []);
  return <div className="block-thumbnail block-scene-thumbnail" aria-hidden="true" data-preview-state={state}>
    {state !== "ready" && <div className="block-thumbnail-placeholder"><strong>{block.title}</strong><span>{state === "error" ? "Preview unavailable. Open the block to try it." : "Loading preview..."}</span></div>}
    {/* These are local captures of the actual blocks; no remote image service is needed. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img ref={img} className="block-thumbnail-image" src={`/blocks/${block.slug}.webp`} alt="" width={compact ? 760 : 1200} height={compact ? 600 : 650} loading={eager ? "eager" : "lazy"} decoding="async" onLoad={() => setState("ready")} onError={() => setState("error")} />
  </div>;
}
function Agenda() {
  return <div className="bt-agenda"><h3>Your day, Alex.</h3><p>A little structure. Plenty of room.</p><h4>Today&apos;s small steps</h4>{["Gather yesterday's notes", "Make room for a design review", "Share the welcome page"].map((text, index) => <div key={text}><small>{["09:00", "11:00", "14:30"][index]}</small><Check /><span>{text}</span></div>)}<aside>Leave a little breathing room.</aside></div>;
}

function AuthMiniature({ slug }: { slug: string }) {
  const layout = slug.replace("-auth", "");
  const title = slug === "quiet-auth" ? "Welcome to your space." : slug === "studio-auth" ? "Start something good." : slug === "contrast-auth" ? "Find your flow." : slug === "playful-auth" ? "Good to meet you." : "Good to have you back.";
  return <div className={`bt-auth bt-auth-${layout}`}>
    {slug !== "quiet-auth" && <div className={`bt-auth-art ${slug === "studio-auth" || slug === "playful-auth" ? "" : "bt-photo bt-forest"}`}><Sun /><strong>{slug === "studio-auth" ? <>Small starts.<br />Open doors.</> : slug === "contrast-auth" ? <>A different<br />kind of bright.</> : slug === "playful-auth" ? <>Good ideas<br />start together.</> : <>A little room<br />for your next idea.</>}</strong>{slug === "studio-auth" && <div className="bt-studio-photos"><Photo scene="coast" /><Photo scene="flowers" /></div>}{slug === "playful-auth" && <span className="bt-welcome-sticker"><Sparkles /></span>}</div>}
    <div className="bt-auth-form"><Sun /><strong>{title}</strong>{slug === "playful-auth" && <Field label="Your name" />}<Field label="Email address" /><Field label="Password" /><b>{slug === "playful-auth" ? "Create account" : "Sign in"}</b></div>
  </div>;
}

/** Lightweight miniatures depict each original block's actual layout and sample content. */
export function BlockThumbnail({ block, eager = false }: { block: BlockDefinition; eager?: boolean }) {
  if (capturedPreviews.has(block.slug)) return <CapturedThumbnail key={block.slug} block={block} eager={eager} />;
  let content: ReactNode;
  switch (block.category) {
    case "Auth": content = <AuthMiniature slug={block.slug} />; break;
    case "Hero": content = <div className="bt-hero"><div><Brand /><strong>{block.slug === "product-hero" ? "Less juggling.\nMore doing." : "Good things need\na little room."}</strong><p>A thoughtful space for ideas and good work.</p><Action>Find your space</Action></div>{block.slug === "product-hero" ? <div className="bt-plan"><strong>A good day<br />to make progress.</strong>{["Make a little space", "Bring the team together", "Ship something thoughtful"].map(text => <span key={text}><Check />{text}</span>)}</div> : <Photo scene="desert" />}</div>; break;
    case "Navbar": return <div className={'block-thumbnail nb-mini nb-mini-' + block.slug} aria-hidden="true">
      {block.slug === "signal-navbar" && <><div className="nb-mini-signal-top">Signal Atlas <span>Explore</span></div><div className="nb-mini-signal-body"><div><strong>Collections</strong><strong>Components</strong><strong>Guide</strong></div><div className="nb-mini-art"><div className="nb-mini-photo nb-signal-photo-blue" /><div className="nb-mini-photo nb-signal-photo-neon" /></div></div></>}
      {block.slug === "glass-morph-navbar" && <div className="nb-mini-glass"><div>Opaline <span>Browse⌄</span></div><strong>Collections</strong><strong>Components</strong><strong>Guide</strong></div>}
      {block.slug === "edge-tab-navbar" && <><div className="nb-edge-photo" /><div className="nb-mini-edge-tab"><span>Menu</span></div><strong>After dark</strong></>}
    </div>;
    case "Footer": content = <div className="bt-footer"><div><Brand /><h3>Make a little space<br />for good work.</h3></div><div><strong>Explore</strong><span>Our approach</span><span>Features</span><span>Plans</span></div><div><strong>Say hello</strong><span>Contact us</span><span>The journal</span><span>The team</span></div><footer>Daylight<span>Thoughtfully made, every day.</span></footer></div>; break;
    case "Announcement": content = <div className="bt-announcement"><p>A fresh chapter is here. Come take a look.</p><span>What&apos;s new<ArrowUpRight /></span><Plus /></div>; break;
    case "Logo Cloud": content = <div className="bt-logos"><p>Different teams. A shared way forward.</p><div>{["Northbank", "Common Ground", "FIELDWORK", "Made Studio", "Sunday"].map(name => <strong key={name}>{name}</strong>)}</div></div>; break;
    case "Features": content = <div className="bt-feature"><div><h3>A clearer way<br />to work together.</h3>{["Find your focus", "Make it yours", "Stay in the loop"].map(text => <div key={text}><strong>{text}</strong><p>A place for every idea.</p></div>)}</div><Photo scene="forest" /><aside><Check />Your next small step</aside></div>; break;
    case "Bento": content = <div className="bt-bento"><h3>Everything has its place.</h3><div><Photo scene="coast" /><section><Folder /><strong>Bring it all together.</strong><span><Check />A place to gather ideas</span><span><Check />A clear view of the work</span></section><aside><strong>09:41</strong><span>One good idea.</span></aside></div></div>; break;
    case "Pricing": content = <div className="bt-pricing"><h3>A plan that fits your day.</h3><div>{["Your space", "Better together"].map((name, index) => <section key={name}><span>{name}</span><strong>${index ? "12" : "0"}</strong><p>A home for good work.</p><b>Choose your plan</b><small><Check />Room for your ideas</small></section>)}</div></div>; break;
    case "Testimonials": content = <div className="bt-quote"><h3>“We finally have a place<br />where the work makes sense.”</h3><p>Avery Lane / Common Ground</p></div>; break;
    case "Integrations": content = <div className="bt-service-list"><h3>Keep your favorite tools close.</h3>{["Calendar", "Cloud files", "Team messages"].map((text, index) => <section key={text}><Puzzle /><span><strong>{text}</strong><small>A thoughtful connection.</small></span><i>{index === 2 ? "Disconnect" : "Connect"}</i></section>)}</div>; break;
    case "FAQ": content = <div className="bt-faq"><div><h3>A few things<br />worth knowing.</h3><p>Good questions deserve clear answers.</p></div><div>{["Where should I begin?", "Can I work with my team?", "What if my plans change?", "How can I ask for help?"].map(text => <span key={text}>{text}<Plus /></span>)}</div></div>; break;
    case "Contact": content = <div className="bt-contact"><div><h3>Good conversations<br />start somewhere.</h3><p>Tell us what&apos;s on your mind.</p><Photo scene="flowers" /></div><div><Field label="Your name" /><Field label="Email address" /><Field label="What are you thinking?" /><Action>Send your message</Action></div></div>; break;
    case "Newsletter": content = <div className="bt-newsletter"><Mail /><h3>A little good in your inbox.</h3><p>Thoughtful notes and fresh perspectives.</p><div><i>Your email address</i><Action>Count me in</Action></div><small>A thoughtful note, now and then.</small></div>; break;
    case "Blog": content = <div className="bt-journal"><h3>Notes from the everyday.</h3><div>{["The beauty of starting small.", "A little room to breathe.", "Take the longer way home."].map((text, index) => <article key={text}><Photo scene={["desert", "forest", "coast"][index]} /><strong>{text}</strong><p>Little things worth sharing.</p><span>Read the story<ArrowUpRight /></span></article>)}</div></div>; break;
    case "Team": content = <div className="bt-team"><h3>Good people. A shared purpose.</h3><div>{["Alex Morgan", "Riley Parker", "Jordan Ellis"].map((name, index) => <section key={name}><div data-color={index}>{["AM", "RP", "JE"][index]}</div><strong>{name}</strong><span>{["Design", "Engineering", "Community"][index]}</span></section>)}</div></div>; break;
    case "Careers": content = <div className="bt-careers"><h3>Make something that matters.</h3><p>Bring your perspective.</p><div><span>All</span><span>Design</span><span>Engineering</span></div>{["Product designer", "Frontend engineer", "Content designer"].map(text => <section key={text}><strong>{text}</strong><span>Remote<ArrowUpRight /></span></section>)}</div>; break;
    case "Image Gallery": content = <div className="bt-gallery"><h3>A collection worth keeping.</h3><div><Photo scene="coast" /><aside>{["coast", "forest", "desert"].map(scene => <Photo key={scene} scene={scene} />)}</aside></div><strong>A slower kind of day</strong><p>Somewhere between the sky and the sea.</p></div>; break;
    case "CTA": content = <div className="bt-cta"><div><Mail /><h3>Your next good<br />idea starts here.</h3><p>Give it a little space. See where it takes you.</p></div><Action>Let&apos;s begin</Action></div>; break;
    case "Not Found": content = <div className="bt-empty-page"><div><strong>404</strong><h3>Let&apos;s take a<br />different path.</h3><p>There&apos;s still plenty to explore.</p><Action>Find your way home</Action></div><Photo scene="road" /></div>; break;
    case "App Shell": content = <div className="bt-app"><aside><Brand /><span>Your day</span><span>Projects</span><span>Updates</span><span>Preferences</span></aside><Agenda /></div>; break;
    case "Dashboard": content = <div className="bt-dashboard"><h3>Hello, Alex.</h3><div className="bt-dash-counts"><span>Projects in motion<strong>3</strong></span><span>Small steps completed<strong>15 / 24</strong></span></div>{projectNames.map((text, index) => <section key={text}><Folder /><span><strong>{text}</strong><i style={{ width: `${[70, 38, 83][index]}%` }} /></span><ArrowUpRight /></section>)}</div>; break;
    case "Settings": content = <div className="bt-settings"><h3>A space that feels like you.</h3><p>The small preferences that make your day easier.</p><strong>Your profile</strong><div><Field label="Your name" /><Field label="Email address" /></div><strong>Stay in the loop</strong><section>Project updates<Check /></section><section>A weekly perspective<i /></section><Action>Save preferences</Action></div>; break;
    case "Notifications": content = <div className="bt-notifications"><h3>Your little corner of updates.<Bell /></h3><p>2 things to catch up on.</p><div><span>All</span><span>Unread</span></div>{["A little hello from Riley", "One more step, complete", "Something worth sharing"].map(text => <section key={text}><i /><span><strong>{text}</strong><small>A thoughtful update from your team.</small></span><Check /></section>)}</div>; break;
    case "File Upload": content = <div className="bt-upload"><h3>Give your files a place to land.</h3><p>Choose your files, then send them on their way.</p><div><Upload /><strong>Drop them right here.</strong><p>Or choose files from your device.</p><span>Choose files</span><small>Up to 5 files, 10 MB each.</small></div></div>; break;
    case "Stats": content = <div className="bt-stats"><h3>A little progress, in perspective.</h3><div><dl>{["Projects in motion", "Tasks completed", "Focus time"].map((text, index) => <div key={text}><dt>{text}</dt><dd>{["12", "48", "32h"][index]}</dd></div>)}</dl><aside><span>This week&apos;s rhythm</span><div>{[3, 5, 4, 8, 6, 9, 7].map((value, index) => <i key={index} style={{ height: `${value * 9}px` }} />)}</div></aside></div></div>; break;
    case "Widgets": content = <div className="bt-timer"><h3>One thing at a time.</h3><strong>25<span>:</span>00</strong><b>Make a little progress</b></div>; break;
    case "Templates": content = block.slug === "studio-workspace" ? <div className="bt-composed-workspace"><div className="bt-app"><aside><Brand /><span>Your day</span><span>Projects</span><span>Updates</span></aside><Agenda /></div><div className="bt-mini-focus"><strong>One thing at a time.</strong><span>25:00</span><b>Make a little progress</b></div></div> : <div className="bt-composed-landing"><div className="bt-header"><Brand /><span>Features</span><span>Plans</span><Action>Get in touch</Action></div><div className="bt-hero"><div><strong>Good things need<br />a little room.</strong><p>A thoughtful space for good work.</p><Action>Meet your next chapter</Action></div><Photo scene="desert" /></div></div>; break;
  }
  return <div className="block-thumbnail" aria-hidden="true" data-family={block.family} data-category={block.category}>{content}</div>;
}
