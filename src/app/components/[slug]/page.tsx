import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { components, findComponent } from "../../../lib/components";
import { ComponentDetail } from "../../../components/library/component-detail";
import { EmberlingPagePreview } from "../../../components/library/emberling-preview";

export const dynamicParams = false;
export function generateStaticParams() { return components.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const component = findComponent((await params).slug);
  const socialTitle = `${component?.name ?? "Components"} | WeakUi`;
  return {
    title: `${component?.name ?? "Component not found"} | WeakUi`,
    description: component?.description,
    alternates: component ? { canonical: `/components/${component.slug}` } : undefined,
    openGraph: { type: "website", siteName: "WeakUi", title: socialTitle, description: component?.description, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: socialTitle, description: component?.description, images: ["/opengraph-image"] },
  };
}
export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const component = findComponent((await params).slug); if (!component) notFound();
  const source = await readFile(path.join(process.cwd(), "src/components/ui", `${component.slug}.tsx`), "utf8");
  return <ComponentDetail key={component.slug} component={component} source={source} preview={component.slug === "emberling" ? <EmberlingPagePreview /> : undefined} />;
}
