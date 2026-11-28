"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EffectHeader, EffectFooter } from "./effect-chrome";
import {
  HeroLighthouseSvg,
  HarbourPopArt,
  LighthousePopArt,
  OpenSeaPopArt,
  PaperBoatSvg,
  PaperFishSvg,
  PaperWaveSvg,
  ReefPopArt,
  type FishKind,
} from "./ocean-art";
import { playPaperSound, unlockPaperAudio } from "./ocean-sound";
import { PROJECT_GITHUB_URL } from "../../lib/site-links";
import "../../styles/effect-landing.css";
import "../../styles/ocean-landing.css";

type FishSpec = {
  id: number;
  kind: FishKind;
  school: number;
  x: number; // 0..100 percent
  y: number; // 0..100 percent inside sea water band
  depth: number; // 0 (back) .. 1 (front)
  hue: number;
  scale: number;
  speed: number; // percent per second
  phase: number;
  peek: boolean;
  dir: 1 | -1;
};

type FishState = {
  x: number;
  y: number;
  sx: number;
  sy: number;
  svx: number;
  svy: number;
  angle: number;
  flip: 1 | -1;
};

/** Deterministic pseudo-random generator so SSR and client markup agree. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeFish(): FishSpec[] {
  const rnd = seeded(42);
  const list: FishSpec[] = [];
  let id = 0;

  // Three loose schools of small cardstock fish; some swim high enough to peek over waves.
  const schoolConfigs = [
    { baseX: 12, baseY: 34, hue: 186, dir: 1 as const, depth: 0.32 },
    { baseX: 48, baseY: 50, hue: 18, dir: -1 as const, depth: 0.78 },
    { baseX: 72, baseY: 42, hue: 40, dir: 1 as const, depth: 0.56 },
  ];
  schoolConfigs.forEach((cfg, schoolIdx) => {
    for (let i = 0; i < 5; i++) {
      list.push({
        id: id++,
        kind: "school",
        school: schoolIdx,
        x: (cfg.baseX + (rnd() - 0.5) * 16 + 100) % 100,
        y: Math.max(26, Math.min(82, cfg.baseY + (rnd() - 0.5) * 14)),
        depth: cfg.depth + (rnd() - 0.5) * 0.1,
        hue: cfg.hue + Math.round((rnd() - 0.5) * 18),
        scale: 0.72 + rnd() * 0.24,
        speed: 2.8 + rnd() * 1.1,
        phase: rnd() * Math.PI * 2,
        peek: i < 2,
        dir: cfg.dir,
      });
    }
  });

  // Three sculpted big fish gliding deeper between the cardstock waves.
  const bigHues = [16, 168, 36];
  for (let i = 0; i < 3; i++) {
    list.push({
      id: id++,
      kind: "big",
      school: -1,
      x: 16 + i * 30 + rnd() * 8,
      y: 52 + rnd() * 24,
      depth: 0.34 + i * 0.2,
      hue: bigHues[i],
      scale: 1.2 + rnd() * 0.24,
      speed: 1.45 + rnd() * 0.55,
      phase: rnd() * Math.PI * 2,
      peek: false,
      dir: i % 2 === 0 ? 1 : -1,
    });
  }

  // Two pulsing cardstock jellyfish drifting gently.
  for (let i = 0; i < 2; i++) {
    list.push({
      id: id++,
      kind: "jelly",
      school: -2,
      x: 24 + i * 48,
      y: 44 + i * 16,
      depth: 0.52 + i * 0.24,
      hue: 292 + i * 28,
      scale: 0.92 + rnd() * 0.16,
      speed: 0.55 + rnd() * 0.2,
      phase: rnd() * Math.PI * 2,
      peek: false,
      dir: i === 0 ? 1 : -1,
    });
  }

  return list;
}

const FISH_SPECS = makeFish();
const FISH_BAND_BACK = FISH_SPECS.map((spec, idx) => ({ spec, idx })).filter(
  ({ spec }) => !spec.peek && spec.depth < 0.45
);
const FISH_BAND_MID = FISH_SPECS.map((spec, idx) => ({ spec, idx })).filter(
  ({ spec }) => !spec.peek && spec.depth >= 0.45 && spec.depth < 0.68
);
const FISH_BAND_FRONT = FISH_SPECS.map((spec, idx) => ({ spec, idx })).filter(
  ({ spec }) => spec.peek || spec.depth >= 0.68
);

const STYLES_LIST = [
  { name: "Polished", note: "Crisp edges and soft depth" },
  { name: "Pixel", note: "Stepped corners and crisp grid" },
  { name: "Neobrutalism", note: "Thick ink and solid offset" },
  { name: "Retro OS", note: "Beveled chrome and classic menus" },
  { name: "Terminal", note: "Monospace ink and hairline rules" },
];

const SWIM_CHANNELS = [
  { id: "ch-1", direction: "ltr" as const, fishes: [{ kind: "school" as const, hue: 188, delay: 0, top: 24 }, { kind: "school" as const, hue: 196, delay: -1.4, top: 48 }, { kind: "big" as const, hue: 18, delay: -4.2, top: 34 }] },
  { id: "ch-2", direction: "rtl" as const, fishes: [{ kind: "jelly" as const, hue: 300, delay: -2, top: 18 }, { kind: "school" as const, hue: 38, delay: -0.8, top: 44 }, { kind: "school" as const, hue: 26, delay: -2.4, top: 30 }] },
  { id: "ch-3", direction: "ltr" as const, fishes: [{ kind: "big" as const, hue: 164, delay: -1.6, top: 28 }, { kind: "school" as const, hue: 190, delay: -3.2, top: 50 }, { kind: "school" as const, hue: 14, delay: -4.8, top: 22 }] },
  { id: "ch-4", direction: "rtl" as const, fishes: [{ kind: "school" as const, hue: 42, delay: -1, top: 38 }, { kind: "jelly" as const, hue: 320, delay: -3.6, top: 20 }, { kind: "school" as const, hue: 182, delay: -2.2, top: 52 }] },
];

function SwimChannel({ channel }: { channel: (typeof SWIM_CHANNELS)[number] }) {
  return (
    <div className={`ocean-swim-channel ocean-swim-${channel.direction}`} aria-hidden="true">
      <div className="ocean-swim-crease" />
      {channel.fishes.map((f, idx) => (
        <span
          key={`${channel.id}-${idx}`}
          className={`ocean-channel-fish ocean-channel-fish-${f.kind}`}
          style={{
            top: `${f.top}%`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <PaperFishSvg kind={f.kind} hue={f.hue} />
        </span>
      ))}
    </div>
  );
}

export function OceanLanding() {
  const pageRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const seaRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<HTMLDivElement>(null);
  const fishNodesRef = useRef<(HTMLSpanElement | null)[]>([]);

  const fishSpecs = FISH_SPECS;
  const fishStateRef = useRef<FishState[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: -9999, y: -9999, active: false });
  const beamTargetRef = useRef<number>(198);
  const beamAngleRef = useRef<number>(198);
  const heroVisibleRef = useRef<boolean>(true);
  const soundEnabledRef = useRef<boolean>(true);

  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [unfolded, setUnfolded] = useState(false);
  const [leapKey, setLeapKey] = useState(0);
  const [hoveredWave, setHoveredWave] = useState<number | null>(null);
  const [activeStop, setActiveStop] = useState<string>("hero");

  useEffect(() => {
    soundEnabledRef.current = soundOn;
  }, [soundOn]);

  // Sync media queries for reduced motion and mobile 2D fallback.
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const mob = matchMedia("(max-width: 760px)");
    const sync = () => {
      setReduced(mq.matches);
      setMobile(mob.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    mob.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      mob.removeEventListener("change", sync);
    };
  }, []);

  // Trigger the pop-up fold entrance right after mount.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setUnfolded(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Unlock Web Audio cleanly on first user interaction.
  useEffect(() => {
    const unlock = () => unlockPaperAudio();
    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("keydown", unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Observe hero visibility so the RAF fish loop pauses when scrolled past.
  useEffect(() => {
    const track = heroTrackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        heroVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(track);
    return () => io.disconnect();
  }, []);

  // Scroll-driven boat voyage across the hero sea and parallax wave offsets.
  useEffect(() => {
    const track = heroTrackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.72);
      const heroProgress = Math.min(1, Math.max(0, -rect.top / scrollable));

      stage.style.setProperty("--sail-progress", heroProgress.toFixed(4));
      if (boatRef.current) {
        if (reduced || mobile) {
          boatRef.current.style.left = "24%";
          boatRef.current.style.transform = "translate3d(0, 0, 26px)";
        } else {
          const leftPct = 10 + heroProgress * 56;
          const bobY = Math.sin(heroProgress * Math.PI * 5) * 7;
          const pitch = Math.cos(heroProgress * Math.PI * 5) * 3.2;
          boatRef.current.style.left = `${leftPct.toFixed(2)}%`;
          boatRef.current.style.transform = `translate3d(0, ${bobY.toFixed(1)}px, 28px) rotate(${pitch.toFixed(2)}deg)`;
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, mobile]);

  // IntersectionObserver for hinged pop-up pieces, staggered paper-fold cards, and active stop marker.
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const popTargets = Array.from(root.querySelectorAll<HTMLElement>("[data-pop]"));
    if (reduced || typeof IntersectionObserver === "undefined") {
      popTargets.forEach((el) => el.setAttribute("data-popped", "true"));
      return;
    }

    const revealed = new WeakSet<HTMLElement>();
    const revealElement = (el: HTMLElement, allowSound: boolean): boolean => {
      if (revealed.has(el)) return false;
      revealed.add(el);
      el.setAttribute("data-popped", "true");
      if (allowSound && el.dataset.pop !== "hero") {
        playPaperSound("fold", soundEnabledRef.current);
        return true;
      }
      return false;
    };

    const io = new IntersectionObserver(
      (entries) => {
        let playedThisBatch = false;
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          // Reveal when intersecting OR if the user scrolled/jumped past it.
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.92) {
            const played = revealElement(el, !playedThisBatch);
            if (played) playedThisBatch = true;
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    popTargets.forEach((el) => {
      if (el.dataset.pop === "hero") {
        el.setAttribute("data-popped", "true");
        revealed.add(el);
      } else {
        io.observe(el);
      }
    });

    const stopSections = Array.from(root.querySelectorAll<HTMLElement>("[data-stop]"));
    const stopIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const name = (entry.target as HTMLElement).dataset.stop;
            if (name) setActiveStop(name);
          }
        });
      },
      { threshold: 0.4 }
    );
    stopSections.forEach((sec) => stopIo.observe(sec));

    return () => {
      io.disconnect();
      stopIo.disconnect();
    };
  }, [reduced]);

  // Occasional fish leaping over the paper boat.
  const triggerLeap = useCallback(() => {
    if (reduced) return;
    setLeapKey((k) => k + 1);
    playPaperSound("splash", soundEnabledRef.current);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const firstTimer = window.setTimeout(() => {
      if (heroVisibleRef.current) setLeapKey((k) => k + 1);
    }, 2600);
    const interval = window.setInterval(() => {
      if (heroVisibleRef.current && !document.hidden) {
        setLeapKey((k) => k + 1);
      }
    }, 6200);
    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(interval);
    };
  }, [reduced]);

  // Live RAF physics loop for fish schools, cursor scatter/regroup, wave peeking, and lighthouse beam easing.
  useEffect(() => {
    fishStateRef.current = fishSpecs.map((spec) => ({
      x: spec.x,
      y: spec.y,
      sx: 0,
      sy: 0,
      svx: 0,
      svy: 0,
      angle: 0,
      flip: spec.dir,
    }));

    if (reduced || mobile) {
      fishSpecs.forEach((spec, idx) => {
        const node = fishNodesRef.current[idx];
        if (!node) return;
        const zPx = Math.round(spec.depth * 62 - 18);
        node.style.left = `${spec.x}%`;
        node.style.top = `${spec.y}%`;
        node.style.transform = `translate3d(-50%, -50%, ${zPx}px) scaleX(${spec.dir}) scale(${spec.scale})`;
      });
      return;
    }

    let raf = 0;
    let prevTime = performance.now();

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!heroVisibleRef.current || document.hidden) {
        prevTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const t = now / 1000;

      // Smooth lighthouse beam angle toward pointer (or gentle autonomous sweep when pointer inactive).
      if (beamRef.current) {
        if (!pointerRef.current.active) {
          beamTargetRef.current = 186 + Math.sin(t * 0.55) * 26;
        }
        let diff = beamTargetRef.current - beamAngleRef.current;
        while (diff > 180) diff -= 360;
        while (diff < -180) diff += 360;
        beamAngleRef.current += diff * Math.min(1, dt * 7);
        beamRef.current.style.transform = `rotate(${beamAngleRef.current.toFixed(2)}deg)`;
      }

      const sea = seaRef.current;
      if (!sea) return;
      const rect = sea.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const ptr = pointerRef.current;

      for (let i = 0; i < fishSpecs.length; i++) {
        const spec = fishSpecs[i];
        const st = fishStateRef.current[i];
        const node = fishNodesRef.current[i];
        if (!st || !node) continue;

        // Species-specific swimming behaviour.
        if (spec.kind === "jelly") {
          st.x += spec.dir * spec.speed * dt;
          if (st.x > 106) st.x = -6;
          if (st.x < -6) st.x = 106;
          const pulseY = Math.sin(t * 1.45 + spec.phase) * 7.5;
          st.y = spec.y + pulseY;
        } else {
          st.x += spec.dir * spec.speed * dt;
          if (st.x > 108) st.x = -8;
          if (st.x < -8) st.x = 108;

          // School fish bob and periodically peek up just over the mid wave crest.
          const bobAmp = spec.peek ? 6.5 : spec.kind === "big" ? 4.2 : 5;
          const bobFreq = spec.kind === "big" ? 1.15 : 2.05;
          const peekBoost = spec.peek ? Math.max(0, Math.sin(t * 0.78 + spec.phase)) * -9 : 0;
          st.y = Math.max(14, Math.min(88, spec.y + Math.sin(t * bobFreq + spec.phase) * bobAmp + peekBoost));
        }

        // Cursor scatter impulse and damped spring regrouping.
        if (ptr.active) {
          const fx = ((st.x + st.sx) / 100) * width;
          const fy = ((st.y + st.sy) / 100) * height;
          const dx = fx - ptr.x;
          const dy = fy - ptr.y;
          const dist = Math.hypot(dx, dy);
          const radius = spec.kind === "big" ? 165 : 138;
          if (dist < radius && dist > 1) {
            const strength = (1 - dist / radius) * (spec.kind === "jelly" ? 95 : 240);
            const nx = dx / dist;
            const ny = dy / dist;
            // Add slight sideways darting so schools fan out organically.
            const fan = (spec.id % 2 === 0 ? 1 : -1) * 0.32;
            st.svx += ((nx - ny * fan) * strength * dt) / (width / 100);
            st.svy += ((ny + nx * fan) * strength * dt) / (height / 100);
          }
        }

        // Spring back to formation (regroup).
        const springK = spec.kind === "jelly" ? 3.2 : 5.5;
        const damping = Math.exp(-4.2 * dt);
        st.svx = (st.svx - st.sx * springK * dt) * damping;
        st.svy = (st.svy - st.sy * springK * dt) * damping;
        st.sx = Math.max(-22, Math.min(22, st.sx + st.svx * dt));
        st.sy = Math.max(-18, Math.min(20, st.sy + st.svy * dt));

        // Face velocity direction while darting, or natural swim heading when regrouped.
        const totalVx = spec.dir * spec.speed + st.svx * 1.4;
        const totalVy = st.svy * 1.1;
        st.flip = totalVx >= 0 ? 1 : -1;
        const targetAngle = spec.kind === "jelly"
          ? Math.max(-14, Math.min(14, st.svx * 0.9))
          : Math.max(-26, Math.min(26, (Math.atan2(totalVy, Math.abs(totalVx) + 2) * 180) / Math.PI));
        st.angle += (targetAngle - st.angle) * Math.min(1, dt * 10);

        const zPx = Math.round(spec.depth * 62 - 18);
        const pxX = st.x + st.sx;
        const pxY = Math.max(12, Math.min(92, st.y + st.sy));
        node.style.left = `${pxX.toFixed(2)}%`;
        node.style.top = `${pxY.toFixed(2)}%`;
        node.style.transform = `translate3d(-50%, -50%, ${zPx}px) rotate(${st.angle.toFixed(1)}deg) scaleX(${st.flip}) scale(${spec.scale.toFixed(2)})`;
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [fishSpecs, reduced, mobile]);

  // Pointer tracking for lighthouse beam, wave hover ripple, and fish scatter.
  const onHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduced || mobile) return;
      const stage = stageRef.current;
      const sea = seaRef.current;
      if (stage) {
        const sr = stage.getBoundingClientRect();
        const rx = ((e.clientX - sr.left) / Math.max(1, sr.width)) * 100;
        const ry = ((e.clientY - sr.top) / Math.max(1, sr.height)) * 100;
        stage.style.setProperty("--mx", `${rx.toFixed(1)}%`);
        stage.style.setProperty("--my", `${ry.toFixed(1)}%`);
      }
      if (sea) {
        const wr = sea.getBoundingClientRect();
        const localX = e.clientX - wr.left;
        const localY = e.clientY - wr.top;
        const insideSea = localY >= -30 && localY <= wr.height + 30;
        pointerRef.current = { x: localX, y: localY, active: insideSea };
        sea.style.setProperty("--wave-x", `${((localX / Math.max(1, wr.width)) * 100).toFixed(1)}%`);
      }
      if (lampRef.current) {
        const lr = lampRef.current.getBoundingClientRect();
        const cx = lr.left + lr.width / 2;
        const cy = lr.top + lr.height / 2;
        const deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
        beamTargetRef.current = deg;
      }
    },
    [reduced, mobile]
  );

  const onHeroPointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    setHoveredWave(null);
  }, []);

  const onTabPress = useCallback(() => {
    unlockPaperAudio();
    playPaperSound("tab", soundEnabledRef.current && !reduced);
  }, [reduced]);

  const toggleSound = useCallback(() => {
    unlockPaperAudio();
    setSoundOn((prev) => {
      const next = !prev;
      if (next && !reduced) {
        playPaperSound("tab", true);
      }
      return next;
    });
  }, [reduced]);

  return (
    <div className="effect-landing ocean-landing" ref={pageRef} data-reduced={reduced ? "true" : undefined}>
      <a className="effect-skip" href="#main">Skip to content</a>
      <EffectHeader />

      <main id="main">
        {/* ============ HERO: 3D POP-UP PAPER OCEAN DIORAMA ============ */}
        <section
          className={`ocean-hero-track${mobile || reduced ? " ocean-hero-track-flat" : ""}`}
          ref={heroTrackRef}
          data-stop="hero"
          aria-labelledby="ocean-title"
        >
          <div
            className={`ocean-hero-stage${unfolded || reduced ? " is-unfolded" : ""}${mobile ? " ocean-scene-flat" : ""}`}
            ref={stageRef}
            onPointerMove={onHeroPointerMove}
            onPointerLeave={onHeroPointerLeave}
          >
            {/* Printed cardstock sky, sun, and drifting cut-paper clouds */}
            <div className="ocean-sky" aria-hidden="true">
              <div className="ocean-paper-grain" />
              <div className="ocean-sun">
                <span className="ocean-sun-inner" />
              </div>
              <div className="ocean-cloud ocean-cloud-1" />
              <div className="ocean-cloud ocean-cloud-2" />
              <div className="ocean-cloud ocean-cloud-3" />
            </div>

            {/* Hero editorial headline card folding up from a paper crease */}
            <div className="ocean-hero-copy">
              <div className="ocean-kicker ocean-fold-card" data-pop="hero">
                <span className="ocean-fold-line">
                  <span>WeakUi / Paper Ocean Edition</span>
                </span>
              </div>
              <h1 id="ocean-title" className="ocean-fold-card" data-pop="hero">
                <span className="ocean-fold-line">
                  <span>Expressive React components,</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>folded out of paper.</span>
                </span>
              </h1>
              <p className="ocean-fold-card ocean-fold-delay-1" data-pop="hero">
                <span className="ocean-fold-line">
                  <span>Open source UI in five appearances. Copy the source,</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>shape the motion, and ship something with craft.</span>
                </span>
              </p>
              <div className="ocean-fold-card ocean-fold-delay-2 ocean-hero-actions" data-pop="hero">
                <Link
                  prefetch={false}
                  href="/components"
                  className="ocean-paper-tab ocean-paper-tab-primary"
                  onPointerDown={onTabPress}
                >
                  Explore components
                </Link>
                <a
                  href={PROJECT_GITHUB_URL}
                  className="ocean-paper-tab ocean-paper-tab-ghost"
                  onPointerDown={onTabPress}
                >
                  View source on GitHub
                </a>
              </div>
            </div>

            {/* 3D pop-up diorama sea, lighthouse, fish, and scroll-driven boat */}
            <div className="ocean-diorama-3d" ref={seaRef}>
              {/* Printed sea floor base */}
              <div className="ocean-sea-floor" aria-hidden="true" />

              {/* Headland lighthouse with pointer-tracking volumetric beam */}
              <div className="ocean-lighthouse-wrap" aria-hidden="true">
                <div className="ocean-lh-lamp-anchor" ref={lampRef}>
                  <div className="ocean-lh-beam" ref={beamRef} />
                </div>
                <HeroLighthouseSvg />
              </div>

              {/* Layer 1: far horizon paper wave */}
              <div
                className={`ocean-wave-layer ocean-wave-1${hoveredWave === 1 ? " is-rippling" : ""}`}
                onPointerEnter={() => setHoveredWave(1)}
                aria-hidden="true"
              >
                <PaperWaveSvg fill="#9bc0cc" highlight="#d7ebf0" crests={8} variant={0} />
              </div>

              {/* Layer 2: back coastal teal paper wave */}
              <div
                className={`ocean-wave-layer ocean-wave-2${hoveredWave === 2 ? " is-rippling" : ""}`}
                onPointerEnter={() => setHoveredWave(2)}
                aria-hidden="true"
              >
                <PaperWaveSvg fill="#5b9bb0" highlight="#b5dce8" crests={7} variant={1} />
              </div>

              {/* Back water fish band: weaves between Wave 2 and Wave 3 */}
              <div className="ocean-fish-layer ocean-fish-band-back" aria-hidden="true">
                {FISH_BAND_BACK.map(({ spec, idx }) => (
                  <span
                    key={spec.id}
                    ref={(el) => {
                      fishNodesRef.current[idx] = el;
                    }}
                    className={`ocean-fish ocean-fish-${spec.kind}`}
                    style={{ left: `${spec.x}%`, top: `${spec.y}%` }}
                  >
                    <PaperFishSvg kind={spec.kind} hue={spec.hue} />
                  </span>
                ))}
              </div>

              {/* Layer 3: mid cerulean paper wave */}
              <div
                className={`ocean-wave-layer ocean-wave-3${hoveredWave === 3 ? " is-rippling" : ""}`}
                onPointerEnter={() => setHoveredWave(3)}
                aria-hidden="true"
              >
                <PaperWaveSvg fill="#2d6f8e" highlight="#8ec7de" crests={6} variant={0} />
              </div>

              {/* Mid water fish band: glides between Wave 3 and Wave 4 */}
              <div className="ocean-fish-layer ocean-fish-band-mid" aria-hidden="true">
                {FISH_BAND_MID.map(({ spec, idx }) => (
                  <span
                    key={spec.id}
                    ref={(el) => {
                      fishNodesRef.current[idx] = el;
                    }}
                    className={`ocean-fish ocean-fish-${spec.kind}`}
                    style={{ left: `${spec.x}%`, top: `${spec.y}%` }}
                  >
                    <PaperFishSvg kind={spec.kind} hue={spec.hue} />
                  </span>
                ))}
              </div>

              {/* Scroll-driven folded paper boat + occasional leaping fish arc */}
              <div className="ocean-boat-wrap" ref={boatRef}>
                {leapKey > 0 && !reduced && (
                  <span key={leapKey} className="ocean-leap-fish" aria-hidden="true">
                    <span className="ocean-leap-fish-body">
                      <PaperFishSvg kind="school" hue={22} />
                    </span>
                    <span className="ocean-leap-splash ocean-splash-1" />
                    <span className="ocean-leap-splash ocean-splash-2" />
                    <span className="ocean-leap-splash ocean-splash-3" />
                  </span>
                )}
                <button
                  type="button"
                  className="ocean-boat-trigger"
                  onClick={triggerLeap}
                  aria-label="Make a paper fish leap over the boat"
                  title="Tap to make a fish leap"
                >
                  <PaperBoatSvg />
                </button>
              </div>

              {/* Layer 4: fore Prussian teal wave */}
              <div
                className={`ocean-wave-layer ocean-wave-4${hoveredWave === 4 ? " is-rippling" : ""}`}
                onPointerEnter={() => setHoveredWave(4)}
                aria-hidden="true"
              >
                <PaperWaveSvg fill="#1f5470" highlight="#6eb2ce" crests={6} variant={1} />
              </div>

              {/* Front peeking fish band: peeks over Wave 4 and tucks behind Wave 5 */}
              <div className="ocean-fish-layer ocean-fish-band-front" aria-hidden="true">
                {FISH_BAND_FRONT.map(({ spec, idx }) => (
                  <span
                    key={spec.id}
                    ref={(el) => {
                      fishNodesRef.current[idx] = el;
                    }}
                    className={`ocean-fish ocean-fish-${spec.kind}`}
                    style={{ left: `${spec.x}%`, top: `${spec.y}%` }}
                  >
                    <PaperFishSvg kind={spec.kind} hue={spec.hue} />
                  </span>
                ))}
              </div>

              {/* Layer 5: front indigo-navy lip wave */}
              <div
                className={`ocean-wave-layer ocean-wave-5${hoveredWave === 5 ? " is-rippling" : ""}`}
                onPointerEnter={() => setHoveredWave(5)}
                aria-hidden="true"
              >
                <PaperWaveSvg fill="#153a52" highlight="#8ec7de" crests={5} variant={0} />
              </div>
            </div>

            {/* Tilt-shift optical miniature lens veil */}
            <div className="ocean-tilt-shift" aria-hidden="true" />

            {/* Subtle corner controls: sound toggle and scroll cue */}
            <div className="ocean-hud">
              <button
                type="button"
                className="ocean-paper-tab ocean-sound-tab"
                onClick={toggleSound}
                aria-pressed={soundOn && !reduced}
                disabled={reduced}
              >
                <span className="ocean-sound-dot" aria-hidden="true" />
                {reduced ? "Sound muted (reduced motion)" : soundOn ? "Paper sound: On" : "Paper sound: Off"}
              </button>
              <div className="ocean-scroll-cue" aria-hidden="true">
                <span className="ocean-scroll-line" />
                <span>Scroll to sail</span>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle nautical stop ledger */}
        <nav className="ocean-voyage-nav" aria-label="Voyage sections">
          <a href="#stop-open" data-active={activeStop === "open" || undefined}>01 Open sea</a>
          <a href="#stop-reef" data-active={activeStop === "reef" || undefined}>02 Reef</a>
          <a href="#stop-harbour" data-active={activeStop === "harbour" || undefined}>03 Harbour</a>
          <a href="#stop-lighthouse" data-active={activeStop === "lighthouse" || undefined}>04 Lighthouse</a>
        </nav>

        <SwimChannel channel={SWIM_CHANNELS[0]} />

        {/* ============ STOP 01: OPEN SEA (2D HINGED POP-UP TEMPLATE) ============ */}
        <section id="stop-open" className="ocean-stop ocean-stop-open" data-stop="open" aria-labelledby="stop-open-title">
          <div className="ocean-stop-inner">
            <div className="ocean-stop-copy">
              <span className="ocean-stop-tag ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Stop 01 / Open sea</span></span>
              </span>
              <h2 id="stop-open-title" className="ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Every piece starts as</span></span>
                <span className="ocean-fold-line ocean-fold-line-2"><span>a clean flat sheet.</span></span>
              </h2>
              <p className="ocean-fold-card ocean-fold-delay-1" data-pop>
                <span className="ocean-fold-line">
                  <span>One crease, one hinge, and it stands on its own.</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>WeakUi ships readable React and CSS source files you own outright, with zero black-box lock-in.</span>
                </span>
              </p>
              <div className="ocean-fold-card ocean-fold-delay-2 ocean-stop-actions" data-pop>
                <Link prefetch={false} href="/components" className="ocean-paper-tab" onPointerDown={onTabPress}>
                  Browse 135+ components
                </Link>
              </div>
            </div>
            <div className="ocean-stop-art" data-pop>
              <OpenSeaPopArt />
            </div>
          </div>
        </section>

        <SwimChannel channel={SWIM_CHANNELS[1]} />

        {/* ============ STOP 02: REEF (2D HINGED POP-UP TEMPLATE) ============ */}
        <section id="stop-reef" className="ocean-stop ocean-stop-reef" data-stop="reef" aria-labelledby="stop-reef-title">
          <div className="ocean-stop-inner ocean-stop-reverse">
            <div className="ocean-stop-copy">
              <span className="ocean-stop-tag ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Stop 02 / Reef</span></span>
              </span>
              <h2 id="stop-reef-title" className="ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Five appearances cut</span></span>
                <span className="ocean-fold-line ocean-fold-line-2"><span>from the same cardstock.</span></span>
              </h2>
              <p className="ocean-fold-card ocean-fold-delay-1" data-pop>
                <span className="ocean-fold-line">
                  <span>Switch moods without rewriting component logic.</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>Every component shares accessible keyboard defaults, light and dark palettes, and reduced-motion fallbacks.</span>
                </span>
              </p>
              <ul className="ocean-style-swatches ocean-fold-card ocean-fold-delay-2" data-pop aria-label="WeakUi appearances">
                {STYLES_LIST.map((item) => (
                  <li key={item.name} className="ocean-swatch">
                    <strong>{item.name}</strong>
                    <span>{item.note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ocean-stop-art" data-pop>
              <ReefPopArt />
            </div>
          </div>
        </section>

        <SwimChannel channel={SWIM_CHANNELS[2]} />

        {/* ============ STOP 03: HARBOUR (2D HINGED POP-UP TEMPLATE) ============ */}
        <section id="stop-harbour" className="ocean-stop ocean-stop-harbour" data-stop="harbour" aria-labelledby="stop-harbour-title">
          <div className="ocean-stop-inner">
            <div className="ocean-stop-copy">
              <span className="ocean-stop-tag ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Stop 03 / Harbour</span></span>
              </span>
              <h2 id="stop-harbour-title" className="ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Printed guides, blocks,</span></span>
                <span className="ocean-fold-line ocean-fold-line-2"><span>and tactile stickers.</span></span>
              </h2>
              <p className="ocean-fold-card ocean-fold-delay-1" data-pop>
                <span className="ocean-fold-line">
                  <span>Dock in the documentation to test live props,</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>drop in full page sections, or decorate your interface with peelable stickers.</span>
                </span>
              </p>
              <div className="ocean-fold-card ocean-fold-delay-2 ocean-stop-actions" data-pop>
                <Link prefetch={false} href="/docs" className="ocean-paper-tab" onPointerDown={onTabPress}>
                  Read the docs
                </Link>
                <Link prefetch={false} href="/blocks" className="ocean-paper-tab ocean-paper-tab-ghost" onPointerDown={onTabPress}>
                  Explore blocks
                </Link>
                <Link prefetch={false} href="/stickers" className="ocean-paper-tab ocean-paper-tab-ghost" onPointerDown={onTabPress}>
                  Sticker studio
                </Link>
              </div>
            </div>
            <div className="ocean-stop-art" data-pop>
              <HarbourPopArt />
            </div>
          </div>
        </section>

        <SwimChannel channel={SWIM_CHANNELS[3]} />

        {/* ============ STOP 04: LIGHTHOUSE (2D HINGED POP-UP TEMPLATE) ============ */}
        <section id="stop-lighthouse" className="ocean-stop ocean-stop-lighthouse" data-stop="lighthouse" aria-labelledby="stop-light-title">
          <div className="ocean-stop-inner ocean-stop-reverse">
            <div className="ocean-stop-copy">
              <span className="ocean-stop-tag ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Stop 04 / Lighthouse</span></span>
              </span>
              <h2 id="stop-light-title" className="ocean-fold-card" data-pop>
                <span className="ocean-fold-line"><span>Take the source and</span></span>
                <span className="ocean-fold-line ocean-fold-line-2"><span>light your own way.</span></span>
              </h2>
              <p className="ocean-fold-card ocean-fold-delay-1" data-pop>
                <span className="ocean-fold-line">
                  <span>Install a single component through the registry,</span>
                </span>
                <span className="ocean-fold-line ocean-fold-line-2">
                  <span>download its portable ZIP bundle, or copy the code straight into your repository.</span>
                </span>
              </p>
              <div className="ocean-fold-card ocean-fold-delay-2 ocean-stop-actions" data-pop>
                <Link prefetch={false} href="/components" className="ocean-paper-tab ocean-paper-tab-primary" onPointerDown={onTabPress}>
                  Open the catalogue
                </Link>
                <a href={PROJECT_GITHUB_URL} className="ocean-paper-tab ocean-paper-tab-ghost" onPointerDown={onTabPress}>
                  Star on GitHub
                </a>
              </div>
            </div>
            <div className="ocean-stop-art" data-pop>
              <LighthousePopArt />
            </div>
          </div>
        </section>

        {/* ============ FINAL POSTCARD CTA ============ */}
        <section className="ocean-cta" aria-labelledby="ocean-cta-title">
          <div className="ocean-postcard" data-pop>
            <span className="ocean-postmark" aria-hidden="true">WEAKUI / PORT 01</span>
            <h2 id="ocean-cta-title" className="ocean-fold-card" data-pop>
              <span className="ocean-fold-line"><span>Ready to set sail?</span></span>
            </h2>
            <p className="ocean-fold-card ocean-fold-delay-1" data-pop>
              <span className="ocean-fold-line">
                <span>Pick a component, unfold its source, and build an interface people remember.</span>
              </span>
            </p>
            <div className="ocean-fold-card ocean-fold-delay-2 ocean-hero-actions" data-pop>
              <Link prefetch={false} href="/components" className="ocean-paper-tab ocean-paper-tab-primary" onPointerDown={onTabPress}>
                Explore components
              </Link>
              <Link prefetch={false} href="/docs" className="ocean-paper-tab ocean-paper-tab-ghost" onPointerDown={onTabPress}>
                Getting started
              </Link>
            </div>
          </div>
        </section>
      </main>

      <EffectFooter />
    </div>
  );
}
