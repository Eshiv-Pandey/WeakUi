import type { Metadata } from "next";
import { GettingStarted } from "../../../components/library/getting-started";
import { LibraryShell } from "../../../components/library/library-shell";
import { Avatar } from "../../../components/ui/avatar";

export const metadata: Metadata = {
  title: "Getting started | WeakUi",
  description: "Install WeakUi components, configure your theme, and bring the source into your React project.",
  alternates: { canonical: "/docs/getting-started" },
};

export default function GettingStartedPage() {
  return <LibraryShell>
    <GettingStarted serverAvatar={<Avatar seed="user-42" size={80} aria-label="Server rendered avatar" />} />
  </LibraryShell>;
}
