"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { BlockDemo } from "./block-demo";
import "../../styles/blocks-library.css";

export function BlockPreview({ slug, title }: { slug: string; title: string }) {
  const [reset, setReset] = useState(0);
  if (slug === "spindle-studio" || slug === "maren-portfolio") {
    return <main className="standalone-block-preview"><BlockDemo slug={slug} controls={false} /></main>;
  }
  return <main className="standalone-block-preview"><header><Link href={`/blocks/${slug}`}><ArrowLeft size={16} />{title}</Link><div><button type="button" aria-label="Reset block preview" onClick={() => setReset(value => value + 1)}><RotateCcw size={17} /></button></div></header><BlockDemo slug={slug} key={reset} /></main>;
}
