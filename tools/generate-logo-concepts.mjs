import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { strToU8, zipSync } from "fflate";
import sharp from "sharp";

const root = path.resolve("public/brand/weakui-concepts");
const ink = "#171b19";
const paper = "#f8f6ef";
const fold = "M12 19 38 46 52 32h10l12-12q3-3 8-3h32L69 60H22q-10 0-10-10Z";
const foldBack = "rotate(180 64 64)";

const studies = [
  {
    id: "interlock",
    name: "Interlock",
    background: "#101b16",
    foreground: "#f2f9e9",
    shape: fold,
    color: "#f2ffed",
    foldBack: "#c7efcd",
  },
  {
    id: "wisp",
    name: "Wisp",
    background: "#ff555a",
    shape: "M22 89V62C22 34 40 15 67 15c26 0 42 18 42 45v33c0 9-7 13-14 8l-8-5-10 10c-4 4-10 4-14 0L51 95c-9 9-21 13-34 9 3-4 5-10 5-15Z",
    color: "#202321",
    cutouts: "M36 55c7-2 15 0 25 5-3 10-8 14-15 13-8-1-11-7-10-18ZM72 59c9-6 17-8 24-6 0 11-4 18-11 19-7 0-12-4-13-13Z",
    detail: '<path fill="#fff1da" d="M28 91V62c0-24 15-41 39-41 22 0 36 15 36 39v31c0 5-3 7-7 4l-10-7-13 13q-2 2-5 0L51 86c-9 9-18 13-25 13q2-4 2-8Z"/><path fill="#e8ccb5" d="M85 27c9 9 12 20 12 33v28l6 4V60c0-15-7-27-18-33ZM68 101l-9-8 4-4 8 6 11-11 4 4-13 13q-2 2-5 0Z"/><path fill="#202321" d="M63 78q4-5 8 0-2 4-4 4t-4-4Z"/>',
    face: "#202321",
  },
  {
    id: "kindle",
    name: "Kindle",
    background: "#23181c",
    foreground: "#fff4db",
    shape: "M21 70c0-11 5-21 13-30 0 9 4 14 9 15-5-18 7-35 23-45-3 14 2 22 9 29 3-5 5-11 5-18 20 11 31 27 31 49 0 25-19 43-46 43S21 95 21 70Z",
    color: "#f45939",
    cutouts: "M33 64c6-3 16 0 27 6-3 12-9 17-17 15-8-1-11-8-10-21ZM71 69c10-5 21-8 28-5 1 13-4 21-13 22-8 1-13-6-15-17Z",
    detail: '<path fill="#b93136" d="M24 82c14 16 35 22 56 15 14-4 24-13 30-26-1 24-19 42-45 42-20 0-35-11-41-31Z"/>',
    face: "#ffdc78",
    accent: '<path fill="#392127" d="M47 67a5 5 0 1 1 8 5 5 5 0 0 1-8-5Zm31 0q5-2 9-3a5 5 0 1 1-9 3ZM59 91q5 2 11-1c-2 7-8 8-11 1Z"/>',
  },
  {
    id: "pocket",
    name: "Pocket",
    background: "#e4eacd",
    shape: "M19 37q0-5 5-5h17c1-13 9-20 23-20s22 7 23 20h17q5 0 5 5l5 60q0 8-8 8H22q-8 0-8-8Z",
    color: "#232a22",
    opening: "M48 31c1-8 6-12 16-12s15 4 16 12Z",
    cutouts: "M38 59l11-7 5 6-7 5 7 5-5 6-11-8q-5-3 0-7ZM75 58q0-5 5-5t5 5v11q0 5-5 5t-5-5Z",
    detail: '<path fill="#bfe666" d="M25 38h78l5 58q0 3-3 3H23q-3 0-3-3Z"/><path fill="#8db34b" d="M94 38h9l5 58q0 3-3 3H23l6-8h60Z"/><path fill="#232a22" d="M56 82h13q-5 7-13 0Z"/>',
    face: "#232a22",
  },
  {
    id: "moxie",
    name: "Moxie",
    background: "#e2d5f8",
    shape: "M24 81C12 66 15 46 30 37c6-13 19-19 32-13 14-9 32-5 41 9 16 10 20 29 10 43-3 18-19 28-35 24l-12 9-7-8c-18 8-34-2-35-20Z",
    color: "#5c417a",
    cutouts: "M36 60c10-12 28-16 51-11l10 4-5 14c-3 7-10 11-18 11H52c-10 0-17-8-16-18Z",
    detail: '<path fill="#845faf" d="M25 60c0-7 3-13 10-17 5-11 16-16 26-9 14-9 29-6 36 5 7 4 11 11 12 17-15-14-30-18-48-16-14 1-27 8-36 20Z"/>',
    face: "#f4e6fc",
    accent: '<path fill="#3b2851" d="M57 54q6-2 12-2l-2 14q-1 5-6 5-6-1-5-6ZM79 51h10l-2 6h-9Z"/>',
  },
  {
    id: "wobble",
    name: "Wobble",
    background: "#d8f289",
    shape: "M11 32q-1-5 5-5h15q5 0 6 5l8 38 12-28q2-5 7-5h4q5 0 7 5l10 26 8-36q1-5 6-5h15q6 0 5 5l-15 57q-3 12-16 12h-6q-7 0-11-7l-6-14-6 14q-4 7-13 7h-3q-14 0-18-13Z",
    color: "#1b392b",
    cutouts: "M23 39h7l3 12h-7ZM100 39h8l-3 12h-8Z",
    face: "#d8f289",
  },
  {
    id: "bit",
    name: "Bit",
    background: "#f9c68d",
    shape: "M22 30h13l10-10h51l11 11v13h7v31h-7v12q0 9-9 9H85v10H49V96H30q-9 0-9-9V75h-7V50h8Z",
    color: "#33261f",
    cutouts: "M42 53h9v7h-9Zm0 10h9v7h-9ZM78 52h12v6h-6v6h6v6H78ZM56 76h17v5H56Z",
    detail: '<path fill="#fae7bf" d="M28 36h11l10-10h44l8 8v51q0 5-5 5H33q-5 0-5-5Z"/><path fill="#e4a966" d="M33 85h63V31l5 4v50q0 5-5 5H33q-5 0-5-5Z"/><path fill="#f8ad63" d="M56 96h22v4H56Z"/>',
    face: "#33261f",
  },
];

