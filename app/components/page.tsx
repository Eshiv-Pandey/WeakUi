import type { Metadata } from "next";
import { components } from "../../lib/components";
import { Catalogue } from "../../components/library/catalogue";
const title = "Components | WeakUi";
const description = `Explore ${components.length} React components, original motorsport artwork, animated characters, visual effects and UI controls with five styles.`;
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/components" },
  openGraph: { type: "website", siteName: "WeakUi", title, description, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
};
export default function ComponentsPage() { return <Catalogue />; }
