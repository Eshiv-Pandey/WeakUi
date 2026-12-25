import type { MetadataRoute } from "next";
import { components } from "../lib/components";
import { siteUrl } from "../lib/site-url";
import { blocks, blockSections, blockCategoryHref } from "../lib/blocks";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/components", "/blocks", "/stickers", "/docs", "/portfolio", "/pricing", "/classic", "/report-issue", "/brand", "/sponsors", "/privacy", "/license", ...components.map((component) => `/components/${component.slug}`), ...blockSections.map(({ category }) => blockCategoryHref(category)), ...blocks.map(block => `/blocks/${block.slug}`)].map((path) => ({ url: new URL(path, siteUrl()).href }));
}
