import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EffectFooter, EffectHeader } from "../../components/landing/effect-chrome";
import "../../styles/effect-landing.css";
import "../../styles/brand-kit.css";

export const metadata: Metadata = {
  title: "WeakUi brand kit",
  description: "Download the WeakUi Interlock logo in green, mint, and pink vector and raster formats.",
  alternates: { canonical: "/brand" },
};

const assetPath = "/brand/weakui-concepts/logo_final";

const variants = [
  {
    name: "Interlock Green",
    role: "Primary identity",
    description: "The logo used on the website and in browser tabs.",
    image: assetPath + "/interlock-green.svg",
    alt: "WeakUi Interlock mark in green",
    colors: ["#f4ffef", "#9df77e", "#50d878", "#27b969"],
    downloads: [
      { label: "SVG vector", href: assetPath + "/interlock-green.svg", filename: "weakui-interlock-green.svg" },
      { label: "Single-color SVG", href: assetPath + "/interlock-green-mono.svg", filename: "weakui-interlock-green-mono.svg" },
      { label: "1024 px PNG", href: assetPath + "/interlock-green-1024.png", filename: "weakui-interlock-green-1024.png" },
      { label: "64 px icon PNG", href: assetPath + "/interlock-green.png", filename: "weakui-interlock-green-64.png" },
    ],
  },
  {
    name: "Interlock Mint",
    role: "Alternate color",
    description: "A softer treatment for calm, lighter visual systems.",
    image: assetPath + "/interlock-mint.svg",
    alt: "WeakUi Interlock mark in mint",
    colors: ["#f4ffef", "#b9efc5"],
    downloads: [
      { label: "SVG vector", href: assetPath + "/interlock-mint.svg", filename: "weakui-interlock-mint.svg" },
      { label: "Single-color SVG", href: assetPath + "/interlock-mint-mono.svg", filename: "weakui-interlock-mint-mono.svg" },
      { label: "1024 px PNG", href: assetPath + "/interlock-mint-1024.png", filename: "weakui-interlock-mint-1024.png" },
      { label: "64 px icon PNG", href: assetPath + "/interlock-mint.png", filename: "weakui-interlock-mint-64.png" },
    ],
  },
  {
    name: "Interlock Baby Pink",
    role: "Accent color",
    description: "A gentle accent treatment for small, expressive moments.",
    image: assetPath + "/interlock-baby-pink.svg",
    alt: "WeakUi Interlock mark in baby pink and green",
    colors: ["#f8c8dc", "#9df77e", "#50d878", "#27b969"],
    downloads: [
      { label: "SVG vector", href: assetPath + "/interlock-baby-pink.svg", filename: "weakui-interlock-baby-pink.svg" },
      { label: "Single-color SVG", href: assetPath + "/interlock-baby-pink-mono.svg", filename: "weakui-interlock-baby-pink-mono.svg" },
      { label: "1024 px PNG", href: assetPath + "/interlock-baby-pink-1024.png", filename: "weakui-interlock-baby-pink-1024.png" },
      { label: "64 px icon PNG", href: assetPath + "/interlock-baby-pink.png", filename: "weakui-interlock-baby-pink-64.png" },
    ],
  },
];

export default function BrandKitPage() {
  return (
    <div className="effect-landing brand-kit">
      <a className="effect-skip" href="#main">Skip to content</a>
      <EffectHeader current="brand" />
      <main id="main" className="brand-main">
        <section className="brand-hero" aria-labelledby="brand-title">
          <div className="brand-hero-copy">
            <p className="brand-eyebrow"><span /> WEAKUI / BRAND ASSETS</p>
            <h1 id="brand-title">A little interlock.<br /><span>A lot of character.</span></h1>
            <p className="brand-intro">Download the green Interlock logo or get all three colors, single-color vectors, and transparent PNGs in one ZIP.</p>
            <div className="brand-hero-actions">
              <a className="brand-button brand-button-primary" href={assetPath + "/interlock-green.svg"} download="weakui-interlock-green.svg">Download primary SVG <svg className="brand-download-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v8m-3-3 3 3 3-3M3 12v2h10v-2" /></svg></a>
              <a className="brand-button brand-button-secondary" href={assetPath + "/weakui-interlock-brand-kit.zip"} download="weakui-interlock-brand-kit.zip">Download full kit <svg className="brand-download-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v8m-3-3 3 3 3-3M3 12v2h10v-2" /></svg></a>
            </div>
            <div className="brand-lockup">
              <Image src={assetPath + "/interlock-green.svg"} width={42} height={42} alt="" aria-hidden="true" />
              <span>WeakUi<span>.</span></span>
            </div>
          </div>
          <div className="brand-hero-art">
            <div className="brand-art-grid" aria-hidden="true" />
            <Image className="brand-hero-mark" src={assetPath + "/interlock-green.svg"} width={340} height={340} alt="WeakUi Interlock logo in green" />
            <span className="brand-art-label">01 / INTERLOCK GREEN</span>
          </div>
        </section>

        <section className="brand-variants" id="variants" aria-labelledby="variants-title">
          <div className="brand-section-heading">
            <div>
              <p className="brand-eyebrow">COLORWAYS / 03</p>
              <h2 id="variants-title">One mark, three moods.</h2>
            </div>
            <p>Use the green mark as the default. Choose a color variation when it supports the surrounding design.</p>
          </div>
          <div className="brand-variant-grid">
            {variants.map((variant, index) => (
              <article className="brand-variant-card" key={variant.name}>
                <div className="brand-variant-preview">
                  <span className="brand-variant-index">0{index + 1}</span>
                  <Image src={variant.image} width={220} height={220} alt={variant.alt} />
                  <div className="brand-swatches" aria-hidden="true">
                    {variant.colors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
                  </div>
                </div>
                <div className="brand-variant-copy">
                  <p className="brand-variant-role">{variant.role}</p>
                  <h3>{variant.name}</h3>
                  <p>{variant.description}</p>
                  <div className="brand-downloads" role="group" aria-label={"Download " + variant.name}>
                    {variant.downloads.map((download) => (
                      <a key={download.href} href={download.href} download={download.filename} aria-label={"Download " + variant.name + " " + download.label}>
                        <span>{download.label}</span><svg className="brand-download-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v8m-3-3 3 3 3-3M3 12v2h10v-2" /></svg>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="brand-guidance" aria-labelledby="guidance-title">
          <div className="brand-guidance-heading">
            <p className="brand-eyebrow">A FEW GOOD RULES</p>
            <h2 id="guidance-title">Let the mark breathe.</h2>
          </div>
          <div className="brand-guidance-grid">
            <article><span>01</span><h3>Start with the vector</h3><p>Use SVG for websites and products. It stays sharp at every display size.</p></article>
            <article><span>02</span><h3>Keep the proportions</h3><p>Scale the mark evenly and preserve its transparent background.</p></article>
            <article><span>03</span><h3>Choose clear contrast</h3><p>Place the pale folds on a dark field so the full interlocking shape remains visible.</p></article>
          </div>
        </section>
        <div className="brand-back-link"><Link href="/">Back to WeakUi <svg className="brand-arrow-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10m-4-4 4 4-4 4" /></svg></Link></div>
      </main>
      <EffectFooter />
    </div>
  );
}
