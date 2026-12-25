"use client";

import { useState, type ReactNode } from "react";
import type { AuthMode } from "../ui/blocks/auth";
import { StudioAuth, ContrastAuth, PlayfulAuth } from "../ui/blocks/auth-variants";
import { NeonNotFound } from "../ui/neon-sign-404";
import { ChaiBreak404 } from "../ui/chai-break-404";
import { PavilionFooter } from "../ui/pavilion-footer";
import { BlueHourFooter } from "../ui/blocks/landscape-footers";
import { StudioFooter, ColonyFooter } from "../ui/blocks/playful-footers";
import { SkylineFooter } from "../ui/blocks/skyline-footer";
import { EdgeTabNavbar, GlassMorphNavbar, SignalNavbar } from "../ui/blocks/navbar-variants";
import { PlaygroundHero, OddkinHero, WovenHero, NeonHero } from "../ui/blocks/hero-variants";
import { WildseedBento, CurrentBento, RevenueBento, StudioBento, NeonBento } from "../ui/blocks/bento-variants";
import { SiteFooter, AnnouncementBar } from "../ui/blocks/navigation";
import { FeatureStory, LogoCloud, IntegrationDirectory, CallToAction } from "../ui/blocks/marketing";
import { ImageGallery, EmptyPage } from "../ui/blocks/content";
import { AppShell, WorkspaceOverview, SettingsPanel, NotificationInbox, FocusWidget } from "../ui/blocks/workspace";
import { StudioLanding, StudioWorkspace } from "../ui/blocks/templates";
import { StackedTestimonials, CollageTestimonials, PortraitTestimonials, InfiniteTestimonials } from "../ui/blocks/testimonial-variants";
import { GlassPricing, TicketPricing } from "../ui/blocks/pricing-variants";
import { FolderFaq, BubbleFaq, PosterFaq, AccordionFaq } from "../ui/blocks/faq-variants";
import { DotStats, PulseStats, PosterStats } from "../ui/blocks/stats-variants";
import { PosterAnnouncement, ReminderAnnouncement, SceneAnnouncement } from "../ui/blocks/announcement-variants";
import { EditorialContact, ChannelContact, SignalContact, PosterContact } from "../ui/blocks/contact-variants";
import { CollageTeam, FlipTeam, CharacterTeam, PosterTeam } from "../ui/blocks/team-variants";
import "../../styles/navbar-previews.css";

