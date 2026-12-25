"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { blockSections, blockCategoryHref, upcomingBlockCategories } from "../../lib/blocks";
import { SidebarTreeLines } from "./sidebar-tree-lines";
import "../../styles/block-collection.css";

export type BlockSectionNavProps = { query: string; pathname: string; close?: () => void };

export function BlockSectionNav({ query, pathname, close }: BlockSectionNavProps) {
  const needle = query.toLowerCase().trim();
  const groups = blockSections.map(({ category, entries }) => {
    const upcoming = category === "Coming soon";
    const matchesCategory = category.toLowerCase().includes(needle)
      || upcoming && upcomingBlockCategories.some(name => name.toLowerCase().includes(needle));
    const matches = needle && !matchesCategory ? entries.filter(block => `${block.name} ${block.title} ${block.description} ${block.category}`.toLowerCase().includes(needle)) : entries;
    const href = blockCategoryHref(category);
    const active = pathname === href || entries.some(block => pathname === `/blocks/${block.slug}`);
    const count = upcoming ? upcomingBlockCategories.length : entries.length;
    const countLabel = upcoming ? count + " categories" : count + (count === 1 ? " block" : " blocks");
    return { category, count, countLabel, matches, matchesCategory, href, active };
  }).filter(group => !needle || group.matchesCategory || group.matches.length > 0);

  return <section className="bc-section-nav" aria-label="Block categories">
    <h2 className="bc-nav-heading">Categories</h2>
    {groups.map(({ category, count, countLabel, matches, href, active }) => <div className="bc-nav-category sidebar-tree-scope" key={category} data-active={active ? "true" : undefined}>
      <Link className="bc-category-link" data-tree-origin href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>
        <ChevronRight size={13} aria-hidden="true" className={active || needle ? "bc-category-chevron bc-category-chevron-open" : "bc-category-chevron"} /><span>{category}</span><span className="bc-category-count" aria-label={countLabel}>{count}</span>
      </Link>
      {matches.length > 0 && (active || needle) && <><div className="bc-nav-items">{matches.map(block => <Link key={block.slug} data-tree-item href={`${href}#block-${block.slug}`} onClick={close} aria-current={pathname === `/blocks/${block.slug}` ? "page" : undefined}>{block.name}</Link>)}</div><SidebarTreeLines revision={query} /></>}
    </div>)}
    {!groups.length && <p className="bc-nav-empty" role="status">No matching blocks. Try another name or category.</p>}
  </section>;
}
