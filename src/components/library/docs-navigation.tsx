"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useSyncExternalStore, type ReactNode } from "react";
import { DOC_SECTIONS, OFFERING_LINKS, docsPrimitiveSections, docsNavigationGroups, matchesDocsEntry, type DocsNavigationEntry } from "../../lib/docs-navigation";
import { APPEARANCES } from "../ui/appearance";
import { BlockSectionNav } from "./block-section-nav";
import { DocsPreviewLink, DocsPreviewProvider } from "./docs-link-preview";
import { DocsGroupIcon, DocsInstallationLabel, DocsOfferingIcon } from "./docs-navigation-motion";
import { SidebarTreeLines } from "./sidebar-tree-lines";
import { useLibrary } from "./library-shell";
import { IntentLink } from "./intent-link";
import "../../styles/docs-navigation.css";

const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => { window.removeEventListener("hashchange", notify); window.removeEventListener("popstate", notify); };
};
const readHash = () => window.location.hash.slice(1);
type Expansion = Record<string, { open: boolean; path: string }>;
const initialExpansion: Expansion = {};
let navigationExpansion: Expansion = initialExpansion;
const expansionListeners = new Set<() => void>();
const subscribeExpansion = (notify: () => void) => { expansionListeners.add(notify); return () => { expansionListeners.delete(notify); }; };
const readExpansion = () => navigationExpansion;
const serverExpansion = () => initialExpansion;
export type DocsNavigationProps = { close?: () => void; query?: string };

