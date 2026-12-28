"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, Pause, Play, Plus } from "lucide-react";
import "../../../../styles/template-site.css";

export type ProjectInquiry = {
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
};

export type SiteProps = {
  className?: string;
  id?: string;
  appearance?: "polished";
  email?: string;
  onContact?: (inquiry: ProjectInquiry) => void | Promise<void>;
};

const subscribeLocation = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

function prefersQuiet() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function subscribeMotion(notify: () => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", notify);
  return () => motion.removeEventListener("change", notify);
}

function moveToView(node: HTMLElement) {
  const target = node.querySelector<HTMLElement>("[data-destination]");
  if (getComputedStyle(node).overflowY === "auto") {
    const top = target ? node.scrollTop + target.getBoundingClientRect().top - node.getBoundingClientRect().top : 0;
    node.scrollTo({ top, behavior: "instant" });
  } else {
    (target ?? node).scrollIntoView({ block: "start", behavior: "instant" });
  }
  (target ?? node).focus({ preventScroll: true });
}

/** Prefix the fragments so two independent previews can share a host page. */
export function useSite(prefix: string) {
  const hash = useSyncExternalStore(subscribeLocation, () => location.hash, () => "");
  const base = "#" + prefix + "/";
  const view = hash.startsWith(base) ? hash.slice(base.length) : "";
  const root = useRef<HTMLDivElement>(null);
  const last = useRef("");
  const [quiet, setQuiet] = useState<boolean>();
  const reduced = useSyncExternalStore(subscribeMotion, prefersQuiet, () => true);
  const paused = quiet ?? reduced;

  useEffect(() => {
    const node = root.current;
    const previous = last.current;
    last.current = hash;
    if (!node || previous === hash || (!hash.startsWith(base) && !(previous.startsWith(base) && !hash))) return;
    moveToView(node);
  }, [hash, base]);

  // An active link (for example the home logo) has no hashchange event.
  useEffect(() => {
    const node = root.current!;
    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.hash === location.hash && link.hash.startsWith(base)) {
        event.preventDefault();
        moveToView(node);
      }
    }
    node.addEventListener("click", follow);
    return () => node.removeEventListener("click", follow);
  }, [base]);

  const motion = <button type="button" className="wu-motion" aria-label={paused ? "Play animations" : "Pause animations"}
    title={paused ? "Play animations" : "Pause animations"} onClick={() => setQuiet(!paused)}>
    {paused ? <Play size={15} /> : <Pause size={15} />}
  </button>;
  return { view, root, motion, paused, base };
}

export function SiteImage({ src, alt = "", eager = false }: { src: string; alt?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} draggable={false} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

export function Questions({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return <div className="wu-questions">{rows.map(([title, copy]) =>
    <details key={title}>
      <summary>{title}<Plus aria-hidden="true" size={20} /></summary>
      <p>{copy}</p>
    </details>
  )}</div>;
}

type InquiryProps = Pick<SiteProps, "onContact"> & {
  email: string;
  services: readonly string[];
  studio?: boolean;
  initial?: string;
};

export function Inquiry({ onContact, email, services, studio, initial }: InquiryProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "draft" | "error">("idle");
  const busy = status === "sending";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const inquiry = { name: value("name"), email: value("email"), company: value("company"), service: value("service"),
      budget: value("budget"), message: value("message") };
    if (!onContact) {
      const body = [inquiry.name, inquiry.company, inquiry.email, inquiry.service, inquiry.budget, "", inquiry.message].join("\n");
      setStatus("draft");
      window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(inquiry.service + " inquiry") + "&body=" + encodeURIComponent(body);
      return;
    }
    try {
      setStatus("sending");
      await onContact(inquiry);
      form.reset();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }
  const field = (label: string, child: ReactNode) => <label><span className={studio ? "wu-sr" : undefined}>{label}</span>{child}</label>;
  return <form className="wu-inquiry" onSubmit={submit} onChange={() => { if (!busy) setStatus("idle"); }}>
    <div className="wu-fields">
      {studio && "Hello Spindle, I’m "}
      {field("Name", <input name="name" autoComplete="name" placeholder="your name" maxLength={100} pattern=".*\S.*" required />)}
      {studio && " from "}
      {field("Company", <input name="company" autoComplete="organization" placeholder="company" maxLength={120} required={studio} />)}
      {studio && ". We’re looking for "}
      {field("Service", <select name="service" defaultValue={initial ?? ""} required>
        <option disabled value="">choose a service</option>
        {services.map(service => <option key={service}>{service}</option>)}
        <option>Something else</option>
      </select>)}
      {studio && " with a budget of "}
      {field("Budget", <select name="budget" defaultValue="" required>
        <option disabled value="">pick a range</option>
        {["Under $5k", "$5k to $10k", "$10k to $25k", "$25k and up", "Still open"].map(tier => <option key={tier}>{tier}</option>)}
      </select>)}
      {studio && ". Reach me at "}
      {field("Email address", <input name="email" type="email" autoComplete="email" maxLength={160} placeholder="name@example.com" required />)}
      {studio && "."}
    </div>
    {field("Project details", <textarea rows={4} name="message" maxLength={1400} placeholder="A little about the project, your goals and your timing" required />)}
    <div className="wu-submit">
      <p role="status">{status === "done" ? "Thank you. Your brief is in." :
        status === "draft" ? "Finish sending in your mail app. If it didn’t open, email " + email + "." :
        status === "error" ? "Couldn’t send your brief. Please try again or email " + email + "." :
        onContact ? "We’ll reply by email." : "Opens a draft in your email app."}</p>
      <button type="submit" disabled={busy}>{busy ? "Sending…" : onContact ? "Send inquiry" : "Create email"} <ArrowUpRight size={17} /></button>
    </div>
  </form>;
}
