"use client";
import { CatalogueSearch } from "./catalogue-search";
import { Fragment, memo, useMemo, useState } from "react";
import { componentCategories, components, type ComponentDefinition } from "../../lib/components";
import { isComingSoonComponent } from "../../lib/component-categories";
import { isPrimitiveComponent, orderCatalogueComponents } from "../../lib/component-presentation";
import { Button } from "../ui/button";
import { ComponentDemo } from "./component-demo";
import { useLibrary } from "./library-shell";
import { PreviewCard, AUTONOMOUS_PREVIEWS, FULL_CANVAS_PREVIEWS, STATIC_PREVIEWS } from "./preview-card";
import { AppearanceShowcase } from "./appearance-showcase";
import { IntentLink } from "./intent-link";
import { GalleryCardArrow } from "./gallery-card-arrow";
import "../../styles/catalogue.css";

const orderedComponents = orderCatalogueComponents(components);
const searchableComponents = orderedComponents.map(component => ({
  component,
  primitive: isPrimitiveComponent(component),
  search: [component.name, component.displayName, component.slug, component.description, component.category, ...(component.keywords ?? [])].join(" ").toLowerCase(),
}));
const browseOptions = [
  { value: "all", label: "All components" },
  { value: "distinctive", label: "Distinctive components" },
  { value: "foundations", label: "UI foundations" },
] as const;

const CatalogueTile = memo(function CatalogueTile({ component, appearance, destination, eager = false }: { component: ComponentDefinition; appearance: ReturnType<typeof useLibrary>["appearance"]; destination: string; eager?: boolean }) {
  const upcoming = isComingSoonComponent(component);
  const style = component.collection ?? appearance;
  return <article className={`gallery-card component-tile tile-${component.slug}`} data-component={component.slug} data-coming-soon={upcoming || undefined} data-primitive={isPrimitiveComponent(component)} data-preview-fit={FULL_CANVAS_PREVIEWS.has(component.slug) ? "fill" : undefined}>
    {upcoming ? <div className="catalogue-upcoming-preview" aria-hidden="true"><div /></div> : <PreviewCard label={`${component.displayName ?? component.name} preview`} demo={component.demo} staticPreview={STATIC_PREVIEWS.has(component.slug)} autonomous={AUTONOMOUS_PREVIEWS.has(component.slug)} pixel={style === "pixel"} interactive={false} intentOnly={component.slug !== "thinking-states"} eager={eager}><ComponentDemo slug={component.slug} appearance={style} thumbnail /></PreviewCard>}
    <div className="gallery-card-caption component-tile-copy">
      <h2><IntentLink href={destination}>{component.displayName ?? component.name}<GalleryCardArrow /></IntentLink></h2>
      <span className={upcoming ? "catalogue-upcoming-label" : "sr-only tile-category"}>{component.category}</span>
    </div>
  </article>;
});

export function Catalogue() {
  const { appearance, href } = useLibrary();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [browse, setBrowse] = useState<typeof browseOptions[number]["value"]>("all");
  const search = query.toLowerCase().trim();
  const filtered = useMemo(() => searchableComponents.filter(entry =>
    (category === "All" || entry.component.category === category) &&
    (browse === "all" || entry.primitive === (browse === "foundations")) && entry.search.includes(search),
  ).map(entry => entry.component), [category, browse, search]);
  const groups = [
    { id: "distinctive", title: "Distinctive components", entries: filtered.filter(component => !isPrimitiveComponent(component) && component.category !== "Coming soon") },
    { id: "foundations", title: "UI foundations", entries: filtered.filter(isPrimitiveComponent) },
    { id: "coming-soon", title: "Coming soon", entries: filtered.filter(component => component.category === "Coming soon") },
  ];
  function renderTile(component: ComponentDefinition, eager = false) {
    return <CatalogueTile key={component.slug} component={component} appearance={appearance} destination={href(`/components/${component.slug}`)} eager={eager} />;
  }
  return <>
    <div className="library-heading catalogue-heading"><div><h1>Components</h1><p>React components, artwork and interactive effects. Try them. Take the source.</p></div><a href="#ui-styles" className="text-link">Compare UI styles <span aria-hidden="true">↓</span></a></div>
    <div className="catalogue-toolbar">
      <div className="catalogue-filters" role="group" aria-label="Browse components">{browseOptions.map(item => <button type="button" key={item.value} aria-pressed={browse === item.value} aria-label={item.label} onClick={() => setBrowse(item.value)}>{item.label.replace(" components", "")}{item.value !== "foundations" && <span className="filter-long"> components</span>}</button>)}</div>
      <div className="catalogue-controls"><CatalogueSearch subject="components" label="Search all components" value={query} onChange={setQuery} /><label className="catalogue-category"><span className="sr-only">Category</span><select value={category} onChange={event => setCategory(event.target.value)}><option value="All">All categories</option>{componentCategories.map(item => <option value={item} key={item}>{item}</option>)}</select></label></div>
      <p className="catalogue-count" role="status">{filtered.length} of {components.length} components</p>
    </div>
    <div className="component-grid" data-appearance={appearance}>{groups.filter(group => group.entries.length).map((group, groupIndex) => <Fragment key={group.id}>
      <div className="catalogue-group-title"><h2>{group.title}</h2></div>
      {groupIndex === 0 ? <><div className="catalogue-featured-row" role="group" aria-label="Featured components">{group.entries.slice(0, 3).map(component => renderTile(component, !isComingSoonComponent(component)))}</div>{group.entries.slice(3).map(component => renderTile(component))}</> : group.entries.map(component => renderTile(component))}
    </Fragment>)}</div>
    {!filtered.length && <div className="catalogue-empty"><h2>No components match yet.</h2><p>Try a different name or clear the filters to explore everything.</p><Button variant="secondary" onClick={() => { setQuery(""); setCategory("All"); setBrowse("all"); }}>Clear filters</Button></div>}
    <AppearanceShowcase />
  </>;
}
