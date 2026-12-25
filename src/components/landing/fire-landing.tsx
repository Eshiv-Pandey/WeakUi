"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { createFireBreathRenderer } from "./fire-breath-renderer";
import "../../styles/fire-landing.css";

const offerings = [
  { label: "Stickers", href: "/stickers", note: "Make it yours." },
  { label: "Components", href: "/components", note: "Build with character." },
  { label: "Morphicons", href: "/components/morphing-icons", note: "Icons with a second act." },
  { label: "Blocks", href: "/blocks", note: "A head start, with style." },
];

function Stone({ index }: { index: number }) {
  return <svg className="fire-stone" viewBox="0 0 160 180" aria-hidden="true" fill="none">
    <defs><linearGradient id={`stone-${index}`} x1="15" y1="0" x2="140" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#aaa99d" /><stop offset=".5" stopColor="#73756c" /><stop offset="1" stopColor="#444940" /></linearGradient></defs>
    <g className="stone-fragment"><path d="M26 34L79 15L84 79L49 104L13 88Z" fill={`url(#stone-${index})`} /><path d="M26 34L79 15L65 47L22 67Z" fill="#c4c1ae" opacity=".4" /><path d="M49 104L53 68L84 79" stroke="#373c34" strokeWidth="2" /></g>
    <g className="stone-fragment"><path d="M79 15L132 36L149 87L109 106L84 79Z" fill={`url(#stone-${index})`} /><path d="M79 15L132 36L116 58L84 79Z" fill="#acada0" opacity=".6" /><path d="M116 58L123 82L109 106" stroke="#454a40" strokeWidth="2" /></g>
    <g className="stone-fragment"><path d="M13 88L49 104L84 79L90 143L65 166L26 145Z" fill={`url(#stone-${index})`} /><path d="M13 88L49 104L40 134L26 145Z" fill="#373d35" opacity=".5" /><path d="M49 104L67 122L65 166" stroke="#353b32" strokeWidth="2" /></g>
    <g className="stone-fragment"><path d="M84 79L109 106L149 87L143 142L111 167L65 166L90 143Z" fill={`url(#stone-${index})`} /><path d="M109 106L143 142L111 167L90 143Z" fill="#353b33" opacity=".45" /><path d="M109 106L113 130L90 143" stroke="#34392f" strokeWidth="2" /></g>
    <path className="stone-crack" d="M79 15L84 79L49 104L13 88M84 79L109 106L149 87M84 79L90 143L65 166" stroke="#edc47c" strokeWidth="2" />
  </svg>;
}

