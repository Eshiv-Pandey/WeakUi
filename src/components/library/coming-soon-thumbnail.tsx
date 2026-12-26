"use client";

import { useEffect, useId, useRef } from "react";
import { generateMiniDriverConfig, miniDriverSvgBody, type MiniDriverConfig } from "../ui/mini-driver-art";

const base = generateMiniDriverConfig("weakui:coming-soon");
const driver: MiniDriverConfig = {
  ...base,
  colors: { suit: "#e82330", panels: "#a00f25", gloves: "#202027", boots: "#25232a", zip: "#fff4ec" },
  helmet: {
    ...base.helmet,
    number: "01",
    colors: { ...base.helmet.colors, shell: "#df1826", stripe: "#fff4ec", stripeAlt: "#921326", trim: "#19171e", visor: "#251b29" },
    parts: { ...base.helmet.parts, visorOpen: false },
  },
};

export function ComingSoonThumbnail() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preview = ref.current;
    if (!preview || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      preview.toggleAttribute("data-in-view", entry.isIntersecting && entry.intersectionRatio >= .25);
    }, { threshold: .25 });
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className="block-thumbnail block-coming-soon" aria-hidden="true">
    <span className="block-coming-soon-driver">
      <svg viewBox="0 0 246 320" focusable="false" dangerouslySetInnerHTML={{ __html: miniDriverSvgBody(driver, id, { portable: true, pose: "point" }) }} />
    </span>
    <span className="block-coming-soon-title"><span>Coming</span><span>Soon</span></span>
  </div>;
}