function artwork(study, mono = false) {
  const outline = study.shape + (study.opening ?? "");
  const shape = `<path d="${outline}" fill="${mono ? ink : study.color}" fill-rule="evenodd"/>`;
  if (study.foldBack) {
    return `${shape}<path d="${study.shape}" transform="${foldBack}" fill="${mono ? ink : study.foldBack}"/>`;
  }
  if (mono) {
    return `<path d="${outline}${study.cutouts ?? ""}" fill="${ink}" fill-rule="evenodd"/>`;
  }
  return `${shape}${study.detail ?? ""}${study.cutouts ? `<path d="${study.cutouts}" fill="${study.face}"/>` : ""}${study.accent ?? ""}`;
}

const svg = (content, viewBox = "0 0 128 128") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>\n`;

await mkdir(root, { recursive: true });
const entries = {};
async function save(name, data) {
  await writeFile(path.join(root, name), data);
  entries[name] = typeof data === "string" ? strToU8(data) : data;
}

for (const study of studies) {
  const source = svg(`<title>WeakUi ${study.name}</title>${artwork(study)}`);
  await save(`${study.id}.svg`, source);
  await save(`${study.id}-mono.svg`, svg(`<title>WeakUi ${study.name}, single color</title>${artwork(study, true)}`));
  await save(`${study.id}.png`, await sharp(Buffer.from(source)).resize(1024, 1024).png().toBuffer());
}

const [featured, ...characters] = studies;
const panels = characters.map((study, i) => {
  const x = (i % 3) * 480;
  const y = 582 + Math.floor(i / 3) * 330;
  return `
  <g transform="translate(${x} ${y})">
    <path d="M0 0H480V330H0Z" fill="${study.background}"/>
    <g transform="translate(154 30) scale(1.35)">${artwork(study)}</g>
    <text x="32" y="270" fill="${study.foreground ?? ink}" font-size="27" font-weight="700">${study.name}</text>
    <g transform="translate(413 244) scale(.27)">${artwork(study)}</g>
  </g>`;
}).join("");
const board = svg(`
  <title>WeakUi logo studies</title>
  <defs>
    <linearGradient id="ground" x2="1" y2="1"><stop stop-color="#07100e"/><stop offset=".63" stop-color="#12452b"/><stop offset="1" stop-color="#167543"/></linearGradient>
    <radialGradient id="light" cx=".92" cy="1" r=".76" gradientTransform="translate(0 .3) scale(1 .7)">
      <stop stop-color="#c6ffd3"/><stop offset=".29" stop-color="#3dce79" stop-opacity=".92"/><stop offset="1" stop-color="#05a756" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>text{font-family:Arial,sans-serif}</style>
  <path d="M0 0H1440V1242H0Z" fill="${paper}"/>
  <text x="32" y="75" fill="${ink}" font-size="40" font-weight="700" letter-spacing="-1">WeakUi logo studies</text>
  <g transform="translate(0 112)">
    <path d="M0 0H1440V470H0Z" fill="url(#ground)"/><path d="M0 0H1440V470H0Z" fill="url(#light)"/>
    <g transform="translate(564 56) scale(2.45)">${artwork(featured)}</g>
    <text x="32" y="423" fill="${featured.foreground}" font-size="30" font-weight="700">Interlock</text>
  </g>${panels}`, "0 0 1440 1242");
await save("logo-board.svg", board);
await save("logo-board.png", await sharp(Buffer.from(board)).resize(1920).png().toBuffer());

const readme = `# WeakUi logo concepts

