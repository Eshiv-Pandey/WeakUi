import type { Metadata } from "next";
import { OceanLanding } from "../../components/landing/ocean-landing";

export const metadata: Metadata = {
  title: "WeakUi | A paper ocean of components",
  description:
    "Scroll a paper boat across a pop-up ocean diorama. Layers of cardstock, fish on hinges, and a lighthouse that follows your pointer.",
  alternates: { canonical: "/landingv1" },
};

export default function LandingV1() {
  return <OceanLanding />;
}
