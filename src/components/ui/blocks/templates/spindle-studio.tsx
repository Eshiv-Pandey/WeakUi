"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { Inquiry, Questions, SiteImage, useSite, type SiteProps } from "./site";
import { disciplines, studioQuestions, voices, work } from "./spindle-data";
import { Ribbon } from "./ribbon";
import "../../../../styles/spindle-studio.css";

export type SpindleStudioProps = SiteProps;
const home = "#spindle/";
const pages = ["Work", "Services", "About", "Contact"];
const studio = "/art/templates/workroom.webp";
const stage = "/art/templates/set.webp";
const number = (i: number) => String(i + 1).padStart(2, "0");

function Links({ view }: { view?: string }) {
  return pages.map(label => <a key={label} href={home + label.toLowerCase()}
    aria-current={view === label.toLowerCase() ? "page" : undefined}>{label}</a>);
}
function Action({ to = "contact", children = "Start a project" }: { to?: string; children?: ReactNode }) {
  return <a className="sp-action" href={home + to}>{children}<span><ArrowUpRight size={16} /></span></a>;
}
function Navigation({ view, motion }: { view: string; motion: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  return <header className="sp-head" onClick={event => {
    if ((event.target as Element).closest("a")) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <a className="sp-logo" href={home} aria-label="Spindle home">spindle<sup>®</sup></a>
    <div>{motion}<Action />
      <button ref={trigger} type="button" className="sp-menu" aria-controls={id} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </div>
    <nav aria-label="Studio" id={id} data-open={open}><Links view={view} /></nav>
  </header>;
}
function Footer({ email, paused }: { email: string; paused: boolean }) {
  const id = useId();
  return <footer className="sp-foot">
    <div><div><small>Have something in mind?</small><a href={"mailto:" + email}>{email}</a></div>
      <a href={home}>Back to the top ↑</a></div>
    <div className="sp-loop">
      <svg viewBox="-625 -297 1250 594" aria-hidden="true">
        <path id={id} d="M0 0 C-160 -260 -326 -302 -484 -192 C-650 -64 -572 232 -352 232 C-175 232 -93 139 0 0 C160 -260 326 -302 484 -192 C650 -64 572 232 352 232 C175 232 93 139 0 0 Z"
          pathLength={3600} stroke="currentColor" strokeWidth={96} fill="none" />
        <text dy="15" fill="var(--sp-ink)">
          <textPath href={"#" + id} textLength="7200" lengthAdjust="spacingAndGlyphs">
            {!paused && <animate attributeName="startOffset" from="-100%" to="0%" dur="56s" repeatCount="indefinite" />}
            {("Let’s make something together ✦ Spindle Studio ✦ ").repeat(8)}
          </textPath>
        </text>
      </svg>
      <a aria-label="Start a project" href={home + "contact"}><ArrowUpRight /><span>Start a project</span></a>
    </div>
    <div><span>© 2026 Spindle Studio</span><nav aria-label="Studio footer"><Links /></nav></div>
  </footer>;
}
function Testimonials() {
  const [index, setIndex] = useState(0);
  function change(delta: number) { setIndex(i => (i + voices.length + delta) % voices.length); }
  return <section className="sp-quotes">
    <div><h2>Nice things,<br />said out loud.</h2><p>People we’ve made things with, in their own words.</p></div>
    <div><div className="sp-deck" aria-live="polite">
      {[2, 1, 0].map(offset => {
        const card = (index + offset) % voices.length;
        const [quote, name, role, src] = voices[card];
        return <button key={offset} type="button" onClick={() => change(1)} disabled={offset !== 0} aria-hidden={offset !== 0}
          data-card={offset} style={{ background: ["var(--sp-oat)", "var(--sp-peach)", "#acd8eb", "var(--sp-lilac)", "var(--sp-pop)"][card] }}>
          <SiteImage src={src} /><span key={name} data-appear>“{quote}”<small><b>{name}</b>{role}</small></span>
        </button>;
      })}
    </div>
    <div className="sp-controls">
      <button type="button" onClick={() => change(-1)} aria-label="Previous testimonial"><ArrowLeft /></button>
      {number(index)} / 05
      <button type="button" onClick={() => change(1)} aria-label="Next testimonial"><ArrowRight /></button>
    </div></div>
  </section>;
}
function StudioHome({ paused, intro }: { paused: boolean; intro: boolean }) {
  return <>
    <section className="sp-hero">
      <h1>spindle</h1>
      <Ribbon paused={paused} />
      <p>Design, film and digital for brands with a story worth spinning.</p>
      <a href={home + "intro"}>Scroll to discover <span><ArrowDown size={18} /></span></a>
    </section>
    <section className="sp-intro" tabIndex={-1} data-destination={intro || undefined} data-reveal>
      <h2>We <SiteImage src={work[4].lead} /> weave colour, film and type <SiteImage src={work[1].lead} /> into stories that stay <SiteImage src={work[2].lead} /> with you.</h2>
      <div><p>Spindle is a small crew of designers, directors and developers in Bristol. We make everything from the label on the bottle to the film that gets you to pick it up.</p><Action to="about">Inside the studio</Action></div>
    </section>
    <section className="sp-showcase">
      <div className="sp-heading"><h2>Recent work</h2><p>Four stories we keep coming back to.</p><Action to="work">Every project</Action></div>
      <div className="sp-stack">{work.slice(0, 4).map((project, i) =>
        <a key={project.id} className="sp-project" href={home + "work/" + project.id} style={{ background: project.color }} data-inverse={i === 3}>
          <figure><SiteImage src={project.lead} /><span>{project.year}</span></figure>
          <div><div>{number(i)}<SiteImage src={project.second} /></div>
            <div><h3>{project.name}</h3><p>{project.caption}</p></div>
            <div><span>{project.field}</span><ArrowUpRight /></div>
          </div>
        </a>)}</div>
    </section>
    <section className="sp-offer">
      <div className="sp-heading"><h2>What we make</h2><p>Four disciplines, one team. Pick one or put them all to work.</p></div>
      <div className="sp-swatches">{disciplines.map(([title, copy], i) =>
        <a href={home + "services"} data-reveal key={title}><SiteImage src={work[i].second} /><h3>{title}</h3>
          <p>{copy}</p><ArrowUpRight /></a>)}</div>
    </section>
    <Testimonials />
  </>;
}
function Archive() {
  const [active, setActive] = useState<number>();
  return <>
    <section className="sp-archive">
      <div className="sp-heading"><h1>Work<sup>(06)</sup></h1><p>Our favourite collaborations across design, motion and the web.</p></div>
      <div onMouseLeave={() => setActive(undefined)} onBlur={() => setActive(undefined)}>
        {work.map((project, i) => <a key={project.id} href={home + "work/" + project.id}
          onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
          <b>{project.name}</b><span>{project.field}</span>{project.year}<ArrowUpRight /></a>)}
        {active !== undefined && <div className="sp-hover" key={active} style={{ top: (active / work.length) * 100 + "%" }}>
          <SiteImage src={work[active].lead} />
        </div>}
      </div>
    </section>
    <section className="sp-grid"><h2>In detail.</h2><div>
      {work.map(project => <a data-reveal href={home + "work/" + project.id} key={project.id}>
        <figure><SiteImage src={project.lead} /></figure>
        <h3>{project.name} <ArrowUpRight /></h3><p>{project.caption}</p>
      </a>)}
    </div></section>
  </>;
}
function CaseStudy({ index }: { index: number }) {
  const project = work[index], next = work[(index + 1) % work.length];
  return <article className="sp-case" style={{ background: project.color }} data-inverse={index === 3}>
    <section>
      <div><a href={home + "work"}>← All work</a><h1>{project.name}</h1><h2>{project.caption}</h2>
        <dl>{[["Client", project.name], ["Year", project.year], ["Category", project.field]].map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </div>
      <figure><SiteImage src={project.lead} alt={project.name + " campaign"} eager /></figure>
    </section>
    <section className="sp-process">
      <div><h3>The brief</h3><p>{project.brief}</p></div>
      <div><h3>Our approach</h3><p>{project.process}</p></div>
      <div data-reveal>{[project.second, project.third, project.lead].map((src, i) =>
        <SiteImage key={src} src={src} alt={project.name + " study " + number(i)} />)}</div>
    </section>
    <section><h2>{project.result}</h2><div>{project.numbers.map(n => <span key={n}>{n}</span>)}</div></section>
    <a className="sp-next" href={home + "work/" + next.id}>
      <small>Next project</small><SiteImage src={next.lead} />{next.name}<ArrowRight /></a>
  </article>;
}
function Services() {
  return <>
    <section className="sp-heading sp-wide"><h1>The lineup.</h1><p>Take us from the very first sketch to launch night, or invite us in for one chapter.</p></section>
    <section className="sp-lineup"><h2>In the studio</h2>
      <div>{disciplines.map(([label, , ...list], i) =>
        <article key={label}><h3><SiteImage src={work[i].second} />{label}</h3>{list.map((item, n) =>
          <div key={item}>{item}<small>{number(n)}</small></div>)}</article>)}</div>
    </section>
    <section className="sp-steps"><h2>From a thread<br /> to a story.</h2>
      <div className="sp-swatches">{[
        ["Listen", "First we meet the people around the project and find the thread that connects them."],
        ["Sketch", "We put two or three directions on the table and find out which feels most like you."],
        ["Produce", "The chosen idea goes into production. You see the work in progress every week."],
        ["Release", "We test, package the files, train your team and stick around for opening night."],
      ].map(([title, copy], i) => <article key={title} data-reveal>
        <small>Step {number(i)}</small><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </section>
    <section className="sp-rates"><h2>Ways to work.</h2>
      <div>{[["Sprint", "One focused week", "$3,500"], ["Launch", "A complete identity", "$14,000"], ["Partner", "A reserved week each month", "$4,500 / mo"]].map(([label, what, price]) =>
        <article key={label}><h3>{label}</h3><p>{what}</p><b>From {price}</b><Action>Request a quote</Action></article>)}</div>
    </section>
    <section className="sp-faq"><h2>Good<br />questions.</h2><Questions rows={studioQuestions} /></section>
  </>;
}

function About() {
  return <>
    <section className="sp-about">
      <div><div><h1>Small team.<br />Long threads.</h1>
        <p>We started Spindle in a borrowed room above a print shop. Today we share an old workshop, a very long table and an appetite for making things by hand.</p><Action>Work with us</Action></div>
        <figure><SiteImage src={stage} alt="Coloured light stands in the studio" eager /><figcaption>Behind the scenes ↗</figcaption></figure>
      </div>
      <SiteImage src={studio} alt="The studio workroom" />
      <h2>Inside Spindle.</h2>
      <div className="sp-swatches">{[["11", "people on the team"], ["7", "years together"], ["28", "projects last year"], ["1", "resident rescue cat"]].map(([n, label]) =>
        <article key={label}><h3>{n}</h3>{label}</article>)}</div>
    </section>
    <section className="sp-beliefs"><h2>Things we value.</h2>
      <div>{["A good question.", "Colour with intent.", "Care in the details.", "Work that lasts.", "A proper lunch."].map(text =>
        <span key={text}>{text}</span>)}</div></section>
    <section className="sp-team"><h2>The people.</h2><div>
      {[
        ["Mika Wood", "Creative director", "/art/templates/gold.webp"],
        ["Ellis Ray", "Film director", "/art/templates/check.webp"],
        ["Jo Chen", "Designer", "/art/templates/ivory.webp"],
        ["Lena Stone", "Producer", "/art/templates/beige.webp"],
      ].map(([person, role, portrait]) =>
        <article key={person} data-reveal><SiteImage src={portrait} /><h3>{person}</h3>{role}</article>)}</div></section>
    <section className="sp-press"><h2>On the shelf.</h2>
      <div>{["Independent Design Annual", "The Print Edit", "West Country Film Club", "New Type Review"].map((title, i) =>
        <p key={title}>{title}<span>{work[i].name}</span>{work[i].year}</p>)}</div></section>
  </>;
}

function Contact({ email, onContact }: Required<Pick<SiteProps, "email">> & Pick<SiteProps, "onContact">) {
  return <>
    <section className="sp-contact"><h1>Spin us a yarn.</h1>
      <Inquiry studio onContact={onContact} email={email} services={disciplines.map(([title]) => title)} />
      <div><a href={"mailto:" + email}>{email}</a><span>Bristol, UK</span><span>Monday to Friday, 9 to 5</span></div>
    </section>
    <section className="sp-ways"><h2>Other ways in.</h2>
      <div>{["Join the team", "Press enquiries", "Stop by for tea"].map(subject =>
        <a href={"mailto:" + email + "?subject=" + encodeURIComponent(subject)} key={subject}>
          <h3>{subject}</h3><span>{email}</span><ArrowUpRight /></a>)}</div></section>
  </>;
}

export function SpindleStudio({ email = "hello@spindle.example", className = "", appearance = "polished", id, onContact }: SpindleStudioProps) {
  const { root, view, motion, paused } = useSite("spindle");
  const index = work.findIndex(project => view === "work/" + project.id);
  return <div className={`wu-site sp-site ${className}`} id={id} ref={root} tabIndex={-1} data-paused={paused} data-appearance={appearance}>
    <Navigation view={view} motion={motion} />
    <div className="sp-pages" key={view === "intro" ? "" : view}>
      {index >= 0 ? <CaseStudy index={index} /> :
        view === "work" ? <Archive /> :
        view === "services" ? <Services /> :
        view === "about" ? <About /> :
        view === "contact" ? <Contact email={email} onContact={onContact} /> :
        <StudioHome paused={paused} intro={view === "intro"} />}
    </div>
    <Footer email={email} paused={paused} />
  </div>;
}
