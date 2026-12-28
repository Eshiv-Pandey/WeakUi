"use client";
import { CatalogueSearch } from "./catalogue-search";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { blocks, blockSections, upcomingBlockCategories, blockCategoryHref, type BlockCategory } from "../../lib/blocks";
import { BlockThumbnail } from "./block-thumbnail";
import { ComingSoonThumbnail } from "./coming-soon-thumbnail";
import { GalleryCardArrow } from "./gallery-card-arrow";
import "../../styles/blocks-library.css";

const searchableBlocks = blocks.map(block => ({ block, text: `${block.title} ${block.name} ${block.slug} ${block.category} ${block.description}`.toLowerCase() }));

export function BlockCatalogue() {
  const router = useRouter();
  const [query, setQuery] = useState(""), [view, setView] = useState("sections"), [family, setFamily] = useState("All");
  const examples = useMemo(() => searchableBlocks.filter(({ block, text }) => (family === "All" || block.family === family) && text.includes(query.trim().toLowerCase())).map(({ block }) => block), [query, family]);
  const showExamples = view === "examples" || Boolean(query.trim());
  function clear() { setQuery(""); setFamily("All"); }
  return <div className="blocks-catalogue"><header className="blocks-intro"><div><h1>Blocks</h1><p>Explore page sections and complete templates. Preview the interactions and take the source.</p></div><span className="blocks-result-count" role="status">{showExamples ? `${examples.length} examples` : `${blockSections.length} sections`}</span></header>
    <div className="blocks-toolbar" role="group" aria-label="Block tools">
      <div className="blocks-view-switch" role="group" aria-label="Browse blocks"><button type="button" aria-label="Browse sections" aria-pressed={!showExamples} onClick={() => { setView("sections"); clear(); }}>Sections</button><button type="button" aria-label="All examples" aria-pressed={showExamples} onClick={() => setView("examples")}>Examples</button></div>
      <div className="blocks-filters"><CatalogueSearch subject="blocks" label="Search blocks" value={query} onChange={setQuery} /><label className="blocks-category-picker"><span className="blocks-visually-hidden">Open a section</span><select aria-label="Block category" value="All" onChange={event => { if (event.target.value !== "All") router.push(blockCategoryHref(event.target.value as BlockCategory)); }}><option value="All">All sections</option>{blockSections.map(({ category }) => <option key={category}>{category}</option>)}</select></label></div>
      {showExamples && <label className="blocks-family-picker"><span className="blocks-visually-hidden">Block family</span><select aria-label="Block family" value={family} onChange={event => setFamily(event.target.value)}>{["All", "Marketing", "Content", "Workspace", "Templates"].map(item => <option value={item} key={item}>{item === "All" ? "All families" : item}</option>)}</select></label>}
    </div>
    {showExamples ? <><div className="blocks-grid">{examples.map((block, index) =>
      <Link className="gallery-card block-card" key={block.slug} href={`/blocks/${block.slug}`}>
        <div className="block-card-stage"><BlockThumbnail block={block} eager={index < 4} /></div>
        <div className="gallery-card-caption block-card-label"><h2>{block.title}</h2><GalleryCardArrow /></div>
      </Link>)}</div>{!examples.length && <div className="blocks-empty"><h2>No matching examples.</h2><p>Try another name or explore every section.</p><button type="button" onClick={clear}>Clear filters</button></div>}</>
      : <div className="blocks-grid block-categories-grid">{blockSections.map(({ category, entries }, index) =>
        <Link className="gallery-card block-card block-category-card" key={category} href={blockCategoryHref(category)}>
          <div className="block-card-stage">{entries.length ? <BlockThumbnail block={entries[0]} eager={index < 4} /> : <ComingSoonThumbnail />}</div>
          <div className="gallery-card-caption block-card-label"><h2>{category}</h2><span className="block-card-count">{category === "Coming soon" ? upcomingBlockCategories.length + " categories" : entries.length + (entries.length === 1 ? " example" : " examples")}</span><GalleryCardArrow /></div>
        </Link>)}</div>}
    <div className="blocks-catalogue-note"><Link href="/docs">Setup guide <ArrowUpRight size={16} /></Link></div>
  </div>;
}
