"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useBlockPlayback } from "./use-block-playback";
import { marenReviews } from "./templates/maren-reviews";
import "../../../styles/maren-testimonials.css";

export type MarenTestimonial = { quote: string; name: string; role: string; imageSrc?: string };
export type MarenTestimonialsProps = {
  id?: string;
  className?: string;
  appearance?: "polished";
  label?: string;
  title?: string;
  description?: string;
  testimonials?: readonly MarenTestimonial[];
  duration?: number;
  animate?: boolean;
};

function ReviewCard({ story }: { story: MarenTestimonial }) {
  return <blockquote>
    <p>{story.quote}</p>
    <footer>
      <div>{story.name}<span>{story.role}</span></div>
      {story.imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element -- Included in the standalone source.
        <img src={story.imageSrc} alt="" width={54} height={54} loading="lazy" decoding="async" draggable={false} />
      )}
    </footer>
  </blockquote>;
}

/** The standalone block includes playback controls. The template follows system motion settings. */
export function MarenTestimonialsView({
  id, className = "", appearance = "polished", label = "Client notes",
  title = "What it’s like\non the other side.",
  description = "From the people who launched their first collection, opened a studio or made a small shop easier to use.",
  testimonials = marenReviews, duration = 56, animate = true, motion, paused,
}: MarenTestimonialsProps & { motion?: ReactNode; paused: boolean }) {
  const [firstLine, ...rest] = title.split("\n");
  const viewport = useRef<HTMLDivElement>(null);
  const count = testimonials.length;
  const canPlay = animate && count > 1;
  const moving = canPlay && !paused;
  const seconds = Number.isFinite(duration) ? Math.min(180, Math.max(15, duration)) : 56;
  const split = Math.ceil(count / 2);

  useEffect(() => {
    const node = viewport.current;
    if (!node || !moving) return;
    node.scrollLeft = 0;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [moving]);

  return <div className="mp-review-container">
    <section id={id} className={`orange-block mp-reviews ${className}`} data-appearance={appearance}>
      <header className="mp-review-heading">
        <div>
          {label && <small>{label}</small>}
          <h2>{firstLine}{rest.length > 0 && <> <span>{rest.join("\n")}</span></>}</h2>
        </div>
        <div>{description && <p>{description}</p>}{canPlay && motion}</div>
      </header>
      {count ? <div className="mp-marquee" ref={viewport} role="region" aria-label="Client testimonials"
        data-moving={moving} tabIndex={count > 1 ? 0 : undefined} style={{ "--mp-travel": seconds + "s" } as CSSProperties}>
        {(count > 1 ? [0, split] : [0]).map(start => {
          // Fill a complete track even for short lists. Only the first occurrence is read aloud.
          const unique = start ? count - split : split;
          const size = moving ? Math.ceil(6 / count) * count : unique;
          const cards = Array.from({ length: size }, (_, i) => testimonials[(start + i) % count]);
          return <div className="mp-review-track" key={start}>
            {(moving ? [0, 1] : [0]).map(copy =>
              <div key={copy} aria-hidden={copy === 1 || undefined}>
                {cards.map((story, index) =>
                  <div key={index} aria-hidden={index >= unique || undefined}>
                    <ReviewCard story={story} />
                  </div>)}
              </div>)}
          </div>;
        })}
      </div> : <p>No stories to show yet.</p>}
    </section>
  </div>;
}

export function MarenTestimonials(props: MarenTestimonialsProps) {
  const playback = useBlockPlayback();
  return <MarenTestimonialsView {...props} {...playback} />;
}