export function FireLanding() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false), visible = useRef(true);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    const section = root.current, surface = canvas.current;
    if (!section || !surface) return;
    let cancelled = false, teardown = () => {};
    let destroyFire = () => {};
    const observer = new IntersectionObserver(entries => { visible.current = entries.some(entry => entry.isIntersecting); });
    observer.observe(section);
    async function setup(section: HTMLElement, surface: HTMLCanvasElement) {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const match = gsap.matchMedia();
      match.add("(prefers-reduced-motion: no-preference)", () => {
        section.dataset.scrollReady = "true";
        const lenis = new Lenis({ duration: .9, smoothWheel: true, syncTouch: false, anchors: true, prevent: node => !!node.closest("[data-lenis-prevent], dialog, [role='dialog']") });
        const tick = (time: number) => lenis.raf(time * 1000);
        const update = () => ScrollTrigger.update();
        lenis.on("scroll", update); gsap.ticker.add(tick);
        const progress = { reach: 0 };
        const timeline = gsap.timeline({ scrollTrigger: {
          trigger: section, start: "top 84px", end: "bottom bottom", scrub: .65,
          invalidateOnRefresh: true, onUpdate: trigger => { section.dataset.progress = trigger.progress.toFixed(3); },
        } });
        timeline.to(section.querySelector(".fire-mascot-turn"), { rotateZ: -4, xPercent: 2, duration: .14, ease: "power2.inOut" }, 0);
        timeline.to(section.querySelector(".fire-mascot-front"), { rotateY: -75, opacity: 0, duration: .12, ease: "power2.in" }, 0);
        timeline.fromTo(section.querySelector(".fire-mascot-profile"), { rotateY: 60, opacity: 0 }, { rotateY: 0, opacity: 1, duration: .12, ease: "power2.out" }, .04);
        timeline.to(section.querySelector(".fire-breath"), { opacity: 1, duration: .045 }, .12);
        timeline.to(progress, { reach: .3, duration: .23, ease: "power1.out", onUpdate: () => section.style.setProperty("--fire-reach", String(progress.reach)) }, .14);
        timeline.to(progress, { reach: 1, duration: .63, ease: "none", onUpdate: () => section.style.setProperty("--fire-reach", String(progress.reach)) }, .37);
        const stations = section.querySelectorAll<HTMLElement>(".fire-station");
        const breath = section.querySelector<HTMLElement>(".fire-breath")!;
        stations.forEach(station => {
          const rect = station.querySelector(".fire-stone")!.getBoundingClientRect();
          const reach = Math.max(.05, Math.min(.94, (rect.left + rect.width / 2 - breath.getBoundingClientRect().left) / breath.offsetWidth));
          const at = reach <= .3 ? .14 + .23 * (1 - Math.sqrt(1 - reach / .3)) : .37 + (reach - .3) / .7 * .63;
          timeline.to(station.querySelector(".stone-crack"), { opacity: 1, duration: .045 }, at - .025);
          timeline.to(station.querySelectorAll(".stone-fragment"), { x: n => [-52, 60, -46, 56][n], y: n => [-65, -52, 72, 82][n], rotate: n => [-28, 35, -32, 42][n], opacity: 0, duration: .12, ease: "power2.in" }, at);
          timeline.to(station.querySelector(".stone-crack"), { opacity: 0, duration: .08 }, at + .04);
          timeline.to(station.querySelector(".fire-station-label"), { opacity: 1, y: 0, duration: .1, ease: "power2.out" }, at + .06);
        });
        destroyFire = createFireBreathRenderer(surface, () => visible.current && !pausedRef.current && progress.reach > .001);
        return () => { destroyFire(); lenis.off("scroll", update); gsap.ticker.remove(tick); lenis.destroy(); delete section.dataset.scrollReady; section.style.removeProperty("--fire-reach"); };
      });
      teardown = () => match.revert();
    }
    void setup(section, surface);
    return () => { cancelled = true; teardown(); destroyFire(); observer.disconnect(); };
  }, []);
  return <section ref={root} className="fire-landing" aria-labelledby="fire-landing-title">
    <div className="fire-scene">
      <div className="fire-scene-heading"><h1 id="fire-landing-title">Small details.<br /><span>Wild possibilities.</span></h1><p>Expressive React components. Open source.<br />A little character goes a long way.</p><Link prefetch={false} href="/components" className="fire-explore">Explore the library <ArrowUpRight size={18} /></Link></div>
      <div className="fire-scene-stage">
        <div className="fire-breath" aria-hidden="true"><canvas ref={canvas} /><div className="fire-breath-core" /></div>
        <div className="fire-mascot"><div className="fire-mascot-turn"><Image className="fire-mascot-front" src="/weakui-character.png" alt="The green WeakUi character turns to breathe fire across four stones" width={420} height={420} priority /><Image className="fire-mascot-profile" src="/weakui-character-profile.svg" alt="" aria-hidden="true" width={420} height={448} loading="eager" /></div><div className="fire-mascot-ground" /></div>
        <nav className="fire-stations" aria-label="Explore WeakUi">{offerings.map((item, index) => <Link key={item.label} href={item.href} prefetch={false} className="fire-station" aria-label={`Explore ${item.label}`}><Stone index={index} /><span className="fire-station-label"><strong>{item.label}<ArrowUpRight size={18} /></strong><span>{item.note}</span></span></Link>)}</nav>
      </div>
      <div className="fire-scene-footer"><span><ArrowDown size={15} />Scroll to spark something.</span><div><button type="button" aria-pressed={paused} aria-label={paused ? "Resume fire animation" : "Pause fire animation"} onClick={() => setPaused(value => !value)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button><a href="#landing-library">Skip animation<ArrowDown size={13} /></a></div></div>
    </div>
  </section>;
}