Seven original WeakUi logo studies. Interlock pairs two corner-cut forms in a compact mark. The character studies are Wisp, Kindle, Pocket, Moxie, Wobble and Bit.

Open index.html to compare the marks at 16px, 24px and 32px. Each study comes with a color SVG, a single-color SVG and a transparent 1024px PNG. The contact sheet is available as logo-board.svg and logo-board.png.

Artwork is original WeakUi concept work, under the repository's MIT license. Regenerate the gallery and downloads with node tools/generate-logo-concepts.mjs.
`;
await save("README.md", readme);
entries["LICENSE"] = await readFile("LICENSE");

function galleryPanel(study) {
  const featuredClass = study === featured ? ' class="featured"' : "";
  return `
    <article${featuredClass} aria-labelledby="${study.id}" style="--tile:${study.background};--tile-ink:${study.foreground ?? ink}">
      <div class="art">
        <img src="${study.id}.svg" alt="${study.name} logo mark" width="216" height="216">
      </div>
      <div class="sheet">
        <h2 id="${study.id}">${study.name}</h2>
        <div class="samples" aria-label="16, 24 and 32 pixel previews">
          <img src="${study.id}.svg" alt="" width="16" height="16">
          <img src="${study.id}.svg" alt="" width="24" height="24">
          <img src="${study.id}.svg" alt="" width="32" height="32">
          <img class="mono" src="${study.id}-mono.svg" alt="Single-color preview" width="38" height="38">
        </div>
        <div class="downloads" role="group" aria-label="${study.name} downloads">
          <a href="${study.id}.svg" download>SVG</a>
          <a href="${study.id}-mono.svg" download>Mono SVG</a>
          <a href="${study.id}.png" download>PNG</a>
        </div>
      </div>
    </article>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>WeakUi logo studies</title>
<link rel="icon" type="image/svg+xml" href="interlock.svg">
<style>
  @font-face { font-family: Geist; src: url('/fonts/geist-latin.woff2') format('woff2'); font-display: swap; }
  * { box-sizing: border-box; }
  body { margin: 0; color: ${ink}; background: ${paper}; font: 16px/1.45 Geist, Arial, sans-serif; }
  .frame { max-width: 1440px; margin: 0 auto; padding: 0 clamp(16px, 5vw, 72px); }
  header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 24px; padding-block: clamp(28px, 5vw, 66px) 22px; }
  h1 { margin: 0; font-size: clamp(34px, 5vw, 64px); line-height: 1.06; font-weight: 650; letter-spacing: -.04em; }
  h2 { margin: 0; font-size: 23px; font-weight: 650; letter-spacing: -.03em; }
  a { color: inherit; text-underline-offset: .26em; min-height: 44px; display: inline-flex; align-items: center; }
  a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
  main { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; overflow: hidden; isolation: isolate; border-radius: 14px; }
  article { display: grid; grid-template-rows: auto 1fr; min-width: 0; color: var(--tile-ink); background: var(--tile); }
  .art { display: grid; place-items: center; min-height: 245px; }
  .art img { width: min(62%, 216px); height: auto; }
  .sheet { padding: 4px 24px 16px; }
  .samples { display: flex; gap: 18px; align-items: center; min-height: 54px; }
  .samples .mono { margin-inline-start: auto; padding: 4px; background: ${paper}; border-radius: 7px; }
  .downloads { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 13px; }
  .featured { grid-column: 1 / -1; min-height: 390px; padding: 10px clamp(0px, 2vw, 20px); background:
    radial-gradient(ellipse at 91% 104%, #c6ffd3 0%, #3dce79 22%, transparent 54%),
    radial-gradient(ellipse at 21% -10%, #091311 0%, #071711 38%, transparent 69%),
    linear-gradient(137deg, #0d1512 3%, #113b28 55%, #167543); }
  .featured .art { min-height: 275px; }
  .featured .art img { width: min(65%, 255px); }
  .featured .sheet { align-self: end; max-width: 320px; }
  footer { padding-block: 12px 28px; font-size: 13px; }
  @media (max-width: 850px) { main { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 490px) {
    main { grid-template-columns: minmax(0, 1fr); }
    .featured { min-height: 335px; }
    .featured .art { min-height: 214px; }
    .art { min-height: 195px; }
    .art img { width: min(61%, 190px); }
  }
</style>
</head>
<body class="frame">
  <header>
    <h1>WeakUi logo studies</h1>
    <a href="weakui-logo-concepts.zip" download>Download all seven</a>
  </header>
  <main aria-label="Logo studies">${studies.map(galleryPanel).join("")}
  </main>
  <footer><a href="logo-board.png" download>Download the contact sheet</a></footer>
</body>
</html>
`;
await save("index.html", html);
await writeFile(path.join(root, "weakui-logo-concepts.zip"), zipSync(entries));
console.log(`Created ${studies.length} logo studies in ${root}`);