/** Installation, the four offerings, then component families on every device. */
export function DocsNavigation({ close, query = "" }: DocsNavigationProps) {
  const pathname = usePathname(), hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const { href, appearance } = useLibrary(), id = useId();
  const expanded = useSyncExternalStore(subscribeExpansion, readExpansion, serverExpansion);
  const searching = !!query.trim(), showingBlocks = pathname.startsWith("/blocks");
  const offerings = OFFERING_LINKS.filter(entry => matchesDocsEntry(entry, query));
  const groups = docsNavigationGroups.map(group => ({ ...group, entries: group.entries.filter(entry => matchesDocsEntry(entry, query)) })).filter(group => group.entries.length);
  const setup = DOC_SECTIONS.filter(section => section.id !== "installation" && matchesDocsEntry({ ...section, href: `/docs#${section.id}`, description: "Installation and getting started" }, query));
  const collections = APPEARANCES.filter(item => `${item.label} ${item.description} appearance`.toLowerCase().includes(query.toLowerCase().trim()));

  function navigationLink(entry: DocsNavigationEntry, offering = false) {
    const active = pathname === entry.href;
    const within = offering && (entry.id === "components" ? pathname.startsWith("/components") && pathname !== "/components/morphing-icons" : entry.id === "blocks" ? showingBlocks : active);
    return <li key={entry.id} data-tree-item={!offering || undefined}><DocsPreviewLink slug={entry.comingSoon ? undefined : entry.slug}><IntentLink href={entry.href.startsWith("/components") ? href(entry.href) : entry.href} onClick={close} aria-current={active ? "page" : undefined} data-offering={offering || undefined} data-section-active={within || undefined}>{offering && <DocsOfferingIcon offering={entry.id} />}<span className={offering ? "docs-nav-link-label" : undefined}>{entry.label}</span></IntentLink></DocsPreviewLink></li>;
  }
  function disclosure(key: string, label: string, count: number, active: boolean, children: ReactNode, installation = false) {
    const manual = expanded[key];
    const open = searching || (active && manual?.path !== pathname ? true : manual?.open ?? active);
    function change(next: boolean) {
      navigationExpansion = { ...navigationExpansion, [key]: { open: next, path: pathname } };
      expansionListeners.forEach(notify => notify());
    }
    const controls = `${id}-${key}`;
    const meta = <span className="docs-nav-group-meta" aria-hidden="true">{!installation && <span className="docs-nav-count">{count}</span>}<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 4 4 4-4 4" /></svg></span>;
    const installationLink = installation && (pathname === "/docs" ? <a className="docs-nav-installation-link" href="#installation" onClick={close} aria-current={hash === "installation" ? "location" : undefined}><DocsInstallationLabel /></a> : <Link className="docs-nav-installation-link" prefetch={false} href={`${href("/docs")}#installation`} onClick={close}><DocsInstallationLabel /></Link>);
    return <li className={`docs-nav-group sidebar-tree-scope${installation ? " docs-nav-installation" : ""}`} key={key} data-open={open || undefined} data-active={active || undefined} onKeyDown={event => {
      if (event.key === "Escape" && open && !searching) { event.preventDefault(); event.stopPropagation(); change(false); event.currentTarget.querySelector<HTMLButtonElement>(".docs-nav-disclosure")?.focus(); }
    }}>
      {installation ? <div className="docs-nav-installation-row" data-tree-origin>{installationLink}{count > 0 && <button type="button" className="docs-nav-disclosure docs-nav-installation-toggle" aria-label={`${open ? "Collapse" : "Expand"} installation sections`} aria-expanded={open} aria-controls={controls} onClick={() => change(!open)}>{meta}</button>}</div> : <button type="button" className="docs-nav-disclosure" data-tree-origin aria-expanded={open} aria-controls={controls} onClick={() => change(!open)}><span className="docs-nav-group-label"><DocsGroupIcon group={key} expanded={open} /><span>{label}</span></span>{meta}</button>}
      <div id={controls} className="docs-nav-group-links" hidden={!open || count === 0}>{children}</div>
      {open && count > 0 && <SidebarTreeLines revision={query} />}
    </li>;
  }
  const resultCount = offerings.length + groups.reduce((count, group) => count + group.entries.length, 0) + setup.length + collections.length;
  return <DocsPreviewProvider><nav className="library-nav docs-navigation" aria-label="Component navigation">
    <ul className="docs-nav-setup">
      {disclosure("installation", "Installation", setup.length, pathname === "/docs" && !!hash && DOC_SECTIONS.some(section => section.id === hash), <ul>{setup.map(section => <li key={section.id} data-tree-item>{pathname === "/docs" ? <a href={`#${section.id}`} onClick={close} aria-current={hash === section.id ? "location" : undefined}>{section.label}</a> : <Link prefetch={false} href={`${href("/docs")}#${section.id}`} onClick={close}>{section.label}</Link>}</li>)}</ul>, true)}
    </ul>
    {!!offerings.length && <div className="docs-nav-offerings" role="group" aria-label="Main offerings"><ul>{offerings.map(entry => navigationLink(entry, true))}</ul></div>}
    {showingBlocks && <BlockSectionNav query={query} pathname={pathname} close={close} />}
    <ul className="docs-nav-collections" aria-label="Component families">{groups.map(group => disclosure(group.id, group.label, group.entries.length, group.entries.some(entry => pathname === entry.href), group.id === "primitives" ? docsPrimitiveSections(group.entries).map(section => <div className="docs-nav-subgroup" key={section.id}><p>{section.label}</p><ul>{section.entries.map(entry => navigationLink(entry))}</ul></div>) : <ul>{group.entries.map(entry => navigationLink(entry))}</ul>))}</ul>
    {!!collections.length && <ul className="docs-nav-appearance">{disclosure("collections", "UI styles", collections.length, pathname === "/components" && appearance !== "polished", <ul>{collections.map(item => <li key={item.value} data-tree-item><Link prefetch={false} href={`/components?style=${item.value}#ui-styles`} onClick={close} aria-current={pathname === "/components" && appearance === item.value ? "true" : undefined}>{item.label}</Link></li>)}</ul>)}</ul>}
    {searching && <p className="docs-nav-results" role="status">{resultCount ? `${resultCount} matching links` : "No matching links. Try a component name."}</p>}
  </nav></DocsPreviewProvider>;
}
