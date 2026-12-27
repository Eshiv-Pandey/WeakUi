import type { Metadata } from "next";
import { LibraryShell } from "../../components/library/library-shell";
import { GettingStarted } from "../../components/library/getting-started";
import { Avatar } from "../../components/ui/avatar";
import { DocsRace } from "../../components/library/docs-race";
const title = "Getting started | WeakUi";
const description = "Install WeakUi through its shadcn registry or source ZIPs, choose an appearance, and build accessible React interfaces.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/docs" },
  openGraph: { type: "website", siteName: "WeakUi", title, description, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
};
export default function DocsPage() {
  return <LibraryShell>
    <GettingStarted intro={<DocsRace />} serverAvatar={<Avatar seed="user-42" size={80} aria-label="Server rendered avatar" />} />
  </LibraryShell>;
}
