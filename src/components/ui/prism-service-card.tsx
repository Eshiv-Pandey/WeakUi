"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { AppearanceProps } from "./appearance";
import "../../styles/prism-service-card.css";

export type PrismService = {
  title: string;
  description: string;
  image: string;
  color: string;
  ink?: string;
  href: string;
  rest?: "color" | "image";
};
export type PrismServiceCardProps = AppearanceProps & {
  services?: readonly PrismService[];
  actionLabel?: string;
  label?: string;
  showNumbers?: boolean;
  strips?: number;
  id?: string;
};

export const sampleServices: readonly PrismService[] = [
  { title: "Brand Identity", description: "Names, marks and visual systems that people recognise at a glance.", image: "/art/sections/prism-alloy.webp", color: "#d6f372", href: "#identity" },
  { title: "Web Design", description: "Editorial sites and online shops, from the first sketch to the final build.", image: "/art/sections/prism-glass.webp", color: "#d2b3ff", rest: "image", href: "#web" },
  { title: "Motion", description: "Title sequences, product films and small moments of motion for the web.", image: "/art/sections/prism-petal.webp", color: "#ff9869", rest: "image", href: "#motion" },
  { title: "Art Direction", description: "Campaign concepts, set design and photography for print and digital.", image: "/art/sections/prism-flute.webp", color: "#2d43ec", ink: "#fff", href: "#direction" },
];

export function PrismServiceCard({
  services = sampleServices, actionLabel = "Learn more", label = "Services",
  showNumbers = true, strips = 12, appearance = "polished", className = "", id,
}: PrismServiceCardProps) {
  const [active, setActive] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const count = Number.isFinite(strips) ? Math.min(24, Math.max(3, Math.round(strips))) : 12;
  if (!services.length) return null;
  return <section id={id} className={`psc ${className}`} aria-label={label} data-appearance={appearance}>
    <ul style={{ "--psc-count": count, "--psc-columns": Math.min(4, services.length) } as CSSProperties}>
      {services.map(({ title, description, image, color, ink = "#131314", href, rest }, index) => {
        const turned = active === index;
        const picture = (rest === "image") !== turned;
        return <li key={title + index} style={{ "--psc-color": color, "--psc-ink": ink,
          "--psc-image": `url(${JSON.stringify(image)})` } as CSSProperties}>
          <a href={href} data-picture={picture} data-turned={turned}
            onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setActive(index); }}
            onBlur={() => setActive(value => value === index ? null : value)}
            onPointerEnter={event => { if (event.pointerType === "mouse") setActive(index); }}
            onPointerLeave={event => {
              if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) setActive(null);
            }}
            onPointerDown={event => { touch.current = event.pointerType === "touch" && !turned ? index : null; }}
            onPointerCancel={() => { touch.current = null; }}
            onClick={event => {
              if (event.detail && touch.current === index) {
                event.preventDefault();
                setActive(index);
              }
              touch.current = null;
            }}
            onKeyDown={event => { if (event.key === "Escape") setActive(null); }}>
            <div className="psc-billboard" aria-hidden="true">
              {Array.from({ length: count }, (_, i) => <div className="psc-strip" key={i}
                style={{ "--psc-index": i } as CSSProperties}><i /><i /></div>)}
            </div>
            <div className="psc-cap" aria-hidden="true">
              {showNumbers && <span>{String(index + 1).padStart(2, "0")}</span>}
              <span className="psc-arrow"><ArrowUpRight size={13} strokeWidth={2.5} /></span>
            </div>
            <div className="psc-copy">
              <h3>{title}</h3>
              <p>{description}</p>
              <span aria-hidden="true">{actionLabel}<ArrowUpRight size={12} /></span>
            </div>
          </a>
        </li>;
      })}
    </ul>
  </section>;
}
