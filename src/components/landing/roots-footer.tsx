"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WeakUiMark } from "./pixel-icon";
import { WeakUiFooter, weakUiGroups } from "../ui/blocks/weakui-footer";
import { MAINTAINER_URL, PROJECT_GITHUB_URL } from "../../lib/site-links";

const groups = weakUiGroups.map(group => ({
  ...group,
  links: group.links.map(link => link.label === "github" ? { ...link, href: PROJECT_GITHUB_URL } : link),
}));

export function RootsFooter() {
  return <WeakUiFooter mark={<WeakUiMark />} credit={{ label: "eshiv pandey", href: MAINTAINER_URL }} groups={groups}
    renderLink={({ label, href }) => href === PROJECT_GITHUB_URL
      ? <a href={href}>{label} <ArrowUpRight size={13} aria-hidden="true" /></a>
      : <Link href={href} prefetch={false}>{label}</Link>} />;
}