const landing = "/preview/blocks/studio-landing";
const links = [{ label: "Our approach", href: `${landing}#about` }, { label: "Features", href: `${landing}#features` }, { label: "Plans", href: `${landing}#pricing` }];
const navbarLinks = [
  { label: "Collections", href: "/blocks", description: "Browse the block library", current: true },
  { label: "Components", href: "/components", description: "Find a building block" },
  { label: "Guide", href: "/docs", description: "Installation and setup" },
];
const serviceBlocks = new Set(["integrations", "settings", "notifications", "app-shell", "studio-landing", "studio-workspace"]);
const authBlocks = new Set(["studio-auth", "contrast-auth", "playful-auth"]);
const heroBlocks = new Set(["playground-hero", "oddkin-hero", "woven-hero", "neon-hero"]);
authBlocks.forEach(slug => serviceBlocks.add(slug));
["poster-announcement", "reminder-announcement", "scene-announcement", "editorial-contact", "channel-contact", "signal-contact", "poster-contact"].forEach(slug => serviceBlocks.add(slug));
export function BlockDemo({ slug, controls = true, theme = "auto" }: { slug: string; controls?: boolean; theme?: "light" | "dark" | "auto" }) {
  const [failure, setFailure] = useState(false), [status, setStatus] = useState(""), [authMode, setAuthMode] = useState<AuthMode>(slug === "playful-auth" ? "sign-up" : "sign-in");
  async function service() { await new Promise(resolve => setTimeout(resolve, 450)); if (failure) throw new Error("This is a demo error. Switch to Success and try again."); }
  const chosen = (plan: string, billing: string) => setStatus(`Demo: ${plan} selected with ${billing} billing. No purchase was made.`);
  let content: ReactNode;
  switch (slug) {
    case "dot-stats": content = <DotStats />; break;
    case "pulse-stats": content = <PulseStats />; break;
    case "poster-stats": content = <PosterStats />; break;
    case "poster-announcement": content = <PosterAnnouncement onAction={service} />; break;
    case "reminder-announcement": content = <ReminderAnnouncement onAction={service} />; break;
    case "scene-announcement": content = <SceneAnnouncement onAction={service} />; break;
    case "editorial-contact": content = <EditorialContact onSubmit={service} successMessage="Message preview complete." />; break;
    case "channel-contact": content = <ChannelContact onSubmit={service} successMessage="Message preview complete." />; break;
    case "signal-contact": content = <SignalContact onSubmit={service} successMessage="Message preview complete." />; break;
    case "poster-contact": content = <PosterContact onSubmit={service} successMessage="Message preview complete." />; break;
    case "collage-team": content = <CollageTeam />; break;
    case "flip-team": content = <FlipTeam />; break;
    case "character-team": content = <CharacterTeam />; break;
    case "poster-team": content = <PosterTeam />; break;
    case "stacked-testimonials": content = <StackedTestimonials />; break;
    case "collage-testimonials": content = <CollageTestimonials />; break;
    case "portrait-testimonials": content = <PortraitTestimonials />; break;
    case "infinite-testimonials": content = <InfiniteTestimonials />; break;
    case "glass-pricing": content = <GlassPricing onChoose={async () => { await service(); }} />; break;
    case "ticket-pricing": content = <TicketPricing onChoose={async () => { await service(); }} />; break;
    case "folder-faq": content = <FolderFaq />; break;
    case "bubble-faq": content = <BubbleFaq />; break;
    case "poster-faq": content = <PosterFaq />; break;
    case "accordion-faq": content = <AccordionFaq />; break;
    case "blue-hour-footer": content = <BlueHourFooter theme={theme} homeHref={landing} groups={[
      { title: "Collections", links: [{ label: "All objects", href: "/preview/blocks/image-gallery" }, { label: "For the home", href: `${landing}#features` }, { label: "Small editions", href: "/blocks/category/pricing" }, { label: "The journal", href: "/blocks/category/blog" }] },
      { title: "Our studio", links: [{ label: "Our story", href: `${landing}#about` }, { label: "Our work", href: `${landing}#features` }, { label: "The people", href: "/blocks/category/team" }, { label: "Join the studio", href: "/blocks/category/careers" }] },
      { title: "Here to help", links: [{ label: "Questions", href: `${landing}#about` }, { label: "Get in touch", href: `${landing}#contact` }, { label: "Care guide", href: "/blocks/category/blog" }, { label: "Plan a visit", href: `${landing}#contact` }] }
    ]} socialLinks={[{label: "Journal", href: "/blocks/category/blog"}, {label: "People", href: "/blocks/category/team"}, {label: "Contact", href: `${landing}#contact`}]} onSubscribe={service} successMessage="Demo complete. No email was subscribed." />; break;
    case "studio-footer": content = <StudioFooter theme={theme} homeHref={landing} careers={{ label: "Good people.\nGreat work.", href: "/blocks/category/careers" }} office={"A little studio.\nNew Delhi, India."} officeHref={`${landing}#contact`} contactAction={{ label: "Start a conversation", href: `${landing}#contact` }} groups={[{ title: "Around the studio", links: [{ label: "Journal", href: "/blocks/category/blog" }, { label: "Work", href: `${landing}#features` }, { label: "People", href: "/blocks/category/team" }] }]} />; break;
    case "colony-footer": content = <ColonyFooter theme={theme} homeHref={landing} groups={[{ title: "Make together", links }, { title: "Take a look", links: [{ label: "Selected work", href: `${landing}#features` }, { label: "The journal", href: "/blocks/category/blog" }, { label: "Open roles", href: "/blocks/category/careers" }] }, { title: "Around here", links: [{ label: "The people", href: "/blocks/category/team" }, { label: "Questions", href: `${landing}#about` }, { label: "Get in touch", href: `${landing}#contact` }] }]} support={{ label: "Help & support", href: `${landing}#contact` }} />; break;
    case "skyline-footer": content = <SkylineFooter theme={theme} linkGroups={[{ title: "Quick links", links: [{ name: "Projects", href: `${landing}#features` }, { name: "About", href: `${landing}#about` }, { name: "Journal", href: "/blocks/category/blog" }, { name: "Contact", href: `${landing}#contact` }] }]} />; break;
    case "studio-auth": case "contrast-auth": case "playful-auth": {
      const Auth = { "studio-auth": StudioAuth, "contrast-auth": ContrastAuth, "playful-auth": PlayfulAuth }[slug];
      content = <Auth mode={authMode} onModeChange={setAuthMode} onSubmit={service} providers={[{ id: "passkey", label: "Continue with passkey" }, { id: "provider", label: "Demo identity provider" }]} onProvider={service} successMessage="Demo complete. No account was created or authenticated." />; break;
    }
    case "neon-sign-404": content = <NeonNotFound homeHref={landing} sound={false} />; break;
    case "chai-break-404": content = <ChaiBreak404 homeHref={landing} sound={false} />; break;
    case "pavilion-footer": content = <PavilionFooter />; break;
    case "playground-hero": content = <PlaygroundHero />; break;
    case "oddkin-hero": content = <OddkinHero />; break;
    case "woven-hero": content = <WovenHero />; break;
    case "neon-hero": content = <NeonHero />; break;
    case "signal-navbar": content = <div className="nb-demo nb-demo-signal"><SignalNavbar homeHref="/blocks/category/navbar" links={navbarLinks} defaultOpen /></div>; break;
    case "glass-morph-navbar": content = <div className="nb-demo nb-demo-glass"><GlassMorphNavbar homeHref="/blocks/category/navbar" links={navbarLinks} /></div>; break;
    case "edge-tab-navbar": content = <div className="nb-demo nb-demo-edge"><EdgeTabNavbar homeHref="/blocks/category/navbar" links={navbarLinks}><div className="nb-demo-edge-copy"><h2>Project index</h2><p>Use the edge tab to browse.</p></div></EdgeTabNavbar></div>; break;
    case "site-footer": content = <SiteFooter groups={[{ title: "Explore", links }, { title: "Say hello", links: [{ label: "Contact", href: `${landing}#contact` }, { label: "The journal", href: "/blocks/category/blog" }, { label: "The team", href: "/blocks/category/team" }] }]} />; break;
    case "announcement": content = <AnnouncementBar link={{ label: "Take a look", href: landing }} onDismiss={() => setStatus("Announcement dismissed. Reset the preview to bring it back.")} />; break;
    case "feature-story": content = <FeatureStory />; break;
    case "wildseed-bento": content = <WildseedBento action={{ label: "Explore our world", href: `${landing}#about` }} />; break;
    case "current-bento": content = <CurrentBento action={{ label: "Find your next move", href: "/preview/blocks/image-gallery" }} />; break;
    case "revenue-bento": content = <RevenueBento action={{ label: "Explore the workspace", href: "/preview/blocks/workspace-overview" }} />; break;
    case "studio-bento": content = <StudioBento action={{ label: "Start something", href: `${landing}#contact` }} projects={[
      { name: "A brighter start", category: "Brand identity", href: `${landing}#features`, art: "sun", color: "lime" },
      { name: "Good company", category: "Digital experience", href: "/preview/blocks/playground-hero", art: "smile", color: "pink" },
      { name: "Fresh perspective", category: "Art direction", href: "/preview/blocks/image-gallery", art: "eye", color: "yellow" },
    ]} />; break;
    case "neon-bento": content = <NeonBento action={{ label: "Step inside", href: `${landing}#about` }} />; break;
    case "logo-cloud": content = <LogoCloud />; break;
    case "integrations": content = <IntegrationDirectory onToggle={service} />; break;
    case "image-gallery": content = <ImageGallery />; break;
    case "call-to-action": content = <CallToAction action={{ label: "Let's begin", href: `${landing}#get-started` }} />; break;
    case "empty-page": content = <EmptyPage action={{ label: "Find your way home", href: landing }} />; break;
    case "app-shell": content = <AppShell onSave={service} onCreate={() => setStatus("Demo: connect your project creation flow in onCreate.")} onOpen={project => setStatus(`Demo: ${project.name} selected. Connect your project route in onOpen.`)} />; break;
    case "workspace-overview": content = <WorkspaceOverview onCreate={() => setStatus("Demo: connect your project creation flow in onCreate.")} onOpen={project => setStatus(`Demo: ${project.name} selected.`)} />; break;
    case "settings": content = <SettingsPanel onSave={service} />; break;
    case "notifications": content = <NotificationInbox onRead={service} />; break;
    case "focus-widget": content = <FocusWidget />; break;
    case "studio-landing": content = <StudioLanding onSubscribe={service} onContact={service} onChoosePlan={chosen} />; break;
    case "studio-workspace": content = <StudioWorkspace onSave={service} />; break;
    default: return <p>Preview not available.</p>;
  }
  return <div className="block-demo" onClickCapture={event => { if (heroBlocks.has(slug) && event.target instanceof Element && event.target.closest("a")) event.preventDefault(); }} onAuxClickCapture={event => { if (heroBlocks.has(slug) && event.target instanceof Element && event.target.closest("a")) event.preventDefault(); }}>{controls && serviceBlocks.has(slug) && <div className="block-demo-controls"><label>Callback result<select value={failure ? "failure" : "success"} onChange={event => setFailure(event.target.value === "failure")}><option value="success">Success</option><option value="failure">Failure</option></select></label>{authBlocks.has(slug) && <label>Auth flow<select value={authMode} onChange={event => setAuthMode(event.target.value as AuthMode)}><option value="sign-in">Sign in</option><option value="sign-up">Create account</option><option value="recover">Recover password</option><option value="verify">Verify code</option></select></label>}</div>}{content}<div className="block-demo-status" aria-live="polite">{status && <p>{status}</p>}</div></div>;
}
