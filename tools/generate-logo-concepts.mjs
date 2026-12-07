import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { zipSync, strToU8 } from "fflate";

const root = path.resolve("public/brand/weakui-concepts");
await mkdir(root, { recursive: true });
const ink = "#191c19";
const studies = [
  {
    id: "wisp", name: "Wisp", note: "The little ghost with a W-shaped hem.", background: "#fa4556", color: "#f4f3e9", eyes: ink,
    body: "M24 94V57C24 31 39 15 61 15C85 15 103 31 104 56L106 91Q107 105 97 100L86 94L75 108Q71 113 66 106L57 96L46 109Q42 113 37 107L30 99Q24 106 24 94Z",
    face: "M39 57Q49 55 58 61Q57 74 47 74Q36 73 39 57ZM72 60Q83 53 93 55Q95 70 84 73Q74 74 72 60Z",
    details: '<path d="M36 48Q39 31 54 27" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M62 80l5-2 5 2" fill="none" stroke="#191c19" stroke-width="3.5" stroke-linecap="round"/>',
  },
  {
    id: "kindle", name: "Kindle", note: "A fiery mischief-maker, ready to build.", background: "#1b211a", color: "#ff8b3d", eyes: "#fff2c4",
    body: "M30 106Q12 89 21 65Q23 57 27 51Q28 65 38 64Q24 36 48 17Q46 34 60 39Q69 32 69 11Q91 24 89 48Q101 43 103 34Q120 65 106 88Q95 112 68 114Q43 115 30 106Z",
    face: "M35 64L57 68Q55 84 45 83Q34 82 35 64ZM72 67L95 60Q100 80 88 83Q75 86 72 67Z",
    details: '<path d="M56 95q10 7 18-3" fill="none" stroke="#191c19" stroke-width="4" stroke-linecap="round"/><path d="M51 31l5 13" stroke="#ffbc66" stroke-width="5" stroke-linecap="round"/>',
  },
  {
    id: "pocket", name: "Pocket", note: "A tiny bag full of interface parts.", background: "#e9efdf", color: "#c5ec77", eyes: ink,
    body: "M30 27L44 32L63 23L82 31L98 25L106 99Q107 108 99 105L86 98L75 110L63 101L51 112L39 100L25 106Q18 109 21 99Z",
    face: "M45 53L34 63L45 73L50 67L44 63L51 57ZM79 53L91 63L79 73L74 67L81 63L74 57Z",
    details: '<path d="M49 36v-5q0-14 14-14t14 14v5" fill="none" stroke="#191c19" stroke-width="5" stroke-linecap="round"/><path d="M55 83q8 5 15-1" fill="none" stroke="#191c19" stroke-width="3.5" stroke-linecap="round"/>',
  },
  {
    id: "moxie", name: "Moxie", note: "Soft edges. A very strong opinion.", background: "#cbb8ed", color: "#73529b", eyes: "#faf2d9",
    body: "M20 66Q9 45 28 33Q41 23 49 38Q60 22 75 36Q86 16 101 30Q119 46 105 63Q120 80 105 94Q94 106 81 96Q72 117 57 103Q41 116 32 101Q13 104 17 87Q9 74 20 66Z",
    face: "M35 57Q46 51 57 57L55 75Q45 83 36 73ZM71 57Q83 49 96 55L93 74Q81 81 72 73Z",
    details: '<path d="M44 61v9m38-9v9" stroke="#191c19" stroke-width="6" stroke-linecap="round"/><path d="M57 87q9-6 16 0" fill="none" stroke="#191c19" stroke-width="3.5" stroke-linecap="round"/>',
  },
  {
    id: "wobble", name: "Wobble", note: "The W becomes the whole character.", background: "#b9df8a", color: "#26372b", eyes: "#e6f8c4",
    body: "M18 34Q18 26 26 27L36 28Q43 28 43 35L46 72L55 49Q58 41 65 42Q71 42 74 51L82 72L85 35Q86 28 93 29L103 30Q111 30 110 39L102 95Q100 110 87 109Q79 108 75 98L65 77L55 98Q50 111 38 108Q27 106 25 95Z",
    face: "M31 40Q37 38 38 46L40 56Q34 62 29 56L28 46Q28 41 31 40ZM93 42Q98 39 101 44L100 57Q95 62 90 57L91 47Q91 43 93 42Z",
    details: '<path d="M57 59q8 7 15 0" fill="none" stroke="#e6f8c4" stroke-width="3" stroke-linecap="round"/>',
  },
  {
    id: "bit", name: "Bit", note: "One odd little component, perfectly fitted.", background: "#ffab73", color: "#fff0ce", eyes: ink,
    body: "M31 24H51Q50 13 63 13Q77 13 75 24H96Q104 24 104 33V53Q116 51 116 64Q116 77 104 75V96Q104 104 96 104H76Q78 116 65 116Q52 116 54 104H31Q23 104 23 96V75Q11 78 11 65Q11 52 23 54V33Q23 24 31 24Z",
    face: "M38 49Q38 45 42 45H51Q55 45 55 49V64Q55 68 51 68H42Q38 68 38 64ZM74 45H86V51H80V56H86V62H74Z",
    details: '<path d="M51 82h25" stroke="#191c19" stroke-width="4" stroke-linecap="round"/><path d="M33 34h15" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>',
  },
];

