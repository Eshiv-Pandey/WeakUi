"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, Menu, X, Zap } from "lucide-react";
import { Inquiry, Questions, SiteImage, useSite, type SiteProps } from "./site";
import { faqs, notes, packages, portrait, projects, reviews } from "./maren-data";
import "../../../../styles/maren-portfolio.css";

export type MarenPortfolioProps = SiteProps;
const home = "#maren/";
const links = ["Work", "Services", "About", "Notes", "Contact"];

function PageLinks({ current }: { current?: string }) {
  return links.map(label => <a key={label} href={home + label.toLowerCase()}
    aria-current={current === label.toLowerCase() ? "page" : undefined}>{label}</a>);
}
function ButtonLink({ to = "contact", children = "Book a call", icon = <Calendar size={16} /> }: {
  to?: string; children?: ReactNode; icon?: ReactNode;
}) {
  return <a className="mp-button" href={home + to}>{icon}<span>{children}</span></a>;
}
function MenuBar({ current }: { current: string }) {
  const [expanded, setExpanded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  return <header className="mp-bar" data-expanded={expanded}
    onClick={event => { if ((event.target as Element).closest("a")) setExpanded(false); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}
    onKeyDown={event => { if (event.key === "Escape" && expanded) { setExpanded(false); button.current?.focus(); } }}>
    <a href={home} aria-label="Maren home"><SiteImage src={portrait} eager /></a>
    <button ref={button} type="button" aria-label={expanded ? "Close menu" : "Open menu"} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
      {expanded ? <X /> : <Menu />}</button>
    <nav id={id} aria-label="Portfolio"><PageLinks current={current} /><ButtonLink /></nav>
  </header>;
}

function Masthead() {
  return <section className="mp-hero" onPointerMove={event => {
    if (event.currentTarget.closest("[data-paused=true]")) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--glow-x", 50 + ((event.clientX - bounds.left) / bounds.width - .5) * 18 + "%");
  }} onPointerLeave={event => event.currentTarget.style.removeProperty("--glow-x")}>
    <h1>Maren</h1>
    <div><p>Brand and web designer for<br />independent businesses</p>
      <div><ButtonLink /><ButtonLink to="selected" icon={<Zap size={16} fill="currentColor" />}>View projects</ButtonLink></div>
    </div>
  </section>;
}

function SectionTitle({ label, title, sub, children }: { label: string; title: string; sub: string; children: ReactNode }) {
  return <div className="mp-section-title">
    <div><small className="mp-label">{label}</small><h2>{title} <span>{sub}</span></h2></div>
    <div>{children}</div>
  </div>;
}
function ProjectGrid({ all = false }: { all?: boolean }) {
  return <div className="mp-project-grid">{projects.slice(0, all ? undefined : 4).map(project =>
    <a key={project.slug} href={home + "work/" + project.slug} data-reveal>
      <div><h3>{project.name}</h3><small>{project.service}</small></div>
      <figure><SiteImage src={project.images[0]} /><ArrowUpRight /></figure>
      <p>{project.description}</p>
    </a>)}</div>;
}
function Services({ jump }: { jump: boolean }) {
  return <section className="mp-services" data-destination={jump || undefined} tabIndex={-1}>
    <SectionTitle label="Services" title="Three ways" sub="to work together.">
      <p>Clear deliverables, timelines and a fixed price. If you’re still figuring out the scope, we can talk it through.</p>
    </SectionTitle>
    <div className="mp-service-list">{packages.map(([name, description, price, image], i) =>
      <article key={name}>
        <div><small>{name}</small><h3>{description}</h3>
          <p>From <b>{price}</b>{i === 2 && " / month"}</p>
          <ButtonLink to={"contact/" + i} icon={<ArrowUpRight size={16} />}>Discuss {name.toLowerCase()}</ButtonLink>
        </div>
        <figure><SiteImage src={image} alt={name + " process"} /></figure>
      </article>)}</div>
  </section>;
}
function Reviews({ motion }: { motion: ReactNode }) {
  return <section className="mp-reviews">
    <SectionTitle label="Client notes" title="What it’s like" sub="on the other side.">
      <p>From the people who launched their first collection, opened a studio or made a small shop easier to use.</p>{motion}</SectionTitle>
    <div className="mp-marquee" role="region" aria-label="Client testimonials" tabIndex={0}>{[0, 3].map(start => <div key={start}>
      {[0, 1].map(pass => <div key={pass} aria-hidden={pass === 1}>
        {reviews.map((_, index) => {
          const [quote, name, company, image] = reviews[(index + start) % reviews.length];
          return <blockquote key={name}><p>{quote}</p><footer><div>{name}<span>{company}</span></div><SiteImage src={image} /></footer></blockquote>;
        })}
      </div>)}
    </div>)}</div>
  </section>;
}
function NoteList({ all = false }: { all?: boolean }) {
  return <div className="mp-note-list">{notes.slice(0, all ? undefined : 3).map(note =>
    <a key={note.slug} href={home + "notes/" + note.slug} data-reveal>
      <SiteImage src={note.image} />
      <div><small>{note.topic}</small><h3>{note.title}</h3></div><small>2 min read</small><ArrowUpRight size={20} />
    </a>)}</div>;
}
function FAQ() {
  return <section className="mp-faq">
    <div><small className="mp-label">FAQ</small><h2>Before we <span>get started.</span></h2>
      <p>Have a different question?</p><ButtonLink icon={<ArrowUpRight size={16} />}>Get in touch</ButtonLink></div>
    <Questions rows={faqs} />
  </section>;
}
function PortfolioHome({ view, motion }: { view: string; motion: ReactNode }) {
  return <>
    <Masthead />
    <section className="mp-work" tabIndex={-1} data-destination={view === "selected" || undefined}>
      <SectionTitle label="Selected work" title="Recent projects" sub="and their stories.">
        <p>Identities and websites for makers, shops and studios. A few decisions behind each design.</p>
        <ButtonLink to="work" icon={<ArrowUpRight size={16} />}>All projects</ButtonLink>
      </SectionTitle>
      <ProjectGrid />
    </section>
    <Services jump={view === "services"} />
    <Reviews motion={motion} />
    <section className="mp-notes">
      <SectionTitle label="Notebook" title="Field notes" sub="for founders.">
        <p>Short reads about getting a design project off the ground and keeping it moving.</p>
        <ButtonLink to="notes" icon={<ArrowUpRight size={16} />}>All notes</ButtonLink>
      </SectionTitle>
      <NoteList />
    </section>
    <FAQ />
  </>;
}

function Footer({ email }: { email: string }) {
  return <footer className="mp-foot">
    <div><h2>Something in mind?<br />Let’s talk.</h2><ButtonLink>Book a free call</ButtonLink></div>
    <div>
      <div><a href={home}>Maren</a><p>Independent designer in Brighton. Helping small teams find their voice and a home online.</p></div>
      <nav aria-label="Portfolio footer"><b>Pages</b><PageLinks /></nav>
      <div><b>Legal</b><a href={home + "privacy"}>Privacy policy</a><a href={home + "terms"}>Terms of use</a></div>
      <div><b>Contact</b><a href={"mailto:" + email}>{email}</a><a href={home + "contact"}>Enquire <ArrowUpRight size={14} /></a></div>
    </div>
  </footer>;
}
function PageTitle({ start, end }: { start: string; end: string }) {
  return <h1 className="mp-title">{start} <span>{end}</span></h1>;
}
function About() {
  return <section className="mp-inner">
    <PageTitle start="About" end="me." />
    <div className="mp-split">
      <aside><SiteImage src={portrait} eager /><h2>Hi, I’m Maren. <span>I make brands and websites for small teams.</span></h2>
        <ButtonLink /></aside>
      <div className="mp-story">
        <h2>My story</h2>
        <p>I grew up above a family-run bookshop on the south coast. My first design job was lettering a window every Thursday after school. I still love watching someone stop, look and come through the door.</p>
        <p>After six years at two design studios, I went independent in 2021. I work directly with founders, usually on one launch at a time, with a small group of writers, photographers and developers I trust.</p>
        <h2>Working with me</h2>
        <div className="mp-principles">{[
          ["Agree on a price first", "Before the first sketch, you know what you’ll get and what it will cost."],
          ["See work every Friday", "A short video and a prototype keep everyone in the loop."],
          ["Take the files with you", "Your working files come with a recorded walkthrough and time for questions."],
        ].map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
        <h2>Experience</h2>
        <dl>{[["Independent designer", "Brighton", "2021 to now"], ["Senior designer", "South Bank Press", "2018 to 2021"], ["Designer", "Kite Studio", "2015 to 2018"]].map(([role, place, date]) =>
          <div key={role}><dt>{role}<span>{place}</span></dt><dd>{date}</dd></div>)}</dl>
        <h2>Tools I use</h2><p>Figma, Illustrator, After Effects, Framer and a wall of tracing paper.</p>
      </div>
    </div>
  </section>;
}
function Contact({ email, onContact, selected }: Required<Pick<SiteProps, "email">> & Pick<SiteProps, "onContact"> & { selected?: string }) {
  return <>
    <section className="mp-inner">
      <PageTitle start="Let’s" end="talk." />
      <div className="mp-split">
        <div><h2>Hello there.</h2><p>Tell me about your idea and a good time to meet. I’ll reply with a few openings for a free 20-minute conversation.</p>
          <h3>Prefer email?</h3><a href={"mailto:" + email}>{email}</a>
          <h3>What happens next</h3>
          <ol><li>We compare calendars.</li><li>You walk me through your idea.</li><li>I send a scope, timeline and price.</li></ol>
        </div>
        <Inquiry email={email} onContact={onContact} services={packages.map(([label]) => label)} initial={selected} />
      </div>
    </section><FAQ />
  </>;
}
function Reading({ title, back, children, info }: { title: string; back: string; children: ReactNode; info: ReactNode }) {
  return <article className="mp-inner mp-split">
    <aside><a className="mp-back" href={home + back} aria-label={"Back to " + back}><ArrowLeft /></a><h1>{title}</h1>{info}</aside>
    <div className="mp-story">{children}</div>
  </article>;
}
function NextLink({ to, name, kind }: { to: string; name: string; kind: string }) {
  return <a className="mp-next" href={home + to}><small>Next {kind}</small><span>{name} <ArrowRight size={18} /></span></a>;
}
function Project({ index }: { index: number }) {
  const project = projects[index], next = projects[(index + 1) % projects.length];
  return <Reading title={project.name} back="work" info={<>
    <p>{project.description}</p><dl>{[["Service", project.service], ["Year", project.year], ["Design", "Maren Reed"]].map(([term, value]) =>
      <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl></>}>
    <SiteImage src={project.images[0]} alt={project.name + " project"} eager />
    <h2>The challenge</h2><p>{project.problem}</p>
    <h2>The design</h2><p>{project.approach}</p>
    <h2>After launch</h2><p>{project.outcome}</p>
    <div className="mp-pair">{project.images.slice(1).map((src, i) =>
      <SiteImage key={src} src={src} alt={project.name + " detail " + (i + 1)} />)}</div>
    <NextLink kind="project" to={"work/" + next.slug} name={next.name} />
  </Reading>;
}
function Note({ index }: { index: number }) {
  const note = notes[index], next = notes[(index + 1) % notes.length];
  return <Reading title={note.title} back="notes" info={<small>{note.topic} · 2 min read</small>}>
    <SiteImage src={note.image} alt="" eager />
    <p>{note.intro}</p>
    {note.sections.map(([title, copy], i) => <section key={title}><h2>{i + 1}. {title}</h2><p>{copy}</p></section>)}
    <NextLink kind="note" to={"notes/" + next.slug} name={next.title} />
  </Reading>;
}
function Policy({ privacy, email }: { privacy: boolean; email: string }) {
  const sections = privacy ? [
    ["The inquiry form", "The form prepares a draft with your name, email and project details. Your mail app handles the message if you decide to send it."],
    ["Project correspondence", "I use your message to respond to your enquiry, prepare a quote and keep track of our conversation. I don’t add you to a mailing list."],
    ["Your choices", "You can ask for a copy of your correspondence or request its deletion at the address below."],
  ] : [
    ["Viewing the work", "You can share links to these project pages. Ask before reproducing any work, client marks or photography in your own materials."],
    ["Starting a project", "The prices on this site are starting points. A project begins once we both agree in writing on the scope, schedule and fee."],
    ["Licences", "Third-party photographs, software and fonts are covered by their own licences. Specific rights and deliverables are listed in the project agreement."],
  ];
  return <article className="mp-inner mp-split">
    <aside><h1>{privacy ? "Privacy policy" : "Terms of use"}</h1><p>Updated December 2026</p></aside>
    <div className="mp-story">{sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <h2>Questions?</h2><a href={"mailto:" + email}>{email}</a></div>
  </article>;
}

export function MarenPortfolio({ email = "hello@maren.example", className = "", appearance = "polished", id, onContact }: MarenPortfolioProps) {
  const { root, view, motion, paused } = useSite("maren");
  const [section, slug] = view.split("/");
  const project = projects.findIndex(item => item.slug === slug);
  const note = notes.findIndex(item => item.slug === slug);
  const front = !view || view === "selected" || view === "services";
  return <div className={`wu-site mp-site ${className}`} id={id} ref={root} tabIndex={-1} data-paused={paused} data-appearance={appearance}>
    <MenuBar current={section} />
    <div className="mp-pages" key={front ? "home" : view} data-appear={!front || undefined}>
      {section === "work" ? project >= 0 ? <Project index={project} /> :
        <section className="mp-inner"><PageTitle start="All" end="projects." /><ProjectGrid all /></section> :
        section === "notes" ? note >= 0 ? <Note index={note} /> :
        <section className="mp-inner"><PageTitle start="Notes" end="for founders." /><NoteList all /></section> :
        section === "about" ? <About /> :
        section === "contact" ? <Contact email={email} onContact={onContact} selected={packages[Number(slug)]?.[0]} /> :
        section === "privacy" || section === "terms" ? <Policy email={email} privacy={section === "privacy"} /> :
        <PortfolioHome view={view} motion={motion} />}
    </div>
    <Footer email={email} />
  </div>;
}
