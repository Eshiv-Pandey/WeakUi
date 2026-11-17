"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import { componentCategories, components, type ComponentDefinition } from "../../lib/components";
import { componentAppearanceScope, isPrimitiveComponent, orderCatalogueComponents } from "../../lib/component-presentation";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ComponentDemo } from "./component-demo";
import { useLibrary } from "./library-shell";
import { PreviewCard, AUTONOMOUS_PREVIEWS, STATIC_PREVIEWS } from "./preview-card";
import { AppearanceShowcase } from "./appearance-showcase";
import { IntentLink } from "./intent-link";
import "../../styles/catalogue.css";

const orderedComponents = orderCatalogueComponents(components);
const browseOptions = [
  { value: "all", label: "All components" },
  { value: "distinctive", label: "Distinctive components" },
  { value: "foundations", label: "UI foundations" },
] as const;

export function Catalogue() {
  const { appearance, href } = useLibrary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [browse, setBrowse] = useState<typeof browseOptions[number]["value"]>("all");
  const search = query.toLowerCase().trim();
  const filtered = orderedComponents.filter(component =>
    (category === "All" || component.category === category) &&
    (browse === "all" || isPrimitiveComponent(component) === (browse === "foundations")) &&
    [component.name, component.displayName, component.slug, component.description, component.category, ...(component.keywords ?? [])].join(" ").toLowerCase().includes(search),
  );
  const groups = [
    { id: "distinctive", title: "Distinctive components", description: "Artwork, motion and interactions you can make your own.", entries: filtered.filter(component => !isPrimitiveComponent(component)) },
    { id: "foundations", title: "UI foundations", description: "Familiar controls and layouts, ready in five UI styles.", entries: filtered.filter(isPrimitiveComponent) },
  ];
  function renderTile(component: ComponentDefinition, eager = false) {
    const authored = componentAppearanceScope(component) === "authored";
    const demoAppearance = component.collection ?? appearance;
    return <article className={`component-tile tile-${component.slug}`} data-component={component.slug} data-primitive={isPrimitiveComponent(component)} key={component.slug}>
      <PreviewCard key={authored ? component.slug : `${component.slug}-${demoAppearance}`} label={`${component.displayName ?? component.name} preview`} demo={component.demo} staticPreview={STATIC_PREVIEWS.has(component.slug)} autonomous={AUTONOMOUS_PREVIEWS.has(component.slug)} pixel={demoAppearance === "pixel"} interactive={false} intentOnly eager={eager}><ComponentDemo slug={component.slug} appearance={demoAppearance} thumbnail /></PreviewCard>
      <div className="component-tile-copy"><h2><IntentLink href={href(`/components/${component.slug}`)}>{component.displayName ?? component.name}<span aria-hidden="true">↗</span></IntentLink></h2><p>{component.description}</p><div className="component-tile-meta"><span className="tile-category">{component.category}</span><span>{authored ? "Custom design" : "5 UI styles"}</span></div></div>
    </article>;
  }
  return <>
    <div className="library-heading catalogue-heading"><h1>Components with character.</h1><p>Explore expressive artwork, playful interactions and practical UI foundations. Try a component, make it yours, then take the source.</p><div className="catalogue-heading-links"><Link href={href("/docs")} className="text-link">Get started with WeakUi <span aria-hidden="true">→</span></Link><a href="#ui-styles" className="text-link">Compare UI styles <span aria-hidden="true">↓</span></a></div></div>
    <div className="catalogue-controls"><Input label="Search all components" type="search" placeholder="Search by name or idea..." value={query} onChange={event => setQuery(event.target.value)} /><label className="catalogue-category">Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="All">All categories</option>{componentCategories.map(item => <option value={item} key={item}>{item}</option>)}</select></label><p role="status">{filtered.length} of {components.length} components</p></div>
    <div className="catalogue-filters" role="group" aria-label="Browse components">{browseOptions.map(item => <button type="button" key={item.value} aria-pressed={browse === item.value} onClick={() => setBrowse(item.value)}>{item.label}</button>)}</div>
    <div className="component-grid" data-appearance={appearance}>{groups.filter(group => group.entries.length).map((group, groupIndex) => <Fragment key={group.id}>
      <div className="catalogue-group-title"><h2>{group.title}</h2><p>{group.description}</p></div>
      {groupIndex === 0 ? <><div className="catalogue-featured-row" role="group" aria-label="Featured components">{group.entries.slice(0, 3).map(component => renderTile(component, true))}</div><div className="catalogue-styles-in-grid"><AppearanceShowcase /></div>{group.entries.slice(3).map(component => renderTile(component))}</> : group.entries.map(component => renderTile(component))}
    </Fragment>)}</div>
    {!filtered.length && <AppearanceShowcase />}
    {!filtered.length && <div className="catalogue-empty"><h2>No components match yet.</h2><p>Try a different name or clear the filters to explore everything.</p><Button variant="secondary" onClick={() => { setQuery(""); setCategory("All"); setBrowse("all"); }}>Clear filters</Button></div>}
  </>;
}
