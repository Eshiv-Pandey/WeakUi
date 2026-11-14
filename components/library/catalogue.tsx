"use client";
import Link from "next/link";
import { useState } from "react";
import { componentCategories, components, componentsInCollection } from "../../lib/components";
import { APPEARANCES } from "../ui/appearance";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ComponentDemo } from "./component-demo";
import { useLibrary } from "./library-shell";
import { PreviewCard, AUTONOMOUS_PREVIEWS, STATIC_PREVIEWS } from "./preview-card";

export function Catalogue() {
  const { appearance, href } = useLibrary(); const [query, setQuery] = useState(""); const [category, setCategory] = useState("All");
  const selected = APPEARANCES.find((item) => item.value === appearance)!;
  const experimentalCount = components.filter(component => component.category === "Experimental").length;
  const filtered = componentsInCollection(appearance).filter((c) => (category === "All" || c.category === category) && [c.name, c.displayName, c.slug, c.description, c.category, ...(c.keywords ?? [])].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  return <><div className="library-heading"><p className="library-kicker">{selected.label.toUpperCase() + " COLLECTION"}</p><h1>{{ polished: "Your next building block.", pixel: "Pixels with purpose.", neobrutalism: "Bold by design.", "retro-os": "A familiar kind of future.", terminal: "Ready for your next command." }[appearance]}</h1><p>{components.length - experimentalCount} React components and {experimentalCount} experiment{experimentalCount === 1 ? "" : "s"}. Five distinct appearances. Thoughtful details, useful defaults, and a little room to make them your own.</p><Link href={href("/docs")} className="text-link">New here? Get started →</Link></div><div className="catalogue-controls"><Input label="Search all components" hideLabel type="search" placeholder="Find your next good idea..." value={query} onChange={(event) => setQuery(event.target.value)} /><p role="status">{filtered.length} of {components.length} catalogue entries</p></div><div className="catalogue-filters" role="group" aria-label="Component category">{["All", ...componentCategories].map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="component-grid" data-appearance={appearance}>{filtered.map((c) => <article className={`component-tile tile-${c.slug}`} key={c.slug}><PreviewCard label={`${c.displayName ?? c.name} live preview`} demo={c.demo} staticPreview={STATIC_PREVIEWS.has(c.slug)} autonomous={AUTONOMOUS_PREVIEWS.has(c.slug)} pixel={appearance === "pixel"}><ComponentDemo slug={c.slug} appearance={appearance} thumbnail /></PreviewCard><div className="component-tile-copy"><h2><Link href={href(`/components/${c.slug}`)}>{c.displayName ?? c.name}<span aria-hidden="true">↗</span></Link></h2><p>{c.description}</p><span className="tile-category">{c.category}</span></div></article>)}</div>{!filtered.length && <div className="catalogue-empty"><h2>A little too specific?</h2><p>Try a component name, or explore the whole collection.</p><Button variant="secondary" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</Button></div>}</>;
}
