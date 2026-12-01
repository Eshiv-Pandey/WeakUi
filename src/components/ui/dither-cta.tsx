"use client";

import { DitherFlow, type DitherFlowProps } from "./dither-flow";
import "../../styles/dither-cta.css";

/** Compatibility composition for existing landing pages. Use DitherFlow for the background alone. */
export type DitherCtaProps = DitherFlowProps & {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  as?: "h1" | "h2" | "h3";
};

export function DitherCta({ title = "Make something memorable.", description, primaryLabel = "Explore components", primaryHref = "/components", secondaryLabel = "Read the docs", secondaryHref, as: Heading = "h2", children, className, ...field }: DitherCtaProps) {
  return <DitherFlow {...field} className={["dither-cta", className].filter(Boolean).join(" ")}>
    <div className="dither-cta-shade" aria-hidden="true" />
    {children ?? <div className="dither-cta-content">
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
      {(primaryHref || secondaryHref) && <div className="dither-cta-actions">
        {primaryHref && <a className="dither-cta-primary" href={primaryHref}>{primaryLabel}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></a>}
        {secondaryHref && <a className="dither-cta-secondary" href={secondaryHref}>{secondaryLabel}</a>}
      </div>}
    </div>}
  </DitherFlow>;
}