const svg = (content, viewBox = "0 0 128 128", extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${extra}>${content}</svg>`;
function art(study) {
  return `<path d="${study.body}" fill="${study.color}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/><path d="${study.face}" fill="${study.eyes}"/>${study.details}`;
}
function mono(study) {
  const handle = study.id === "pocket" ? `<path d="M49 36v-5q0-14 14-14t14 14v5" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>` : "";
  return `<defs><mask id="cut"><path d="${study.body}" fill="white" stroke="white" stroke-width="6" stroke-linejoin="round"/><path d="${study.face}" fill="black"/></mask></defs><path d="${study.body}" fill="${ink}" stroke="${ink}" stroke-width="6" stroke-linejoin="round" mask="url(#cut)"/>${handle}`;
}
const entries = {};
for (const study of studies) {
  const source = svg(`<title>WeakUi ${study.name} logo concept</title>${art(study)}`);
  const silhouette = svg(`<title>WeakUi ${study.name}, one color</title>${mono(study)}`);
  await writeFile(path.join(root, `${study.id}.svg`), source);
  await writeFile(path.join(root, `${study.id}-mono.svg`), silhouette);
  const png = await sharp(Buffer.from(source)).resize(1024, 1024).png().toBuffer();
  await writeFile(path.join(root, `${study.id}.png`), png);
  entries[`${study.id}.svg`] = strToU8(source); entries[`${study.id}-mono.svg`] = strToU8(silhouette); entries[`${study.id}.png`] = png;
}
const panels = studies.map((study, i) => {
  const x = (i % 3) * 480, y = Math.floor(i / 3) * 420 + 150;
  const foreground = i === 1 ? "#faf5e6" : ink;
  return `<g transform="translate(${x} ${y})"><path d="M0 0H480V420H0Z" fill="${study.background}"/><g transform="translate(143 37) scale(1.5)">${art(study)}</g><text x="30" y="286" fill="${foreground}" font-size="29" font-weight="700">${study.name}</text><text x="30" y="315" fill="${foreground}" font-size="15">${study.note}</text><g transform="translate(30 348) scale(.22)">${art(study)}</g><text x="66" y="369" fill="${foreground}" font-size="23" font-weight="750" letter-spacing="-.5">WeakUi</text><text x="450" y="370" text-anchor="end" fill="${foreground}" font-size="13">${study.id}.svg</text></g>`;
}).join("");
const board = svg(`<style>text{font-family:Arial,sans-serif}</style><path d="M0 0H1440V1050H0Z" fill="#f6f5ef"/><text x="30" y="64" font-size="36" font-weight="750" letter-spacing="-1" fill="${ink}">WeakUi logo studies</text><text x="30" y="107" font-size="19" fill="#51584b">Six original characters. Bold silhouettes. Built to work small.</text><text x="1410" y="64" text-anchor="end" font-size="15" fill="#51584b">DECEMBER 2026</text>${panels}<text x="30" y="1026" font-size="15" fill="#51584b">Exploration set: color SVG, single-color SVG and transparent 1024px PNG for every concept.</text>`, "0 0 1440 1050");
await writeFile(path.join(root, "logo-board.svg"), board);
await sharp(Buffer.from(board)).resize(1920).png().toFile(path.join(root, "logo-board.png"));
entries["logo-board.svg"] = strToU8(board);
const readme = `# WeakUi logo concepts\n\nSix original, hand-authored SVG character marks, created as an exploration set. The current site logo is unchanged.\n\n${studies.map(s => `- ${s.name}: ${s.note}`).join("\n")}\n\nEach concept includes a transparent color SVG, a single-color SVG with transparent eye cutouts and a transparent 1024px PNG. The contact sheet is logo-board.svg or logo-board.png.\n\nOpen index.html for a responsive gallery with downloads and small-size previews. Logos have no external image, font or network dependencies. Lettering on the contact sheet is a presentation label rather than a final wordmark.\n\nArtwork: original WeakUi concept artwork, MIT, under the repository LICENSE. Recreate with node tools/generate-logo-concepts.mjs. No image generation model was used.\n`;
await writeFile(path.join(root, "README.md"), readme); entries["README.md"] = strToU8(readme); entries["LICENSE"] = new Uint8Array(await readFile("LICENSE"));
const gallery = studies.map(s => `<article style="--tile:${s.background};--tile-ink:${s.id === "kindle" ? "#faf5e6" : ink}"><div class="art"><img src="${s.id}.svg" alt="${s.name} character mark" width="240" height="240"/></div><h2>${s.name}</h2><p>${s.note}</p><div class="samples" aria-label="Small size previews"><img src="${s.id}.svg" alt="" width="16" height="16"/><img src="${s.id}.svg" alt="" width="24" height="24"/><img src="${s.id}.svg" alt="" width="32" height="32"/><img src="${s.id}-mono.svg" alt="Single color version" width="40" height="40"/></div><div class="downloads"><a href="${s.id}.svg" download>Color SVG</a><a href="${s.id}-mono.svg" download>Mono SVG</a><a href="${s.id}.png" download>PNG</a></div></article>`).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>WeakUi logo studies</title><style>@font-face{font-family:Geist;src:url('/fonts/geist-latin.woff2')}*{box-sizing:border-box}body{margin:0;background:#f6f5ef;color:${ink};font-family:Geist,Arial,sans-serif}header{padding:clamp(24px,5vw,72px);display:flex;justify-content:space-between;gap:24px;align-items:end}h1{font-size:clamp(32px,4vw,58px);font-weight:600;letter-spacing:-.035em;line-height:1.05;margin:0 0 18px}header p{margin:0;line-height:1.6;max-width:55ch;color:#50594b}header a{color:inherit;text-underline-offset:5px;white-space:nowrap;min-height:44px;display:inline-flex;align-items:center}main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}article{padding:28px 32px 34px;background:var(--tile);color:var(--tile-ink)}.art{height:260px;display:grid;place-items:center}.art img{max-width:100%;object-fit:contain}h2{font-size:30px;letter-spacing:-.03em;margin:22px 0 8px;font-weight:600}article p{font-size:14px;min-height:40px;line-height:1.5;margin:0}.samples{display:flex;align-items:center;gap:20px;height:70px;margin:10px 0}.samples img:last-child{margin-left:auto;background:#f6f5ef;border-radius:8px;padding:4px}.downloads{display:flex;gap:18px;flex-wrap:wrap}.downloads a{color:inherit;font-size:13px;text-underline-offset:5px;min-height:44px;display:inline-flex;align-items:center}a:focus-visible{outline:2px solid currentColor;outline-offset:5px}footer{padding:28px 5vw;line-height:1.6;font-size:13px;color:#50594b}@media(max-width:1000px){main{grid-template-columns:repeat(2,minmax(0,1fr))}header{align-items:start;flex-direction:column}}@media(max-width:560px){main{grid-template-columns:1fr}.art{height:230px}article{padding:22px 28px}h2{margin-top:14px}}</style></head><body><header><div><h1>WeakUi logo studies.</h1><p>Six original little characters with bold silhouettes and expressive faces. Try them small, compare the outlines and take your favorites.</p></div><a href="weakui-logo-concepts.zip" download>Download the whole set ↗</a></header><main>${gallery}</main><footer>Exploration set. The current site logo stays in place while you choose. Each mark includes color SVG, single-color SVG and transparent 1024px PNG. Original WeakUi artwork, MIT.</footer></body></html>`;
await writeFile(path.join(root, "index.html"), html);
entries["index.html"] = strToU8(html);
entries["logo-board.png"] = new Uint8Array(await readFile(path.join(root, "logo-board.png")));
await writeFile(path.join(root, "weakui-logo-concepts.zip"), zipSync(entries));
console.log(`Created ${studies.length} concepts, contact sheet, gallery and ZIP in ${root}`);
